import { expect, test } from "vitest";
import { formatAmount, formatDateTime, shorten } from "./format";

test("groups digits and drops trailing zeros", () => {
  expect(formatAmount("9443.0000000")).toBe("9,443");
  expect(formatAmount("1234567.5000000")).toBe("1,234,567.5");
  expect(formatAmount("0.0000001")).toBe("0.0000001");
});

test("keeps every digit of amounts a float would round", () => {
  expect(formatAmount("922337203685.4775807")).toBe("922,337,203,685.4775807");
});

test("shortens only long values", () => {
  expect(shorten("abc")).toBe("abc");
  expect(shorten("G".repeat(56))).toBe("GGGGGG…GGGGGG");
});

test("shows times in UTC", () => {
  expect(formatDateTime("2026-12-24T09:05:00Z")).toBe("24 December 2026 at 09:05 UTC");
});
