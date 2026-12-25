"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { explainBadInput, looksSecret, parseTransactionHash } from "@/lib/lookup/parse";

export function LookupForm() {
  const router = useRouter();
  const input = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function change(text: string) {
    // Wipe a secret at once. It is never kept, shown or sent.
    if (looksSecret(text)) {
      setValue("");
      setError(explainBadInput(text));
      return;
    }
    setError(null);
    // Pasting an explorer link leaves just the hash in the boxes.
    setValue(parseTransactionHash(text) ?? text.trimStart());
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
      <label htmlFor="transaction">Paste the transaction hash, or a link to it</label>
      <div className="comb-box lookup__boxes">
        <textarea
          ref={input}
          className="comb comb--hash"
          id="transaction"
          name="transaction"
          value={value}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={error !== null}
          aria-describedby={error ? "transaction-error" : "transaction-hint"}
          onChange={(event) => change(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
      </div>
      <div className="lookup__row">
        <button className="button" disabled={pending}>
          {pending ? "Checking…" : "Find my money"}
        </button>
        {error ? (
          <p id="transaction-error" className="problem" role="alert">
            {error}
          </p>
        ) : (
          <p id="transaction-hint">
            Your wallet shows it in the payment’s details. One box for each of its 64 characters.
          </p>
        )}
      </div>
    </form>
  );
}
