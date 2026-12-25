import type { Network } from "@/config";
import type { Payment } from "@/lib/lookup/types";

/** What the claimant types in. Stays on their device. */
export interface ClaimantDetails {
  account: string;
  correctMemo: string;
  note: string;
}

export interface ClaimFile {
  kind: "memo-rescue-claim";
  version: 1;
  payment: {
    network: "Stellar main network" | "Stellar test network";
    transaction_hash: string;
    sent_at: string;
    sent_from: string;
    deposit_address: string;
    amount: string | null;
    asset: string;
    asset_issuer: string | null;
    memo: null;
  };
  exchange: string;
  claimant: { account: string; correct_memo: string; note: string };
  created_at: string;
  /** Random, so nobody can guess the details by hashing likely answers. */
  salt: string;
}

export interface SealedClaimFile {
  file: ClaimFile;
  /** The exact bytes to save. The hash covers these, so `sha256sum` agrees. */
  text: string;
  hash: string;
}

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

export async function sha256Hex(data: BufferSource): Promise<string> {
  return toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", data)));
}

export interface ClaimSubject {
  network: Network;
  hash: string;
  createdAt: string;
  exchangeName: string;
  payment: Payment;
}

export async function sealClaimFile(
  { network, hash, createdAt, exchangeName, payment }: ClaimSubject,
  details: ClaimantDetails,
): Promise<SealedClaimFile> {
  const file: ClaimFile = {
    kind: "memo-rescue-claim",
    version: 1,
    payment: {
      network: network === "public" ? "Stellar main network" : "Stellar test network",
      transaction_hash: hash,
      sent_at: createdAt,
      sent_from: payment.from,
      deposit_address: payment.to,
      amount: payment.amount,
      asset: payment.assetCode,
      asset_issuer: payment.assetIssuer ?? null,
      memo: null,
    },
    exchange: exchangeName,
    claimant: {
      account: details.account.trim(),
      correct_memo: details.correctMemo.trim(),
      note: details.note.trim(),
    },
    created_at: new Date().toISOString(),
    salt: toHex(crypto.getRandomValues(new Uint8Array(16))),
  };
  const text = `${JSON.stringify(file, null, 2)}\n`;
  return { file, text, hash: await sha256Hex(new TextEncoder().encode(text)) };
}

/** Plain text to paste into a support form or chat. */
export function claimAsText({ payment, exchange, claimant }: ClaimFile): string {
  const lines: [string, string | null][] = [
    ["Request", `Stellar deposit to ${exchange} sent without a memo`],
    ["Transaction hash", payment.transaction_hash],
    ["Network", payment.network],
    ["Deposit address", payment.deposit_address],
    ["Amount", payment.amount && `${payment.amount} ${payment.asset}`],
    ["Asset issuer", payment.asset_issuer],
    ["Sent from", payment.sent_from],
    ["Sent at", payment.sent_at],
    [`${exchange} account`, claimant.account],
    ["Memo it should have had", claimant.correct_memo],
    ["Note", claimant.note],
  ];
  return lines.flatMap(([label, value]) => (value ? [`${label}: ${value}`] : [])).join("\n");
}
