import { expect, test } from "vitest";
import data from "@/data/exchanges.json";
import { findGuide } from "./exchanges";

test("matches a domain and its subdomains, but not lookalikes", () => {
  expect(findGuide("binance.com")?.id).toBe("binance");
  expect(findGuide("www.kraken.com")?.id).toBe("kraken");
  expect(findGuide("notbinance.com")).toBeUndefined();
  expect(findGuide("binance.com.evil.io")).toBeUndefined();
  expect(findGuide(undefined)).toBeUndefined();
});

test.each(data)("$name: every link is on its own https domain", ({ official_link, domains }) => {
  const url = new URL(official_link);
  expect(url.protocol).toBe("https:");
  expect(domains.some((d) => url.hostname === d || url.hostname.endsWith(`.${d}`))).toBe(true);
});

test.each(data)("$name: steps exist only if someone checked them", (guide) => {
  expect(guide.steps.length > 0).toBe(guide.confirmed);
  expect(guide.checked_on !== null).toBe(guide.confirmed);
});
