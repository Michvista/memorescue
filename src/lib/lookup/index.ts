import type { Network } from "@/config";
import {
  isExchange,
  isSameExchange,
  lookUpAddress,
  needsMemo,
  type DirectoryEntry,
} from "@/lib/stellar/directory";
import { fetchOperations, fetchTransaction, type HorizonTransaction } from "@/lib/stellar/horizon";
import { readMemo, readPayments } from "./payments";
import type { CheckedPayment, LookupResult, Memo, Payment, PaymentVerdict } from "./types";

export type * from "./types";

function judge(
  payment: Payment,
  memo: Memo | null,
  recipient: DirectoryEntry | null,
  sender: DirectoryEntry | null,
): PaymentVerdict {
  if (!needsMemo(recipient)) return "unknown_address";
  if (isSameExchange(sender, recipient)) return "internal_transfer";
  return memo || payment.muxedId ? "memo_present" : "missing_memo";
}

/** Main network first. The test network is only for practice payments. */
async function findTransaction(
  hash: string,
): Promise<{ network: Network; tx: HorizonTransaction } | null> {
  for (const network of ["public", "testnet"] as const) {
    const tx = await fetchTransaction(network, hash);
    if (tx) return { network, tx };
  }
  return null;
}

/** One request per address, however many payments share it. */
async function lookUpAll(network: Network, addresses: string[]) {
  const unique = [...new Set(addresses)];
  const entries = await Promise.all(
    unique.map(async (address) => [address, await lookUpAddress(network, address)] as const),
  );
  return new Map(entries);
}

export async function lookUpTransaction(hash: string): Promise<LookupResult> {
  const found = await findTransaction(hash);
  if (!found) return { status: "not_found", hash };

  const { network, tx } = found;
  const base = { hash, network, createdAt: tx.created_at };
  if (!tx.successful) return { status: "failed", ...base };

  const payments = readPayments(await fetchOperations(network, hash));
  if (payments.length === 0) return { status: "no_payment", ...base };

  const memo = readMemo(tx);
  const recipients = await lookUpAll(network, payments.map((p) => p.to));
  const toExchanges = payments.filter((p) => needsMemo(recipients.get(p.to) ?? null));

  // Who sent it only matters when the money went to an exchange.
  const senders = await lookUpAll(network, toExchanges.map((p) => p.from));

  const shown = toExchanges.length > 0 ? toExchanges : payments;
  const checked: CheckedPayment[] = shown.map((payment) => {
    const recipient = recipients.get(payment.to) ?? null;
    const sender = senders.get(payment.from) ?? null;
    return {
      ...payment,
      recipient,
      verdict: judge(payment, memo, recipient, sender),
      sentFromExchange: isExchange(sender),
    };
  });

  return { status: "checked", ...base, memo, payments: checked };
}
