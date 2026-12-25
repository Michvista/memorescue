import Link from "next/link";
import { formatAmount } from "@/lib/format";
import { findGuide } from "@/lib/exchanges";
import type { CheckedPayment, LookupResult } from "@/lib/lookup/types";
import { isDepositAddress, isFlagged } from "@/lib/stellar/directory";
import { ExchangeSteps } from "./ExchangeSteps";
import { Panel } from "./Panel";
import type { ParcelLabel } from "./Parcel";
import { PaymentCard } from "./PaymentCard";

type Checked = Extract<LookupResult, { status: "checked" }>;

export function PaymentAnswer({
  result,
  payment,
  headingLevel,
}: {
  result: Checked;
  payment: CheckedPayment;
  headingLevel: "h1" | "h2";
}) {
  const { recipient, verdict } = payment;
  const missing = verdict === "missing_memo";
  const guide = findGuide(recipient?.domain);
  const claimHref = `/tx/${result.hash}/claim/${payment.index}`;
  const contactRecipient = missing && !payment.sentFromExchange && result.network === "public";

  return (
    <article className="split">
      <Panel
        title={headline(payment)}
        label={parcelLabel(result, payment)}
        tone={isFlagged(recipient) ? "dark" : undefined}
        headingLevel={headingLevel}
      >
        <p>{explanation(payment)}</p>
        {missing && (
          <Link className="button button--go" href={claimHref}>
            Make your claim file
          </Link>
        )}
      </Panel>
      <div className="stack">
        <PaymentCard
          payment={payment}
          memo={result.memo}
          createdAt={result.createdAt}
          network={result.network}
        />
        {missing && recipient && (
          <section className="card">
            <h2>
              {payment.sentFromExchange ? "Start with the exchange you sent from" : "Ask for it"}
            </h2>
            {!isDepositAddress(recipient) && (
              <p>
                The public directory does not list this as an address {nameOf(payment)} gives to
                customers. Check that it matches the one on your deposit page.
              </p>
            )}
            {payment.sentFromExchange ? (
              <SentFromExchange recipientName={nameOf(payment)} />
            ) : result.network === "testnet" ? (
              <p>
                This is a practice payment, so there is no real exchange to contact. You can still
                try the claim.
              </p>
            ) : (
              <ExchangeSteps recipient={recipient} claimHref={claimHref} />
            )}
            {contactRecipient && guide && (
              <div className="actions">
                <a className="button button--quiet" href={guide.official_link} rel="noreferrer">
                  Open {guide.link_label}
                </a>
              </div>
            )}
          </section>
        )}
      </div>
    </article>
  );
}

function parcelLabel(
  { memo }: Checked,
  { verdict, recipient, muxedId }: CheckedPayment,
): ParcelLabel {
  if (isFlagged(recipient)) return { kind: "refused" };
  const value = memo?.value ?? muxedId;
  if (value) return { kind: "memo", value };
  return { kind: verdict === "missing_memo" ? "blank" : "none" };
}

/** "Binance", not the directory's "Binance Deposits". */
const nameOf = ({ recipient }: CheckedPayment) =>
  findGuide(recipient?.domain)?.name ?? recipient?.name ?? "The recipient";

function headline(payment: CheckedPayment): string {
  const { verdict, recipient } = payment;
  switch (verdict) {
    case "missing_memo":
      return payment.amount === null
        ? `${nameOf(payment)} has your money`
        : `${nameOf(payment)} has your ${formatAmount(payment.amount)} ${payment.assetCode}`;
    case "memo_present":
      return "This one has its memo";
    case "internal_transfer":
      return `This is ${nameOf(payment)} moving its own money`;
    case "unknown_address":
      return isFlagged(recipient)
        ? "This address has been reported as unsafe"
        : "We do not know who owns this address";
  }
}

function explanation(payment: CheckedPayment): string {
  const { verdict, recipient } = payment;
  const name = nameOf(payment);
  switch (verdict) {
    case "missing_memo":
      return `There was no memo on it, so ${name} may not know it’s yours.`;
    case "memo_present":
      return `Compare it with the memo ${name} gave you, character by character. If they are the same and your balance has not changed, contact ${name} with the transaction hash.`;
    case "internal_transfer":
      return "The same exchange owns both addresses, so this is not a customer’s deposit and needs no memo. If you are looking for your own payment, copy the hash from your wallet’s history instead.";
    case "unknown_address":
      return isFlagged(recipient)
        ? "The public address directory lists it as malicious. We cannot help with this payment. Do not send anything more to it."
        : "It is not listed as an exchange, so we cannot help with this payment. Check who owns the address with the person or app that gave it to you.";
  }
}

function SentFromExchange({ recipientName }: { recipientName: string }) {
  return (
    <>
      <p>
        This payment came from an exchange’s own address, not from a wallet you control. That means
        you cannot sign to prove it was yours.
      </p>
      <ol className="steps">
        <li>
          In the exchange you sent from, open the withdrawal and save a screenshot showing the
          transaction hash.
        </li>
        <li>Ask its support to confirm in writing that the withdrawal came from your account.</li>
        <li>Send both to {recipientName}’s official support, with your claim file.</li>
      </ol>
    </>
  );
}
