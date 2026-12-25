import Link from "next/link";

export function Page({ home = false, children }: { home?: boolean; children: React.ReactNode }) {
  return (
    <div className={home ? "page page--home" : "page"}>
      <header className="masthead no-print">
        <Link href="/" className="masthead__brand" translate="no">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <path fill="#fbe0bd" d="m10 22 22-9 22 9-22 9z" />
            <path fill="#dda064" d="m10 22 22 9v23l-22-9z" />
            <path fill="#a9692c" d="m54 22-22 9v23l22-9z" />
            <path fill="#fff" d="m14 29 13 5.3v9L14 38z" />
          </svg>
          Memo Rescue
        </Link>
        <p>We never ask for a secret key or recovery phrase</p>
      </header>
      <main id="main">{children}</main>
    </div>
  );
}
