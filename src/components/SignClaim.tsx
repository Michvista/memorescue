"use client";

import Link from "next/link";
import { useState } from "react";
import { CONTRACT_ID, FRIENDBOT_URL } from "@/config";
import type { ClaimSubject } from "@/lib/claim/file";
import { connectWallet, requireTestNetwork, signForTestNetwork, WalletError } from "@/lib/claim/wallet";
import { shorten } from "@/lib/format";
import { CopyButton } from "./CopyButton";

type Step =
  | { name: "ready"; problem?: string; needsAccount?: boolean }
  | { name: "working"; doing: string }
  | { name: "done" };

// The Stellar SDK is large, so it loads only for people who choose to sign.
const contract = () => import("@/lib/claim/contract");

export function SignClaim({
  subject,
  packHash,
  canSign,
}: {
  subject: ClaimSubject;
  packHash: string;
  canSign: boolean;
}) {
  const [step, setStep] = useState<Step>({ name: "ready" });
  const sender = subject.payment.from;
  const claimPath = `/claim/${subject.hash}/${sender}`;

  if (!canSign) {
    return (
      <Section>
        <p>
          You cannot sign for this payment, because the address that sent it is not a wallet you
          hold the key to. Your claim file is still useful: send it with the proof from the exchange
          or service you paid from.
        </p>
      </Section>
    );
  }

  if (!CONTRACT_ID) {
    return (
      <Section>
        <p>Signing is not switched on for this copy of Memo Rescue. Your claim file works without it.</p>
      </Section>
    );
  }

  async function fundAccount() {
    setStep({ name: "working", doing: "Opening a free test account…" });
    const response = await fetch(`${FRIENDBOT_URL}?addr=${encodeURIComponent(sender)}`).catch(
      () => null,
    );
    setStep(
      response?.ok
        ? { name: "ready" }
        : {
            name: "ready",
            needsAccount: true,
            problem: "The test network’s faucet did not answer. Try again in a minute.",
          },
    );
  }

  async function sign() {
    try {
      setStep({ name: "working", doing: "Waiting for your wallet to connect…" });
      const address = await connectWallet();
      if (address !== sender) {
        throw new WalletError(
          `This wallet is ${shorten(address)}, but ${shorten(sender)} sent the payment. Only the wallet that sent it can sign. Switch accounts in your wallet, then try again.`,
        );
      }
      await requireTestNetwork();

      setStep({ name: "working", doing: "Preparing the claim…" });
      const { buildClaim, submitClaim } = await contract();
      const unsigned = await buildClaim({
        sender,
        hash: subject.hash,
        exchange: subject.exchangeName,
        packHash,
      });

      setStep({ name: "working", doing: "Check the request in your wallet, then approve it…" });
      const signed = await signForTestNetwork(unsigned, sender);

      setStep({ name: "working", doing: "Recording the claim on the test network…" });
      await submitClaim(signed);
      setStep({ name: "done" });
    } catch (error) {
      setStep(await explain(error));
    }
  }

  if (step.name === "done") {
    return (
      <Section>
        <div role="status">
          <p>
            <strong>Claim recorded.</strong> Send this page’s link to {subject.exchangeName} with
            your claim file. It shows that the wallet that sent the payment made the claim.
          </p>
          <div className="actions">
            <Link className="button" href={claimPath}>
              Open the claim page
            </Link>
            <CopyLink path={claimPath} />
          </div>
        </div>
      </Section>
    );
  }

  const working = step.name === "working";
  return (
    <Section>
      <p>
        Sign with the wallet that sent the payment, {shorten(sender)}. This records the fingerprint
        of your file on Stellar’s test network, so {subject.exchangeName} can see that the claim
        comes from the sender. It moves no money.
      </p>
      <p>
        You need the Varial browser extension, which used to be called Freighter, switched to Test
        Net. Save your claim file first.
      </p>
      {step.name === "ready" && step.problem && (
        <p className="problem" role="alert">
          {step.problem}
        </p>
      )}
      <div className="actions">
        {step.name === "ready" && step.needsAccount ? (
          <button type="button" className="button" onClick={fundAccount}>
            Open a free test account
          </button>
        ) : (
          <button type="button" className="button" onClick={sign} disabled={working}>
            {working ? "Signing…" : "Connect wallet and sign"}
          </button>
        )}
        <p aria-live="polite">{working && step.doing}</p>
      </div>
    </Section>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return (
    <section className="sign no-print" aria-labelledby="sign-title">
      <h2 id="sign-title">Prove the payment was yours</h2>
      {children}
    </section>
  );
}

function CopyLink({ path }: { path: string }) {
  return <CopyButton text={`${window.location.origin}${path}`} label="Copy the link" />;
}

async function explain(error: unknown): Promise<Step> {
  if (error instanceof WalletError) return { name: "ready", problem: error.message };

  const { AccountMissingError, UnconfirmedError } = await contract();
  if (error instanceof AccountMissingError) {
    return {
      name: "ready",
      needsAccount: true,
      problem:
        "Your wallet has never been used on the test network. It needs a free test account first.",
    };
  }
  if (error instanceof UnconfirmedError) {
    return {
      name: "ready",
      problem:
        "The claim was sent, but the test network has not confirmed it yet. Check the claim page in a few minutes before you sign again.",
    };
  }
  console.error(error);
  return {
    name: "ready",
    problem: "The test network did not accept the claim. Nothing was recorded. Try again in a minute.",
  };
}
