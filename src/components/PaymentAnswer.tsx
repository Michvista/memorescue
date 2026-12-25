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
          The public directory does not list this as an address {nameOf(payment)} gives to customers.
          Check that it matches the one on your deposit page.
        </p>
      )}
      {missing && recipient && (
        <div className="answer__next">
          <section>
            <h2>{payment.sentFromExchange ? "Start with the exchange you sent from" : "What to do"}</h2>
            {payment.sentFromExchange ? (
              <SentFromExchange recipientName={nameOf(payment)} />
            ) : result.network === "testnet" ? (
              <p>
                This is a practice payment, so there is no real exchange to contact. You can still
                make a claim file and sign it.
              </p>
            ) : (
              <ExchangeSteps recipient={recipient} />
            )}
          </section>
          <section>
            <h2>Your claim file</h2>
            <p>
              It holds the details an exchange asks for, ready to copy, print or save. What you type
              stays on your device.
            </p>
            <Link className="button" href={`/tx/${result.hash}/claim/${payment.index}`}>
              Make a claim file
            </Link>
          </section>
        </div>
      )}
    </article>
  );
}

/** "Binance", not the directory's "Binance Deposits". */
const nameOf = ({ recipient }: CheckedPayment) =>
  findGuide(recipient?.domain)?.name ?? recipient?.name ?? "The recipient";

function headline(payment: CheckedPayment): string {
  const { verdict, recipient, amount } = payment;
  switch (verdict) {
    case "missing_memo":
      return amount === null
        ? "Your payment arrived, but the memo is missing"
        : "Your money arrived, but the memo is missing";
    case "memo_present":
      return "The memo is there";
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
      return `${name} received this payment, but without a memo it may not know that it is yours.`;
    case "memo_present":
      return `Check that it matches the memo ${name} gave you, character for character. If it matches and your balance has not changed, contact ${name} with the transaction hash.`;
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
