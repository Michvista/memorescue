import { createHash } from "node:crypto";
import { expect, test } from "vitest";
import { claimAsText, sealClaimFile, type ClaimSubject } from "./file";

const subject: ClaimSubject = {
  network: "public",
  hash: "a".repeat(64),
  createdAt: "2026-12-24T10:00:00Z",
  exchangeName: "Binance",
  payment: { index: 0, from: "GSENDER", to: "GEXCHANGE", amount: "20.0000000", assetCode: "XLM" },
};
const details = { account: " me@example.com ", correctMemo: "12345", note: "" };

test("the hash covers the exact text that is saved", async () => {
  const { text, hash } = await sealClaimFile(subject, details);
  expect(hash).toBe(createHash("sha256").update(text).digest("hex"));
});

test("two files with the same details have different hashes", async () => {
  const [a, b] = await Promise.all([
    sealClaimFile(subject, details),
    sealClaimFile(subject, details),
  ]);
  expect(a.hash).not.toBe(b.hash);
});

test("the text version has what a form asks for and skips empty lines", async () => {
  const { file } = await sealClaimFile(subject, details);
  const text = claimAsText(file);
  expect(text).toContain("Deposit address: GEXCHANGE");
  expect(text).toContain("Amount: 20.0000000 XLM");
  expect(text).toContain("Binance account: me@example.com");
  expect(text).not.toContain("Note:");
  expect(text).not.toContain("Asset issuer:");
});
