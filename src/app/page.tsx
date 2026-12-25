import Link from "next/link";
import { LookupForm } from "@/components/LookupForm";
import { Slip } from "@/components/Slip";
import examples from "@/data/examples.json";

const known: { hash: string; label: string }[] = examples;

export default function HomePage() {
  return (
    <>
      <div className="home">
        <div className="home__ask">
          <h1>Sent crypto to an exchange and forgot the memo?</h1>
          <p className="lede">
            Paste the transaction. We read it from the Stellar network, tell you what happened, and
            write up what the exchange needs to look for your money.
          </p>
          <LookupForm />
          {known.length > 0 && (
            <section aria-labelledby="examples">
              <h2 id="examples" className="small-heading">
                Or look at a real payment
              </h2>
              <ul className="examples">
                {known.map(({ hash, label }) => (
                  <li key={hash}>
                    <Link href={`/tx/${hash}`}>{label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <figure className="home__sample">
          <Slip
            recipientName="Your exchange"
            to="One address, shared by every customer"
            from="Your wallet"
            amount="250"
            assetCode="XLM"
            createdAt="2026-12-24T10:15:00Z"
            memo={null}
            network="public"
            memoNeeded
          />
          <figcaption>
            Made-up example. The money arrived, but the box that says whose it is was left empty.
          </figcaption>
        </figure>
      </div>

      <section className="prose">
        <h2>Why this happens</h2>
        <p>
          A big exchange uses one Stellar address for thousands of customers. The memo is the short
          code that says which customer a payment belongs to. Without it the payment still goes
          through, but nobody’s balance goes up.
        </p>
        <p>
          We checked 8,436 recent deposits of at least 20 XLM or 5 USDC to eleven Coinbase
          addresses on 24 and 25 December 2026. 129 had no memo, about 1.5%. Some of those senders
          look like businesses, and the network does not show who was refunded, so this is not a
          count of lost money.
        </p>
      </section>
    </>
  );
}
