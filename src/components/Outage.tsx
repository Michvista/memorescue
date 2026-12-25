import { Sheet } from "./Sheet";

/** Shown when a service is down, so an outage never looks like an answer. */
export function Outage({ service, href }: { service: string; href: string }) {
  return (
    <Sheet copy="pink">
      <div className="answer">
        <h1>We could not check this right now</h1>
        <p className="lede">
          {service} did not answer. This says nothing about your payment. Wait a minute, then try
          again.
        </p>
        <a className="button" href={href}>
          Try again
        </a>
      </div>
    </Sheet>
  );
}
