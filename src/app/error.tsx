"use client";

import { Page } from "@/components/Page";
import { Panel } from "@/components/Panel";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Page>
      <Panel title="Something broke on our side" label={{ kind: "none" }} wide>
        <p>Your payment is not affected. Try again, or come back in a few minutes.</p>
        <button type="button" className="button" onClick={reset}>
          Try again
        </button>
      </Panel>
    </Page>
  );
}
