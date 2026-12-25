import { Page } from "./Page";
import { Panel } from "./Panel";

/** Shown when a service is down, so an outage never looks like an answer. */
export function Outage({ service, href }: { service: string; href: string }) {
  return (
    <Page>
      <Panel title="We could not check this right now" label={{ kind: "none" }} wide>
        <p>
          {service} did not answer. This says nothing about your payment. Wait a minute, then try
          again.
        </p>
        <a className="button" href={href}>
          Try again
        </a>
      </Panel>
    </Page>
  );
}
