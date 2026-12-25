"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { explainBadInput, parseTransactionHash } from "@/lib/lookup/parse";

export function LookupForm() {
  const router = useRouter();
  const input = useRef<HTMLTextAreaElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Checked here first, so a secret key pasted by mistake is not sent to our server.
  function submit(data: FormData) {
    const text = String(data.get("transaction") ?? "");
    const hash = parseTransactionHash(text);
    if (!hash) {
      setError(explainBadInput(text));
      input.current?.focus();
      return;
    }
    setError(null);
    startTransition(() => router.push(`/tx/${hash}`));
  }

  return (
    <form
      className="lookup"
      onSubmit={(event) => {
        event.preventDefault();
        submit(new FormData(event.currentTarget));
      }}
      method="post"
    >
      <label htmlFor="transaction">Transaction hash or explorer link</label>
      <textarea
        ref={input}
        id="transaction"
        name="transaction"
        rows={2}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={error !== null}
        aria-describedby={error ? "transaction-error" : "transaction-hint"}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
      />
      {error ? (
        <p id="transaction-error" className="field-error" role="alert">
          {error}
        </p>
      ) : (
        <p id="transaction-hint" className="hint">
          Your wallet shows it in the payment’s details. It has 64 letters and numbers.
        </p>
      )}
      <button className="button" disabled={pending}>
        {pending ? "Checking…" : "Check this payment"}
      </button>
    </form>
  );
}
