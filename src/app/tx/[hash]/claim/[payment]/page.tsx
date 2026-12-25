import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClaimBuilder } from "@/components/ClaimBuilder";
import { Outage } from "@/components/Outage";
import { Sheet } from "@/components/Sheet";
import { findGuide } from "@/lib/exchanges";
import { lookUpTransaction } from "@/lib/lookup";
import { parseTransactionHash } from "@/lib/lookup/parse";
import { ServiceUnavailableError } from "@/lib/stellar/http";

export const metadata: Metadata = { title: "Claim file", robots: { index: false } };

export default async function ClaimBuilderPage({
  params,
}: {
  params: Promise<{ hash: string; payment: string }>;
}) {
  const { hash: rawHash, payment: rawIndex } = await params;
  const hash = parseTransactionHash(rawHash);
  if (!hash) notFound();

  let result;
  try {
    result = await lookUpTransaction(hash);
  } catch (error) {
    if (!(error instanceof ServiceUnavailableError)) throw error;
    return <Outage service={error.service} href={`/tx/${hash}/claim/${rawIndex}`} />;
  }

  // Claims are only for a missing memo. Anything else has no page here.
  const payment =
    result.status === "checked"
      ? result.payments.find((p) => String(p.index) === rawIndex && p.verdict === "missing_memo")
      : undefined;
  if (result.status !== "checked" || !payment?.recipient) notFound();

  const exchangeName = findGuide(payment.recipient.domain)?.name ?? payment.recipient.name;

  return (
    <Sheet copy="yellow">
      <p className="no-print">
        <Link href={`/tx/${hash}`}>Back to the payment</Link>
      </p>
      <ClaimBuilder
        subject={{
          network: result.network,
          hash,
          createdAt: result.createdAt,
          exchangeName,
          payment: {
            index: payment.index,
            from: payment.from,
            to: payment.to,
            amount: payment.amount,
            assetCode: payment.assetCode,
            assetIssuer: payment.assetIssuer,
          },
        }}
        canSign={!payment.sentFromExchange && payment.from.startsWith("G")}
      />
    </Sheet>
  );
}
