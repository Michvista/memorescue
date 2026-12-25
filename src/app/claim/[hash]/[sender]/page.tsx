import { StrKey } from "@stellar/stellar-sdk";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileChecker } from "@/components/FileChecker";
import { CheckIcon, CrossIcon } from "@/components/icons";
import { Outage } from "@/components/Outage";
import { Slip } from "@/components/Slip";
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
  if (!hash || !StrKey.isValidEd25519PublicKey(sender) || !CONTRACT_ID) notFound();

  let result, claim;
  try {
    [result, claim] = await Promise.all([lookUpTransaction(hash), readClaim(hash, sender)]);
  } catch (error) {
    console.error(error);
    return <Outage service="The Stellar network" href={`/claim/${hash}/${sender}`} />;
  }

  if (!claim) {
    return (
      <div className="answer">
        <h1>No claim has been filed here</h1>
        <p className="lede">
          Nobody has signed a claim for this payment from this wallet. If you just signed, wait a
          minute and reload.
        </p>
        <Link className="button" href={`/tx/${hash}`}>
          See the payment
        </Link>
      </div>
    );
  }

  // The contract cannot see main network payments, so the match is made here.
  const payments =
    result.status === "checked" ? result.payments.filter((p) => p.from === sender) : [];
  const matches = payments.length > 0;

  return (
    <div className="answer">
      <h1>
        {matches ? "The sender of this payment signed this claim" : "This claim does not match the payment"}
      </h1>
      <p className="lede">
        {matches
          ? "For exchange support staff: the wallet that sent the payment below says it was a deposit made without a memo."
          : "Someone signed a claim for this transaction, but their wallet did not send it. Do not act on it."}
      </p>

      <ul className="checks">
        <li>
          {matches ? <CheckIcon /> : <CrossIcon />}
          {matches
            ? "The wallet that signed is the wallet that sent the payment."
            : "The wallet that signed did not send this payment."}
        </li>
        <li>
          <CheckIcon />
          <span>
            Claim to {claim.exchange} filed on{" "}
            <time dateTime={claim.filedAt}>{formatDateTime(claim.filedAt)}</time>, recorded on
            Stellar’s test network.
          </span>
        </li>
      </ul>

      {result.status === "checked" &&
        payments.map((payment) => (
          <Slip
            key={payment.index}
            recipientName={payment.recipient?.name ?? null}
            to={payment.to}
            from={payment.from}
            amount={payment.amount}
            assetCode={payment.assetCode}
            assetIssuer={payment.assetIssuer}
            createdAt={result.createdAt}
            memo={result.memo}
            muxedId={payment.muxedId}
            network={result.network}
            memoNeeded={payment.verdict !== "unknown_address"}
          />
        ))}

      <FileChecker expectedHash={claim.packHash} />

      <section className="prose">
        <h2>Check it without us</h2>
        <p>
          Look the transaction up in any Stellar explorer and compare the sender. Then call{" "}
          <code>get</code> on the test network contract with the transaction hash and the sender’s
          address.
        </p>
        <dl className="facts facts--stacked">
          <div>
            <dt>Transaction hash</dt>
            <dd>
              <code>{hash}</code>
            </dd>
          </div>
          <div>
            <dt>Contract</dt>
            <dd>
              <code>{CONTRACT_ID}</code>
            </dd>
          </div>
          <div>
            <dt>File fingerprint (SHA-256)</dt>
            <dd>
              <code>{claim.packHash}</code>
            </dd>
          </div>
        </dl>
        <p>
          A signature shows who controls the sending wallet. It does not show which customer account
          the money should go to, so please run your usual checks.
        </p>
      </section>
    </div>
  );
}
