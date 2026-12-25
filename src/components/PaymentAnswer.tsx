import Link from "next/link";
import { findGuide } from "@/lib/exchanges";
import type { CheckedPayment, LookupResult } from "@/lib/lookup/types";
import { isDepositAddress, isFlagged } from "@/lib/stellar/directory";
import { ExchangeSteps } from "./ExchangeSteps";
import { Slip } from "./Slip";

type Checked = Extract<LookupResult, { status: "checked" }>;

export function PaymentAnswer({
  result,
  payment,
  headingLevel: Heading,
}: {
  result: Checked;
  payment: CheckedPayment;
  headingLevel: "h1" | "h2";
}) {
  const { recipient, verdict } = payment;
  const missing = verdict === "missing_memo";

  return (
    <article className="answer">
      <Heading>{headline(payment)}</Heading>
      <p className="lede">{explanation(payment)}</p>
      <Slip
        recipientName={recipient?.name ?? null}
        to={payment.to}
        from={payment.from}
        amount={payment.amount}
        assetCode={payment.assetCode}
        assetIssuer={payment.assetIssuer}
        createdAt={result.createdAt}
        memo={result.memo}
        muxedId={payment.muxedId}
        network={result.network}
        memoNeeded={missing}
      />
      {missing && recipient && !isDepositAddress(recipient) && (
        <p>
          The public directory does not list this as an address {nameOf(payment)} gives to
          customers. Check that it matches the one on your deposit page.
        </p>
      )}
      {missing && recipient && (
        <section className="todo">
          <h2>
            {payment.sentFromExchange ? "Start with the exchange you sent from" : "What to do now"}
          </h2>
          <div className="todo__body">
            {payment.sentFromExchange ? (
              <SentFromExchange recipientName={nameOf(payment)} />
            ) : result.network === "testnet" ? (
              <p>
                This is a practice payment, so there is no real exchange to contact. You can still
                try the claim.
              </p>
            ) : (
              <ExchangeSteps recipient={recipient} />
            )}
          </div>
        </section>
      )}
      {missing && (
        <Link className="next-copy" href={`/tx/${result.hash}/claim/${payment.index}`}>
          <span className="next-copy__title">Make your claim file</span>
          <span>
            Every detail an exchange asks for, ready to copy, print or save. What you type stays on
            your device.
          </span>
        </Link>
      )}
    </article>
  );
}

/** "Binance", not the directory's "Binance Deposits". */
const nameOf = ({ recipient }: CheckedPayment) =>
  findGuide(recipient?.domain)?.name ?? recipient?.name ?? "The recipient";

function headline(payment: CheckedPayment): string {
  const { verdict, recipient } = payment;
  switch (verdict) {
    case "missing_memo":
      return `${nameOf(payment)} has your money. It may not know it’s yours.`;
    case "memo_present":
      return "The memo is there. Check that it matches.";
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
      return `The payment went through, but the memo is missing. ${name} uses one address for many customers, and the memo is how it tells them apart.`;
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
