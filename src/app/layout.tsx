import type { Metadata, Viewport } from "next";
import { Archivo, Atkinson_Hyperlegible_Mono } from "next/font/google";
import "./globals.css";

const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-sans" });
// Keeps 0/O and 1/l/I apart: people here compare addresses by eye.
const mono = Atkinson_Hyperlegible_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: { default: "Memo Rescue", template: "%s | Memo Rescue" },
  description:
    "Sent crypto to an exchange without the memo? Paste the Stellar transaction and get what you need to ask for it back.",
};

export const viewport: Viewport = { themeColor: "#ffafc5" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        {children}
        <footer className="footer no-print">
          <p>
            Memo Rescue cannot move money, does not contact exchanges for you, and cannot promise
            that you will get your money back. Anyone who promises that is lying to you.
          </p>
          <p>
            The only thing you can sign here is a claim on Stellar’s test network. It costs no real
            money. We are not connected to any exchange.
          </p>
        </footer>
      </body>
    </html>
  );
}
