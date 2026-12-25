"use client";

import { Sheet } from "@/components/Sheet";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Sheet copy="pink">
      <div className="answer">
        <h1>Something broke on our side</h1>
        <p className="lede">
          Your payment is not affected. Try again, or come back in a few minutes.
        </p>
        <button type="button" className="button" onClick={reset}>
          Try again
        </button>
      </div>
    </Sheet>
  );
}
