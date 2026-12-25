"use client";

import { useState } from "react";

const SHOWN_FOR_MS = 2_000;

export function CopyButton({
  text,
  label = "Copy",
  what,
}: {
  text: string;
  label?: string;
  what?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "blocked">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("blocked");
    }
    setTimeout(() => setState("idle"), SHOWN_FOR_MS);
  }

  return (
    <button
      type="button"
      className={`button button--quiet no-print${state === "copied" ? " is-copied" : ""}`}
      onClick={copy}
    >
      <span aria-live="polite">
        {state === "copied" ? "Copied ✓" : state === "blocked" ? "Select and copy it" : label}
      </span>
      {what && <span className="visually-hidden"> {what}</span>}
    </button>
  );
}
