"use client";

import { useState } from "react";
import { sha256Hex } from "@/lib/claim/file";
import { CheckIcon, CrossIcon } from "./icons";

export function FileChecker({ expectedHash }: { expectedHash: string }) {
  const [result, setResult] = useState<{ name: string; matches: boolean } | null>(null);

  async function check(file: File | undefined) {
    if (!file) return setResult(null);
    const matches = (await sha256Hex(await file.arrayBuffer())) === expectedHash;
    setResult({ name: file.name, matches });
  }

  return (
    <section className="todo">
      <h2>Check the customer’s file</h2>
      <div className="todo__body">
        <label htmlFor="claim-file">Choose the .json file the customer sent you</label>
        <input
          id="claim-file"
          type="file"
          accept=".json,application/json"
          onChange={(event) => check(event.target.files?.[0])}
        />
        <p>It is checked in your browser and not uploaded.</p>
        <div aria-live="polite">
          {result && (
            <p className={result.matches ? "result result--good" : "result result--bad"}>
              {result.matches ? <CheckIcon /> : <CrossIcon />}
              <span>
                {result.matches
                  ? `${result.name} is the file that was signed for.`
                  : `${result.name} is not the file that was signed for. It may have been edited after signing, or replaced by a later claim.`}
              </span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
