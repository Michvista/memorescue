import { StrKey } from "@stellar/stellar-sdk";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileChecker } from "@/components/FileChecker";
import { Outage } from "@/components/Outage";
import { Page } from "@/components/Page";
import { Panel } from "@/components/Panel";
import { PaymentCard } from "@/components/PaymentCard";
import { CONTRACT_ID } from "@/config";
import { readClaim } from "@/lib/claim/contract";
import { formatDateTime } from "@/lib/format";
import { lookUpTransaction } from "@/lib/lookup";
import { parseTransactionHash } from "@/lib/lookup/parse";

export const metadata: Metadata = { title: "Claim", robots: { index: false } };

/** What an exchange's support team opens. It trusts nothing in the link itself. */
export default async function ClaimPage({
  params,
}: {
  params: Promise<{ hash: string; sender: string }>;
}) {
  const { hash: rawHash, sender } = await params;
  const hash = parseTransactionHash(rawHash);
  if (!hash || !StrKey.isValidEd25519PublicKey(sender)) notFound();

  let result, claim;
  try {
    [result, claim] = await Promise.all([lookUpTransaction(hash), readClaim(hash, sender)]);
  } catch (error) {
    console.error(error);
    return <Outage service="The Stellar network" href={`/claim/${hash}/${sender}`} />;
  }

  if (!claim) {
    return (
      <Page>
        <Panel title="No claim has been filed here" label={{ kind: "none" }} wide>
          <p>
            Nobody has signed a claim for this payment from this wallet. If you just signed, wait a
            minute and reload.
          </p>
          <Link className="button" href={`/tx/${hash}`}>
            See the payment
          </Link>
        </Panel>
      </Page>
    );
  }

  // The contract cannot see main network payments, so the match is made here.
  const payments =
    result.status === "checked" ? result.payments.filter((p) => p.from === sender) : [];
  const matches = payments.length > 0;

  return (
    <Page>
      <div className="split">
        <Panel
          title={
            matches
              ? "The wallet that sent this money signed this claim"
              : "This claim does not match the payment"
          }
          label={{ kind: matches ? "signed" : "refused" }}
        >
          <p>
            {matches
              ? `For ${claim.exchange} support staff: the sender says this was a deposit made without a memo. They filed the claim on ${formatDateTime(claim.filedAt)}, on Stellar’s test network.`
              : "Someone signed a claim for this transaction, but their wallet did not send it. Do not act on it."}
          </p>
        </Panel>
        <div className="stack">
          {result.status === "checked" &&
            payments.map((payment) => (
              <PaymentCard
                key={payment.index}
                payment={payment}
                memo={result.memo}
                createdAt={result.createdAt}
                network={result.network}
              />
            ))}

          <FileChecker expectedHash={claim.packHash} />

          <section className="card">
            <h2>Check it without us</h2>
            <p>
              Look the transaction up in any Stellar explorer and compare the sender. Then call{" "}
              <code>get</code> on the test network contract with the transaction hash and the
              sender’s address.
            </p>
            <dl className="rows">
              <div className="rows__long">
                <dt>Transaction hash</dt>
                <dd>
                  <code>{hash}</code>
                </dd>
              </div>
              <div className="rows__long">
                <dt>Contract</dt>
                <dd>
                  <code>{CONTRACT_ID}</code>
                </dd>
              </div>
              <div className="rows__long">
                <dt>File fingerprint (SHA-256)</dt>
                <dd>
                  <code>{claim.packHash}</code>
                </dd>
              </div>
            </dl>
            <p>
              A signature shows who controls the sending wallet. It does not show which customer
              account the money should go to, so please run your usual checks.
            </p>
          </section>
        </div>
      </div>
    </Page>
  );
}
