import Link from "next/link";

/** The app is a three-part carbon form. The colour says which copy you are holding. */
const COPIES = {
  pink: "Pink copy: your payment",
  yellow: "Yellow copy: your claim",
  white: "White copy: for the exchange",
} as const;

export function Sheet({
  copy,
  children,
}: {
  copy: keyof typeof COPIES;
  children: React.ReactNode;
}) {
  return (
    <div className={`sheet sheet--${copy}`}>
      <header className="masthead">
        <Link href="/" className="masthead__brand" translate="no">
          Memo Rescue
        </Link>
        <p className="masthead__copy">{COPIES[copy]}</p>
        <p className="masthead__safety no-print">
          We never ask for a secret key or recovery phrase.
        </p>
      </header>
      <main id="main">{children}</main>
    </div>
  );
}
