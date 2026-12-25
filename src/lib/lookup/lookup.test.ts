import { afterEach, describe, expect, test, vi } from "vitest";
import { ServiceUnavailableError } from "@/lib/stellar/http";
import { lookUpTransaction } from ".";

const HASH = "ab".repeat(32);
const EXCHANGE = "GEXCHANGE";
const tx = {
  hash: HASH,
  successful: true,
  memo_type: "none",
  created_at: "2026-12-24T10:00:00Z",
};
const payment = {
  id: "1",
  type: "payment",
  source_account: "GME",
  from: "GME",
  to: EXCHANGE,
  amount: "9443.0000000",
  asset_type: "credit_alphanum4",
  asset_code: "USDC",
  asset_issuer: "GISSUER",
};
const directory: Record<string, unknown> = {
  [EXCHANGE]: { name: "Binance", domain: "binance.com", tags: ["exchange", "memo-required"] },
  GSWEEP: { name: "Binance Deposits", domain: "binance.com", tags: ["exchange"] },
  GOTHEREXCHANGE: { name: "Kraken", domain: "kraken.com", tags: ["exchange"] },
};

/** Answers like the real services: a number is an HTTP error status. */
function serve({
  main = tx as object | number,
  test = 404 as object | number,
  operations = [payment] as object[],
  directoryStatus = 200,
}) {
  const reply = (body: object | number) =>
    typeof body === "number" ? new Response("{}", { status: body }) : Response.json(body);

  vi.stubGlobal("fetch", async (url: string) => {
    if (url.includes("/directory/")) {
      if (directoryStatus !== 200) return reply(directoryStatus);
      return reply((directory[url.split("/").pop()!] as object) ?? 404);
    }
    if (url.includes("/operations")) return reply({ _embedded: { records: operations } });
    return reply(url.includes("testnet") ? test : main);
  });
}

async function onlyPayment() {
  const result = await lookUpTransaction(HASH);
  if (result.status !== "checked") throw new Error(`got ${result.status}`);
  expect(result.payments).toHaveLength(1);
  return result.payments[0];
}

afterEach(() => vi.unstubAllGlobals());

describe("the five results", () => {
  test("missing memo", async () => {
    serve({});
    expect(await onlyPayment()).toMatchObject({
      verdict: "missing_memo",
      amount: "9443.0000000",
      assetCode: "USDC",
      recipient: { name: "Binance" },
      sentFromExchange: false,
    });
  });

  test("memo is there", async () => {
    serve({ main: { ...tx, memo_type: "id", memo: "123" } });
    expect((await onlyPayment()).verdict).toBe("memo_present");
  });

  test("payment failed", async () => {
    serve({ main: { ...tx, successful: false } });
    expect((await lookUpTransaction(HASH)).status).toBe("failed");
  });

  test("not a known exchange", async () => {
    serve({ operations: [{ ...payment, to: "GSTRANGER" }] });
    expect((await onlyPayment()).verdict).toBe("unknown_address");
  });

  test("not found on either network", async () => {
    serve({ main: 404 });
    expect((await lookUpTransaction(HASH)).status).toBe("not_found");
  });
});

describe("cases that are easy to get wrong", () => {
  test("a muxed address already names the customer", async () => {
    serve({ operations: [{ ...payment, to_muxed: "MABC", to_muxed_id: "42" }] });
    expect(await onlyPayment()).toMatchObject({ verdict: "memo_present", muxedId: "42" });
  });

  test("a blank text memo counts as missing", async () => {
    serve({ main: { ...tx, memo_type: "text", memo: " " } });
    expect((await onlyPayment()).verdict).toBe("missing_memo");
  });

  test("a payment sent from another exchange is marked", async () => {
    serve({ operations: [{ ...payment, from: "GOTHEREXCHANGE" }] });
    expect((await onlyPayment()).sentFromExchange).toBe(true);
  });

  test("an exchange sweeping its own deposits is not a missing memo", async () => {
    serve({ operations: [{ ...payment, from: "GSWEEP" }] });
    expect((await onlyPayment()).verdict).toBe("internal_transfer");
  });

  test("shows only exchange payments, keeping their positions", async () => {
    serve({
      operations: [
        { ...payment, to: "GSTRANGER" },
        { id: "2", type: "change_trust", source_account: "GME" },
        payment,
        payment,
      ],
    });
    const result = await lookUpTransaction(HASH);
    expect(result.status === "checked" && result.payments.map((p) => p.index)).toEqual([1, 2]);
  });

  test("reads transfers made through a token contract", async () => {
    serve({
      operations: [
        {
          id: "1",
          type: "invoke_host_function",
          source_account: "GME",
          asset_balance_changes: [
            { type: "transfer", from: "GME", to: EXCHANGE, amount: "5.0000000", asset_type: "native" },
            { type: "mint", to: "GME", amount: "1.0000000", asset_type: "native" },
          ],
        },
      ],
    });
    expect(await onlyPayment()).toMatchObject({ verdict: "missing_memo", assetCode: "XLM" });
  });

  test("a transaction with no payment says so", async () => {
    serve({ operations: [{ id: "1", type: "change_trust", source_account: "GME" }] });
    expect((await lookUpTransaction(HASH)).status).toBe("no_payment");
  });

  test("falls back to the test network and labels it", async () => {
    serve({ main: 404, test: tx });
    expect(await lookUpTransaction(HASH)).toMatchObject({ network: "testnet" });
  });
});

describe("outages are never reported as an answer", () => {
  test("Horizon down is not 'not found'", async () => {
    serve({ main: 503 });
    await expect(lookUpTransaction(HASH)).rejects.toBeInstanceOf(ServiceUnavailableError);
  });

  test("directory down is not 'unknown address'", async () => {
    serve({ directoryStatus: 429 });
    await expect(lookUpTransaction(HASH)).rejects.toBeInstanceOf(ServiceUnavailableError);
  });
});
