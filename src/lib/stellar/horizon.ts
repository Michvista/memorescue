import { HORIZON_URL, type Network } from "@/config";
import { getJson } from "./http";

/** The parts of Horizon's responses we read. */
export interface HorizonTransaction {
  hash: string;
  successful: boolean;
  memo_type: string;
  memo?: string;
  created_at: string;
}

export interface HorizonOperation {
  id: string;
  type: string;
  source_account: string;
  from?: string;
  to?: string;
  to_muxed?: string;
  to_muxed_id?: string;
  amount?: string;
  asset_type?: string;
  asset_code?: string;
  asset_issuer?: string;
  // create_account
  funder?: string;
  account?: string;
  starting_balance?: string;
  // invoke_host_function
  asset_balance_changes?: HorizonBalanceChange[] | null;
}

export interface HorizonBalanceChange {
  type: string;
  from?: string;
  to?: string;
  amount: string;
  asset_type: string;
  asset_code?: string;
  asset_issuer?: string;
  destination_muxed_id?: string;
}

/** A transaction never changes once it is in a ledger. */
const ONE_DAY = 86_400;

/** A transaction holds at most 100 operations, so one page is always enough. */
const MAX_OPERATIONS = 200;

export function fetchTransaction(network: Network, hash: string) {
  return getJson<HorizonTransaction>(
    "Stellar",
    `${HORIZON_URL[network]}/transactions/${hash}`,
    ONE_DAY,
  );
}

export async function fetchOperations(
  network: Network,
  hash: string,
): Promise<HorizonOperation[]> {
  const page = await getJson<{ _embedded: { records: HorizonOperation[] } }>(
    "Stellar",
    `${HORIZON_URL[network]}/transactions/${hash}/operations?limit=${MAX_OPERATIONS}`,
    ONE_DAY,
  );
  return page?._embedded.records ?? [];
}
