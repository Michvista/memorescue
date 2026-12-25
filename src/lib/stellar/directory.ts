import { DIRECTORY_URL, PRACTICE_EXCHANGE_ADDRESS, type Network } from "@/config";
import { getJson } from "./http";

/** Who an address belongs to, from StellarExpert's public directory. */
export interface DirectoryEntry {
  name: string;
  domain?: string;
  tags: string[];
}

const SIX_HOURS = 21_600;

export async function lookUpAddress(
  network: Network,
  address: string,
): Promise<DirectoryEntry | null> {
  // The directory only covers the main network.
  if (network === "testnet") {
    return address === PRACTICE_EXCHANGE_ADDRESS
      ? { name: "Practice Exchange", tags: ["exchange", "memo-required"] }
      : null;
  }

  const entry = await getJson<Partial<DirectoryEntry>>(
    "The address directory",
    `${DIRECTORY_URL}/${address}`,
    SIX_HOURS,
  );
  if (!entry?.name) return null;
  return { name: entry.name, domain: entry.domain, tags: entry.tags ?? [] };
}

export const isExchange = (entry: DirectoryEntry | null) =>
  entry?.tags.includes("exchange") ?? false;

/** Exchanges, plus other shared accounts that ask for a memo. */
export const needsMemo = (entry: DirectoryEntry | null) =>
  isExchange(entry) || isDepositAddress(entry);

/** False for an exchange's other addresses, which customers are not normally given. */
export const isDepositAddress = (entry: DirectoryEntry | null) =>
  entry?.tags.includes("memo-required") ?? false;

/** Exchanges sweep deposits between their own addresses, always without a memo. */
export const isSameExchange = (a: DirectoryEntry | null, b: DirectoryEntry | null) =>
  isExchange(a) && isExchange(b) && a?.domain !== undefined && a.domain === b?.domain;

export const isFlagged = (entry: DirectoryEntry | null) =>
  entry?.tags.some((tag) => tag === "malicious" || tag === "unsafe") ?? false;
