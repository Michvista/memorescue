"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { explainBadInput, looksSecret, parseTransactionHash } from "@/lib/lookup/parse";

export function LookupForm() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function change(text: string) {
    // Wipe a secret at once. It is never kept, shown or sent.
    const secret = looksSecret(text);
    setValue(secret ? "" : text);
    setError(secret ? explainBadInput(text) : null);
  }

  function submit() {
    const hash = parseTransactionHash(value);
    if (!hash) {
      setError(explainBadInput(value));
      input.current?.focus();
      return;
    }
    startTransition(() => router.push(`/tx/${hash}`));
  }

  return (
    <form
      className="lookup"
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label htmlFor="transaction">Transaction hash or link</label>
      <div className="lookup__bar">
        <input
          ref={input}
          id="transaction"
          name="transaction"
          value={value}
          placeholder="Paste it here"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={error !== null}
          aria-describedby={error ? "transaction-error" : "transaction-hint"}
          onChange={(event) => change(event.target.value)}
        />
        <button className="button button--go" disabled={pending}>
          {pending ? "Looking…" : "Find it"}
        </button>
      </div>
      {error ? (
        <p id="transaction-error" className="problem" role="alert">
          {error}
        </p>
      ) : (
        <p id="transaction-hint">Your wallet shows it in the payment’s details.</p>
      )}
    </form>
  );
}
