import type { Network } from "@/config";
import type { DirectoryEntry } from "@/lib/stellar/directory";

export interface Payment {
  /** Position in the transaction. Used in links, so it must be stable. */
  index: number;
  from: string;
  to: string;
  /** Customer number carried by a muxed (M...) address, if there was one. */
  muxedId?: string;
  /** Null when Horizon does not report it, as with a merged account. */
  amount: string | null;
  assetCode: string;
  /** Undefined for XLM. */
  assetIssuer?: string;
}

export interface Memo {
  type: "text" | "id" | "hash" | "return";
  value: string;
}

export type PaymentVerdict =
  | "missing_memo"
  | "memo_present"
  /** An exchange moving money between its own addresses. No customer is involved. */
  | "internal_transfer"
  | "unknown_address";

export interface CheckedPayment extends Payment {
  verdict: PaymentVerdict;
  recipient: DirectoryEntry | null;
  /** An exchange controls the sending address, so the user cannot sign for it. */
  sentFromExchange: boolean;
}

export type LookupResult =
  | { status: "not_found"; hash: string }
  | { status: "failed"; hash: string; network: Network; createdAt: string }
  | { status: "no_payment"; hash: string; network: Network; createdAt: string }
  | {
      status: "checked";
      hash: string;
      network: Network;
      createdAt: string;
      memo: Memo | null;
      /** Payments to accounts that need a memo; if there are none, every payment. */
      payments: CheckedPayment[];
    };
