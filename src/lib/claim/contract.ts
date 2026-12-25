import {
  Account,
  Address,
  BASE_FEE,
  Contract,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
} from "@stellar/stellar-sdk";
import { CONTRACT_ID, TESTNET_PASSPHRASE, TESTNET_RPC_URL } from "@/config";

export interface FiledClaim {
  exchange: string;
  packHash: string;
  filedAt: string;
}

/** The wallet has no account on the test network yet. */
export class AccountMissingError extends Error {}

/** Sent, but not confirmed in time. It may still go through. */
export class UnconfirmedError extends Error {}

const TIMEOUT_SECONDS = 180;

const server = () => new rpc.Server(TESTNET_RPC_URL);
const hexToScVal = (hex: string) => nativeToScVal(Buffer.from(hex, "hex"), { type: "bytes" });

const start = (source: Account) =>
  new TransactionBuilder(source, { fee: BASE_FEE, networkPassphrase: TESTNET_PASSPHRASE });

export async function readClaim(hash: string, sender: string): Promise<FiledClaim | null> {
  // Reading is a free simulation, so the sequence number does not matter.
  const tx = start(new Account(sender, "0"))
    .addOperation(
      new Contract(CONTRACT_ID).call(
        "get",
        hexToScVal(hash),
        Address.fromString(sender).toScVal(),
      ),
    )
    .setTimeout(TIMEOUT_SECONDS)
    .build();

  const simulation = await server().simulateTransaction(tx);
  if (rpc.Api.isSimulationError(simulation)) throw new Error(simulation.error);

  const value = simulation.result && scValToNative(simulation.result.retval);
  if (!value) return null;
  return {
    exchange: value.exchange.toString(),
    packHash: Buffer.from(value.pack_hash).toString("hex"),
    filedAt: new Date(Number(value.filed_at) * 1000).toISOString(),
  };
}

export interface ClaimToFile {
  sender: string;
  hash: string;
  exchange: string;
  packHash: string;
}

/** Returns an unsigned transaction for the wallet to sign. */
export async function buildClaim({ sender, hash, exchange, packHash }: ClaimToFile) {
  const rpcServer = server();
  let account: Account;
  try {
    account = await rpcServer.getAccount(sender);
  } catch (cause) {
    if (cause instanceof Error && /not found/i.test(cause.message)) {
      throw new AccountMissingError("No test network account", { cause });
    }
    throw cause;
  }

  const tx = start(account)
    .addOperation(
      new Contract(CONTRACT_ID).call(
        "file",
        Address.fromString(sender).toScVal(),
        hexToScVal(hash),
        nativeToScVal(exchange, { type: "string" }),
        hexToScVal(packHash),
      ),
    )
    .setTimeout(TIMEOUT_SECONDS)
    .build();

  return (await rpcServer.prepareTransaction(tx)).toXDR();
}

const RESEND_ATTEMPTS = 5;
const RESEND_DELAY_MS = 2_000;

/** Sends a signed claim and waits for it to be confirmed. Returns its hash. */
export async function submitClaim(signedXdr: string): Promise<string> {
  const rpcServer = server();
  const tx = TransactionBuilder.fromXDR(signedXdr, TESTNET_PASSPHRASE);

  let sent = await rpcServer.sendTransaction(tx);
  for (let i = 0; sent.status === "TRY_AGAIN_LATER" && i < RESEND_ATTEMPTS; i++) {
    await new Promise((resolve) => setTimeout(resolve, RESEND_DELAY_MS));
    sent = await rpcServer.sendTransaction(tx);
  }
  if (sent.status === "ERROR" || sent.status === "TRY_AGAIN_LATER") {
    throw new Error(`The test network refused the claim (${sent.status})`);
  }

  const outcome = await rpcServer.pollTransaction(sent.hash);
  if (outcome.status === "NOT_FOUND") throw new UnconfirmedError(sent.hash);
  if (outcome.status === "FAILED") throw new Error("The claim failed on the test network");
  return sent.hash;
}
