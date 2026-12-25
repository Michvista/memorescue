import Link from "next/link";
import { LookupForm } from "@/components/LookupForm";
import { Page } from "@/components/Page";
import { Parcel } from "@/components/Parcel";
import examples from "@/data/examples.json";

export default function HomePage() {
  return (
    <>
      <Page home>
        <div className="hero">
          <div className="hero__words">
            <h1>Your crypto arrived with no name on it.</h1>
            <p className="lede">
              That’s what a missing memo does. Paste the Stellar transaction and we’ll help you ask
              the exchange for it.
            </p>
            <LookupForm />
          </div>
          <Parcel label={{ kind: "blank" }} />
        </div>
      </Page>
      <section className="band" aria-labelledby="examples">
        <h2 id="examples">Look inside a real one</h2>
        <ul className="examples">
          {examples.map(({ hash, title, story, memo, arrived }) => (
            <li key={hash}>
              <Link href={`/tx/${hash}`}>
                <Parcel
                  label={
                    memo ? { kind: "memo", value: memo } : { kind: arrived ? "blank" : "none" }
                  }
                />
                <span>
                  <strong>{title}</strong>
                  {story}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="band band--why">
        <h2>Everyone’s parcels go to one address</h2>
        <div>
          <p>
            A big exchange takes all its customers’ deposits at the same Stellar address. The memo
            is the short code that says which customer a payment is for. Without it the payment
            still arrives, but nobody’s balance goes up.
          </p>
          <p>
            We checked 8,436 recent deposits of at least 20 XLM or 5 USDC to eleven Coinbase
            addresses on 24 and 25 December 2026. 129 had no memo, about 1.5%. Some of those senders
            look like businesses, and the network does not show who was refunded, so this is not a
            count of lost money.
          </p>
        </div>
      </section>
    </>
  );
}
