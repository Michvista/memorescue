import type { Network } from "@/config";
import { formatAmount, formatDateTime } from "@/lib/format";
import type { Memo } from "@/lib/lookup/types";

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
  /** Marks the blank memo as the problem. Off when a memo was not needed. */
  memoNeeded: boolean;
}

/** The payment, laid out like a bank paying-in slip. A blank memo is an empty box. */
export function Slip(props: SlipProps) {
  const { recipientName, to, from, amount, assetCode, assetIssuer, createdAt, network } = props;
  return (
    <div className="slip">
      <div className="slip__stub">
        <p className="slip__amount">
          {amount === null ? "Amount not shown" : formatAmount(amount)}{" "}
          <span translate="no">{assetCode}</span>
        </p>
        <p>
          <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
        </p>
        <p>{network === "public" ? "Stellar main network" : "Test network, not real money"}</p>
      </div>
      <dl className="slip__body">
        <div>
          <dt>Paid to</dt>
          <dd>
            {recipientName && <strong translate="no">{recipientName}</strong>}
            <code>{to}</code>
          </dd>
        </div>
        <div>
          <dt>Paid from</dt>
          <dd>
            <code>{from}</code>
          </dd>
        </div>
        {assetIssuer && (
          <div>
            <dt>{assetCode} issued by</dt>
            <dd>
              <code>{assetIssuer}</code>
            </dd>
          </div>
        )}
        <MemoRow {...props} />
      </dl>
    </div>
  );
}

function MemoRow({ memo, muxedId, memoNeeded }: SlipProps) {
  const blank = !memo && !muxedId;
  return (
    <div className={blank && memoNeeded ? "slip__memo slip__memo--blank" : "slip__memo"}>
      <dt>Memo</dt>
      <dd>
        {memo && <code>{memo.value}</code>}
        {!memo && muxedId && (
          <>
            <code>{muxedId}</code> <span>(part of the address)</span>
          </>
        )}
        {blank && (memoNeeded ? "Left blank" : "None")}
      </dd>
    </div>
  );
}
