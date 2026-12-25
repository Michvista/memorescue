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
    return PRACTICE_EXCHANGE_ADDRESS && address === PRACTICE_EXCHANGE_ADDRESS
      ? { name: "Practice Exchange", tags: ["exchange"] }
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
  isExchange(entry) || (entry?.tags.includes("memo-required") ?? false);

export const isFlagged = (entry: DirectoryEntry | null) =>
  entry?.tags.some((tag) => tag === "malicious" || tag === "unsafe") ?? false;
