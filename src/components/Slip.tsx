import type { Network } from "@/config";
import { formatAmount, formatDateTime } from "@/lib/format";
import type { Memo } from "@/lib/lookup/types";
import { BlankMemo, Comb } from "./Comb";

export interface SlipProps {
  recipientName: string | null;
  to: string;
  from: string;
  amount: string | null;
  assetCode: string;
  assetIssuer?: string;
  createdAt: string;
  memo: Memo | null;
  muxedId?: string;
  network: Network;
  /** Circles the blank memo as the problem. Off when a memo was not needed. */
  memoNeeded: boolean;
}

/** The payment, laid out like a bank paying-in slip. */
export function Slip(props: SlipProps) {
  const { recipientName, to, from, amount, assetCode, assetIssuer, createdAt, network } = props;
  return (
    <dl className="slip">
      <div className="slip__amount">
        <dt>Amount</dt>
        <dd>
          {amount === null ? "Not shown" : formatAmount(amount)}{" "}
          <span translate="no">{assetCode}</span>
        </dd>
      </div>
      <div>
        <dt>Date</dt>
        <dd>
          <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
        </dd>
      </div>
      <div>
        <dt>Network</dt>
        <dd>{network === "public" ? "Stellar main network" : "Test network, not real money"}</dd>
      </div>
      <MemoRow {...props} />
      <div className="slip__half">
        <dt>Paid to {recipientName && <strong translate="no">{recipientName}</strong>}</dt>
        <dd>
          <Comb value={to} />
        </dd>
      </div>
      <div className="slip__half">
        <dt>Paid from</dt>
        <dd>
          <Comb value={from} />
        </dd>
      </div>
      {assetIssuer && (
        <div className="slip__line">
          <dt>{assetCode} issued by</dt>
          <dd>
            <code>{assetIssuer}</code>
          </dd>
        </div>
      )}
    </dl>
  );
}

function MemoRow({ memo, muxedId, memoNeeded }: SlipProps) {
  const value = memo?.value ?? muxedId;
  return (
    <div className="slip__memo">
      <dt>
        Memo{" "}
        {!value && memoNeeded && (
          <strong>left blank. This is where the exchange looks for you.</strong>
        )}
        {!memo && muxedId && "carried inside the address"}
      </dt>
      <dd>{value ? <Comb value={value} /> : memoNeeded ? <BlankMemo /> : "None"}</dd>
    </div>
  );
}
