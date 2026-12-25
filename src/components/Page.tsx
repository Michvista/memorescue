import Link from "next/link";

export function Page({ home = false, children }: { home?: boolean; children: React.ReactNode }) {
  return (
    <div className={home ? "page page--home" : "page"}>
      <header className="masthead no-print">
        <Link href="/" className="masthead__brand" translate="no">
          Memo Rescue
        </Link>
        <p>We never ask for a secret key or recovery phrase</p>
      </header>
      <main id="main">{children}</main>
    </div>
  );
}
