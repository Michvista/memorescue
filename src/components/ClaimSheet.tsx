import { claimAsText, type SealedClaimFile } from "@/lib/claim/file";
import { formatAmount, formatDateTime } from "@/lib/format";
import { Comb } from "./Comb";
import { CopyButton } from "./CopyButton";

function download({ text, file }: SealedClaimFile) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `memo-rescue-${file.payment.transaction_hash.slice(0, 8)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function ClaimSheet({ sealed, onEdit }: { sealed: SealedClaimFile; onEdit: () => void }) {
  const { payment, exchange, claimant } = sealed.file;

  // `copy` is what a support form expects, which can differ from what reads well.
  const rows: { label: string; value: string; copy?: string; code?: boolean }[] = [
    { label: "Transaction hash", value: payment.transaction_hash, code: true },
    { label: "Network", value: payment.network, copy: "Stellar" },
    { label: "Deposit address", value: payment.deposit_address, code: true },
    ...(payment.amount
      ? [
          {
            label: "Amount",
            value: `${formatAmount(payment.amount)} ${payment.asset}`,
            copy: payment.amount,
          },
        ]
      : []),
    ...(payment.asset_issuer
      ? [{ label: `${payment.asset} issued by`, value: payment.asset_issuer, code: true }]
      : []),
    { label: "Sent from", value: payment.sent_from, code: true },
    { label: "Sent at", value: formatDateTime(payment.sent_at) },
    ...(claimant.account ? [{ label: `${exchange} account`, value: claimant.account }] : []),
    ...(claimant.correct_memo
      ? [{ label: "Memo it should have had", value: claimant.correct_memo, code: true }]
      : []),
    ...(claimant.note ? [{ label: "Note", value: claimant.note }] : []),
  ];

  return (
    <section className="claim-file" aria-labelledby="sheet-title">
      <h2 id="sheet-title">Stellar deposit to {exchange} without a memo</h2>
      <dl className="claim-file__rows">
        {rows.map(({ label, value, copy, code }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{code ? <Comb value={value} wide={label === "Transaction hash"} /> : value}</dd>
            <CopyButton text={copy ?? value} what={label} />
          </div>
        ))}
      </dl>
      <div className="actions no-print">
        <CopyButton text={claimAsText(sealed.file)} label="Copy everything" />
        <button type="button" className="button button--quiet" onClick={() => window.print()}>
          Print or save as PDF
        </button>
        <button type="button" className="button button--quiet" onClick={onEdit}>
          Change details
        </button>
      </div>
      <div className="claim-file__save no-print">
        <button type="button" className="button" onClick={() => download(sealed)}>
          Save the claim file
        </button>
        <p className="hint">
          Keep this file. If you sign below, only its fingerprint is recorded, and we have no copy.
        </p>
      </div>
      <p className="claim-file__hash">
        File fingerprint (SHA-256) <code>{sealed.hash}</code>
      </p>
    </section>
  );
}
