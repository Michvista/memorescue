import type { Network } from "@/config";
import { formatAmount, formatDateTime } from "@/lib/format";
import type { CheckedPayment, Memo } from "@/lib/lookup/types";

export function PaymentCard({
  payment,
  memo,
  createdAt,
  network,
}: {
  payment: CheckedPayment;
  memo: Memo | null;
  createdAt: string;
  network: Network;
}) {
  const { recipient, amount, assetCode, assetIssuer, muxedId, from, to, verdict } = payment;
  return (
    <section className="card">
      <h2>The payment</h2>
      <dl className="rows">
        <div>
          <dt>Memo</dt>
          <dd>
            {memo ? (
              <code>{memo.value}</code>
            ) : muxedId ? (
              <>
                <code>{muxedId}</code>, inside the address
              </>
            ) : verdict === "missing_memo" ? (
              <strong className="missing">Missing</strong>
            ) : (
              "None"
            )}
          </dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>
            {amount === null ? "Not shown" : formatAmount(amount)}{" "}
            <span translate="no">{assetCode}</span>
          </dd>
        </div>
        <div>
          <dt>Sent</dt>
          <dd>
            <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
          </dd>
        </div>
        <div>
          <dt>Network</dt>
          <dd>{network === "public" ? "Stellar main network" : "Test network, not real money"}</dd>
        </div>
        <Address label={recipient ? `To ${recipient.name}` : "To"} value={to} />
        <Address label="From" value={from} />
        {assetIssuer && <Address label={`${assetCode} issued by`} value={assetIssuer} />}
      </dl>
    </section>
  );
}

/** Shown in full, because people compare it with the one on their deposit page. */
function Address({ label, value }: { label: string; value: string }) {
  return (
    <div className="rows__long">
      <dt>{label}</dt>
      <dd>
        <code translate="no">{value}</code>
      </dd>
    </div>
  );
}
