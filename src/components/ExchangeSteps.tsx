import { formatDate } from "@/lib/format";
import { findGuide } from "@/lib/exchanges";
import type { DirectoryEntry } from "@/lib/stellar/directory";

export function ExchangeSteps({ recipient }: { recipient: DirectoryEntry }) {
  const guide = findGuide(recipient.domain);
  const name = guide?.name ?? recipient.name;

  if (!guide?.confirmed) {
    return (
      <>
        <p>
          We have not confirmed {name}’s steps for a missing memo, so we will not guess them.
          Contact {name}’s official support and give them the details in your claim file.
        </p>
        {guide ? (
          <p>
            <a href={guide.official_link} rel="noreferrer">
              Open {guide.link_label}
            </a>
          </p>
        ) : (
          <p>
            Open {name} the way you normally do, from its app or by typing its address yourself. Do
            not use links from search ads or messages.
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <ol className="steps">
        {guide.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <dl className="facts">
        <div>
          <dt>Fee</dt>
          <dd>{guide.fee ?? "Not confirmed"}</dd>
        </div>
        <div>
          <dt>Waiting time</dt>
          <dd>{guide.waiting_time ?? "Not confirmed"}</dd>
        </div>
        {guide.checked_on && (
          <div>
            <dt>We last checked</dt>
            <dd>{formatDate(guide.checked_on)}</dd>
          </div>
        )}
      </dl>
      {guide.good_to_know && <p>{guide.good_to_know}</p>}
      <p>
        <a href={guide.official_link} rel="noreferrer">
          Open {guide.link_label}
        </a>
      </p>
    </>
  );
}
