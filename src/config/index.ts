/** Hosts and IDs in one place. Every value has a working public default. */

export type Network = "public" | "testnet";

export const HORIZON_URL: Record<Network, string> = {
  public: process.env.HORIZON_PUBLIC_URL ?? "https://horizon.stellar.org",
  testnet: process.env.HORIZON_TESTNET_URL ?? "https://horizon-testnet.stellar.org",
};

export const DIRECTORY_URL =
  process.env.DIRECTORY_URL ?? "https://api.stellar.expert/explorer/directory";

// NEXT_PUBLIC_ values are read in the browser as well as on the server.
export const TESTNET_RPC_URL =
  process.env.NEXT_PUBLIC_TESTNET_RPC_URL ?? "https://soroban-testnet.stellar.org";

export const TESTNET_PASSPHRASE = "Test SDF Network ; September 2015";

export const FRIENDBOT_URL = "https://friendbot.stellar.org";

/** Empty until the contract is deployed. The UI turns signing off when it is. */
export const CONTRACT_ID = process.env.NEXT_PUBLIC_CONTRACT_ID ?? "";

/** A test network account that stands in for an exchange, so anyone can try a claim. */
export const PRACTICE_EXCHANGE_ADDRESS =
  process.env.NEXT_PUBLIC_PRACTICE_EXCHANGE_ADDRESS ?? "";
