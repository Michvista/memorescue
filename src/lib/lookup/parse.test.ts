import { describe, expect, test } from "vitest";
import { explainBadInput, looksSecret, parseTransactionHash } from "./parse";

const hash = "3f".repeat(32);

describe("parseTransactionHash", () => {
  test.each([
    ["a bare hash", hash],
    ["spaces and capitals", `  ${hash.toUpperCase()}\n`],
    ["an explorer link", `https://stellar.expert/explorer/public/tx/${hash}?x=1`],
  ])("reads %s", (_, input) => expect(parseTransactionHash(input)).toBe(hash));

  test.each([
    ["too short", hash.slice(1)],
    ["too long", `${hash}a`],
    ["an address", `G${"A".repeat(55)}`],
    ["nothing", ""],
  ])("rejects %s", (_, input) => expect(parseTransactionHash(input)).toBeNull());
});

test("looksSecret catches keys and phrases, not hashes or addresses", () => {
  expect(looksSecret(` S${"A".repeat(55)} `)).toBe(true);
  expect(looksSecret("one two three four five six seven eight nine ten eleven twelve")).toBe(true);
  expect(looksSecret(hash)).toBe(false);
  expect(looksSecret(`G${"A".repeat(55)}`)).toBe(false);
});

describe("explainBadInput", () => {
  test.each([
    ["", "Paste a transaction hash"],
    [`S${"A".repeat(55)}`, "secret key"],
    [`G${"A".repeat(55)}`, "wallet address"],
    ["one two three four five six seven eight nine ten eleven twelve", "recovery phrase"],
    [`0x${"a".repeat(40)}`, "another network"],
    ["hello", "64 characters"],
  ])("%s", (input, expected) => expect(explainBadInput(input)).toContain(expected));
});
