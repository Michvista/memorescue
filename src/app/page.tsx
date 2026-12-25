import Link from "next/link";
import { LookupForm } from "@/components/LookupForm";
import { Sheet } from "@/components/Sheet";
import examples from "@/data/examples.json";

export default function HomePage() {
  return (
    <>
      <Sheet copy="pink">
        <h1 className="shout">You forgot the memo.</h1>
        <p className="lede">
          Your crypto reached the exchange, but nothing on it says it is yours. Paste the Stellar
          transaction and we will write up what the exchange needs to look for it.
        </p>
        <LookupForm />
      </Sheet>
      <div className="sheet sheet--yellow">
        <section aria-labelledby="examples">
          <h2 id="examples">Three real payments</h2>
          <ul className="ledger">
            {examples.map(({ hash, amount, story }) => (
              <li key={hash}>
                <Link href={`/tx/${hash}`}>
                  <span className="ledger__amount">{amount}</span>
                  <span>{story}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="sheet sheet--white">
        <section className="todo">
          <h2>One address, thousands of customers</h2>
          <div className="todo__body">
            <p>
              A big exchange takes everyone’s deposits at the same Stellar address. The memo is the
              short code that says which customer a payment belongs to. Without it the payment still
              goes through, but nobody’s balance goes up.
            </p>
            <p>
              We checked 8,436 recent deposits of at least 20 XLM or 5 USDC to eleven Coinbase
              addresses on 24 and 25 December 2026. 129 had no memo, about 1.5%. Some of those
              senders look like businesses, and the network does not show who was refunded, so this
              is not a count of lost money.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
