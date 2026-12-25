import Link from "next/link";
import { Page } from "@/components/Page";
import { Panel } from "@/components/Panel";

export default function NotFound() {
  return (
    <Page>
      <Panel title="There is nothing at this address" label={{ kind: "none" }} wide>
        <p>The link may be cut short. Paste the transaction hash again to start over.</p>
        <Link className="button" href="/">
          Check a payment
        </Link>
      </Panel>
    </Page>
  );
}
