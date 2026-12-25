import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Outage } from "@/components/Outage";
import { Comb } from "@/components/Comb";
import { PaymentAnswer } from "@/components/PaymentAnswer";
import { Sheet } from "@/components/Sheet";
import { formatDateTime } from "@/lib/format";
import { lookUpTransaction } from "@/lib/lookup";
import { parseTransactionHash } from "@/lib/lookup/parse";
import { ServiceUnavailableError } from "@/lib/stellar/http";

export const metadata: Metadata = {
  title: "Payment check",
  robots: { index: false },
};

export default async function TransactionPage({ params }: { params: Promise<{ hash: string }> }) {
  const hash = parseTransactionHash((await params).hash);
  if (!hash) notFound();

  let result;
  try {
    result = await lookUpTransaction(hash);
  } catch (error) {
    if (!(error instanceof ServiceUnavailableError)) throw error;
    return <Outage service={error.service} href={`/tx/${hash}`} />;
  }

  switch (result.status) {
    case "not_found":
      return (
        <Plain hash={hash} title="We cannot find this payment">
          Check that you copied the whole hash, and that the payment was sent on Stellar and not on
          another network. A payment made in the last few seconds may not show yet.
        </Plain>
      );
    case "failed":
      return (
        <Plain hash={hash} title="The payment did not go through">
          Stellar rejected it on {formatDateTime(result.createdAt)}, so the money never left the
          sending wallet, apart from a tiny network fee. Check your wallet’s balance before you send
          it again, and add the memo this time.
        </Plain>
      );
    case "no_payment":
      return (
        <Plain hash={hash} title="This transaction did not send a payment">
          It is a real Stellar transaction from {formatDateTime(result.createdAt)}, but it did
          something else, such as changing a setting. Look for the payment in your wallet’s history
          and copy that hash.
        </Plain>
      );
    case "checked": {
      const several = result.payments.length > 1;
      return (
        <Sheet copy="pink">
          <CheckAnother />
          {several && (
            <h1 className="several">This transaction holds {result.payments.length} payments</h1>
          )}
          {result.payments.map((payment) => (
            <PaymentAnswer
              key={payment.index}
              result={result}
              payment={payment}
              headingLevel={several ? "h2" : "h1"}
            />
          ))}
        </Sheet>
      );
    }
  }
}

function Plain({
  hash,
  title,
  children,
}: {
  hash: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Sheet copy="pink">
      <CheckAnother />
      <div className="answer">
        <h1>{title}</h1>
        <p className="lede">{children}</p>
        <div className="asked">
          <p>You asked about</p>
          <Comb value={hash} wide />
        </div>
      </div>
    </Sheet>
  );
}

const CheckAnother = () => (
  <p>
    <Link href="/">Check another payment</Link>
  </p>
);
