"use client";

import { useState } from "react";
import {
  sealClaimFile,
  type ClaimantDetails,
  type ClaimSubject,
  type SealedClaimFile,
} from "@/lib/claim/file";
import { ClaimSheet } from "./ClaimSheet";
import { SignClaim } from "./SignClaim";

/** Stellar’s limit for a text memo. A numeric memo is always shorter. */
const MAX_MEMO_LENGTH = 28;

export function ClaimBuilder({ subject, canSign }: { subject: ClaimSubject; canSign: boolean }) {
  const [details, setDetails] = useState<ClaimantDetails>({
    account: "",
    correctMemo: "",
    note: "",
  });
  const [sealed, setSealed] = useState<SealedClaimFile | null>(null);
  const { exchangeName } = subject;

  const field = (name: keyof ClaimantDetails) => ({
    id: name,
    name,
    value: details[name],
    autoComplete: "off",
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setDetails({ ...details, [name]: event.target.value }),
  });

  if (sealed) {
    return (
      <div className="answer">
        <h1 className="no-print">Now give this to {exchangeName}.</h1>
        <p className="lede no-print">
          Copy the details into {exchangeName}’s form or chat, or print this page. Nothing here has
          been sent to anyone.
        </p>
        <ClaimSheet sealed={sealed} onEdit={() => setSealed(null)} />
        <SignClaim subject={subject} packHash={sealed.hash} canSign={canSign} />
      </div>
    );
  }

  return (
    <div className="answer">
      <h1>Fill in what only you know.</h1>
      <p className="lede">
        The payment is filled in already. Everything here is optional, and none of it leaves this
        device.
      </p>
      <form
        className="details"
        method="post"
        onSubmit={async (event) => {
          event.preventDefault();
          setSealed(await sealClaimFile(subject, details));
          window.scrollTo({ top: 0 });
        }}
      >
        <div>
          <label htmlFor="account">Your {exchangeName} email or customer ID</label>
          <input {...field("account")} spellCheck={false} aria-describedby="account-hint" />
          <p id="account-hint" className="hint">
            Never your password. No exchange needs it to find a payment.
          </p>
        </div>
        <div>
          <label htmlFor="correctMemo">The memo you should have used</label>
          <div className="comb-box">
            <input
              {...field("correctMemo")}
              className="comb comb--memo"
              maxLength={MAX_MEMO_LENGTH}
              spellCheck={false}
              aria-describedby="memo-hint"
            />
          </div>
          <p id="memo-hint" className="hint">
            {exchangeName} shows it on your Stellar deposit page, next to the address.
          </p>
        </div>
        <div>
          <label htmlFor="note">Anything else that helps</label>
          <textarea {...field("note")} rows={3} />
        </div>
        <button className="button">Make the file</button>
      </form>
    </div>
  );
}
