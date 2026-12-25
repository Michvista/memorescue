import type {
  HorizonBalanceChange,
  HorizonOperation,
  HorizonTransaction,
} from "@/lib/stellar/horizon";
import type { Memo, Payment } from "./types";

type Asset = Pick<Payment, "assetCode" | "assetIssuer">;

function asset(source: HorizonOperation | HorizonBalanceChange): Asset {
  return source.asset_type === "native"
    ? { assetCode: "XLM" }
    : { assetCode: source.asset_code ?? "Unknown asset", assetIssuer: source.asset_issuer };
}

/** Every operation that moves money to an account, in one shape. */
function fromOperation(op: HorizonOperation): Omit<Payment, "index">[] {
  switch (op.type) {
    case "payment":
    case "path_payment_strict_send":
    case "path_payment_strict_receive":
      if (!op.from || !op.to) return [];
      return [
        {
          from: op.from,
          to: op.to,
          muxedId: op.to_muxed_id,
          amount: op.amount ?? null,
          ...asset(op),
        },
      ];

    case "create_account":
      if (!op.funder || !op.account) return [];
      return [
        { from: op.funder, to: op.account, amount: op.starting_balance ?? null, assetCode: "XLM" },
      ];

    // Some wallets send through a token contract instead of a payment operation.
    case "invoke_host_function":
      return (op.asset_balance_changes ?? []).flatMap((change) =>
        change.type === "transfer" && change.from && change.to
          ? [
              {
                from: change.from,
                to: change.to,
                muxedId: change.destination_muxed_id,
                amount: change.amount,
                ...asset(change),
              },
            ]
          : [],
      );

    default:
      return [];
  }
}

export function readPayments(operations: HorizonOperation[]): Payment[] {
  return operations.flatMap(fromOperation).map((payment, index) => ({ index, ...payment }));
}

const MEMO_TYPES = ["text", "id", "hash", "return"] as const;

/** A blank text memo identifies nobody, so it counts as missing. */
export function readMemo(tx: HorizonTransaction): Memo | null {
  const type = MEMO_TYPES.find((known) => known === tx.memo_type);
  return type && tx.memo?.trim() ? { type, value: tx.memo } : null;
}
