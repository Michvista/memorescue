import { Parcel, type ParcelLabel } from "./Parcel";

const TONES = {
  blank: "orange",
  memo: "green",
  signed: "green",
  refused: "dark",
  none: "plain",
} as const;

/** The answer to the page, with the parcel that illustrates it. */
export function Panel({
  title,
  label,
  tone = TONES[label.kind],
  wide = false,
  headingLevel: Heading = "h1",
  children,
}: {
  title: string;
  label: ParcelLabel;
  tone?: "orange" | "green" | "dark" | "plain";
  /** For pages that hold nothing else. */
  wide?: boolean;
  headingLevel?: "h1" | "h2";
  children: React.ReactNode;
}) {
  return (
    <section className={`panel rise panel--${tone}${wide ? " panel--wide" : ""} no-print`}>
      <div className="panel__words">
        <Heading>{title}</Heading>
        {children}
      </div>
      <Parcel label={label} />
    </section>
  );
}
