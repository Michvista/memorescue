/**
 * One character per printed box, as on a bank form. It is ordinary text over a
 * drawn grid, so it can still be selected, copied and read aloud.
 */
export function Comb({ value, wide = false }: { value: string; wide?: boolean }) {
  return (
    <span className="comb-box">
      <code className={wide ? "comb comb--hash" : "comb"} translate="no">
        {value}
      </code>
    </span>
  );
}

/** A text memo holds at most 28 characters, so a missing one is 28 empty boxes. */
export function BlankMemo() {
  return (
    <span className="comb-box blank">
      <span className="comb comb--memo" aria-hidden="true" />
      <svg className="pen" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
        <path
          pathLength={1}
          d="M80 14C300 1 640 -3 880 8c96 5 122 24 116 48-7 30-160 38-420 41C300 100 60 98 14 74-18 50 22 18 190 7 330-1 420 1 520 5"
        />
      </svg>
    </span>
  );
}
