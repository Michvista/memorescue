import { shorten } from "@/lib/format";

/** What the parcel's label says about the payment. */
export type ParcelLabel =
  | { kind: "blank" }
  | { kind: "memo"; value: string }
  | { kind: "signed" }
  | { kind: "refused" }
  /** There is no parcel, only the outline of one. */
  | { kind: "none" };

const LINE_LENGTH = 14;
const LONGEST_TEXT_MEMO = 28;

/** Decorative: every state it shows is also said in words beside it. */
export function Parcel({ label }: { label: ParcelLabel }) {
  if (label.kind === "none") {
    return (
      <svg className="parcel parcel--none" viewBox="20 70 560 510" aria-hidden="true">
        <path d="M40 170 300 90l260 80v286L300 560 40 456Zm0 0 260 92 260-92M300 262v298" />
      </svg>
    );
  }
  return (
    <svg className="parcel" viewBox="20 70 560 510" aria-hidden="true">
      <path
        className="parcel__shadow"
        d="M40 456 300 560 560 456 580 474 300 580 20 474Z"
        opacity=".14"
      />
      <g className="parcel__box">
        <path d="M40 170 300 90 560 170 300 262Z" fill="#f4c58f" />
        <path d="M40 170 300 262V560L40 456Z" fill="#dda064" />
        <path d="M560 170 300 262V560L560 456Z" fill="#c98948" />
        <path d="M144 138 404 225v88l58-20v-88L202 120Z" fill="#fbe3c4" />
        <g transform="matrix(1 .354 0 1 66 232)">
          {/* Keyed so the label gives a small thump each time it changes. */}
          <g className="parcel__label" key={label.kind === "memo" ? label.value : label.kind}>
            <rect width="208" height="140" rx="10" fill="#fff" />
            <LabelFace label={label} />
          </g>
        </g>
      </g>
    </svg>
  );
}

function LabelFace({ label }: { label: Exclude<ParcelLabel, { kind: "none" }> }) {
  switch (label.kind) {
    case "signed":
      return <path className="parcel__mark" pathLength={1} d="m68 72 26 26 48-56" />;
    case "refused":
      return (
        <path
          className="parcel__mark parcel__mark--bad"
          pathLength={1}
          d="m78 44 52 52m0-52-52 52"
        />
      );
    case "blank":
    case "memo": {
      const value = label.kind === "memo" ? label.value : "";
      const text = value.length > LONGEST_TEXT_MEMO ? shorten(value) : value;
      const lines = [text.slice(0, LINE_LENGTH), text.slice(LINE_LENGTH)].filter(Boolean);
      const size = Math.min(34, 268 / Math.max(...lines.map((line) => line.length), 1));
      return (
        <>
          <text x="18" y="38" className="parcel__title">
            Memo
          </text>
          {lines.length === 0 && (
            <>
              <path className="parcel__rule" d="M20 80h168M20 112h112" />
              <rect className="parcel__caret" x="20" y="52" width="5" height="34" rx="2" />
            </>
          )}
          {lines.map((line, i) => (
            <text key={i} x="18" y={82 + i * 32} className="parcel__memo" fontSize={size}>
              {line}
            </text>
          ))}
        </>
      );
    }
  }
}
