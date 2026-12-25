import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next } from "next/font/google";
import Link from "next/link";
import "./globals.css";

// Chosen because it keeps 0/O and 1/l/I apart: people here compare addresses by eye.
const sans = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-sans" });
const mono = Atkinson_Hyperlegible_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: { default: "Memo Rescue", template: "%s | Memo Rescue" },
  description:
    "Sent crypto to an exchange without the memo? Paste the Stellar transaction and get what you need to ask for it back.",
};

export const viewport: Viewport = { themeColor: "#0e3b2e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <header className="site-header">
          <div className="wrap site-header__row">
            <Link href="/" className="brand" translate="no">
              Memo Rescue
            </Link>
            <p>We never ask for a secret key or recovery phrase.</p>
          </div>
        </header>
        <main id="main" className="wrap">
          {children}
        </main>
        <footer className="site-footer">
          <div className="wrap">
            <p>
              Memo Rescue cannot move money, does not contact exchanges for you, and cannot promise
              that you will get your money back. Anyone who promises that is lying to you.
            </p>
            <p>
              The only thing you can sign here is a claim on Stellar’s test network. It costs no
              real money. We are not connected to any exchange.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
