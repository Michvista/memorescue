import Link from "next/link";
import { LookupForm } from "@/components/LookupForm";
import { Page } from "@/components/Page";
import { Parcel } from "@/components/Parcel";
import examples from "@/data/examples.json";

const TAPE = [
  "Paste the hash",
  "Find the parcel",
  "Make the claim file",
  "Ask the exchange",
  "Never share your secret key",
];

const STEPS = [
  {
    title: "Paste the transaction",
    text: "Copy the hash from your wallet’s history. No login, no keys, nothing to install.",
  },
  {
    title: "See where it landed",
    text: "We read the public Stellar network and tell you which exchange has your money, and whether the memo is missing.",
  },
  {
    title: "Hand over the claim",
    text: "Get every detail support asks for in one file. You can also sign it with the wallet that paid, to prove it was you.",
  },
];

export default function HomePage() {
  return (
    <>
      <Page home>
        <div className="hero">
          <div className="hero__words">
            <h1>
              Your crypto arrived with{" "}
              <span className="squiggle">
                no name
                <svg viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true">
                  <path pathLength={1} d="M3 11C40 4 80 3 118 7s56 5 79-2" />
                </svg>
              </span>{" "}
              on it.
            </h1>
            <p className="lede">
              That’s what a missing memo does. Paste the Stellar transaction and we’ll help you ask
              the exchange for it.
            </p>
            <LookupForm />
          </div>
          <div className="hero__art">
            <Parcel label={{ kind: "blank" }} />
            <span className="stamp" aria-hidden="true">
              No memo
            </span>
          </div>
        </div>
      </Page>
      <div className="tape" aria-hidden="true">
        <div className="tape__track">
          {[0, 1].map((copy) => (
            <span key={copy}>
              {TAPE.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </span>
          ))}
        </div>
      </div>
      <section className="band" aria-labelledby="how">
        <h2 id="how">Three steps, about two minutes</h2>
        <ol className="how">
          {STEPS.map(({ title, text }) => (
            <li key={title} className="reveal">
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="band" aria-labelledby="examples">
        <h2 id="examples">Look inside a real one</h2>
        <ul className="examples">
          {examples.map(({ hash, title, story, memo, arrived }) => (
            <li key={hash} className="reveal">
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
        <div className="reveal">
          <h2>Everyone’s parcels go to one address</h2>
          <p className="figure">
            <strong>129</strong> of 8,436 recent Coinbase deposits had no memo
          </p>
        </div>
        <div className="reveal">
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
