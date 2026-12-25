#!/usr/bin/env bash
# Builds and deploys the claim contract to the test network, and opens the
# practice exchange account. Prints the two values .env.local needs.
# Test network only: no real money is involved.
set -euo pipefail
cd "$(dirname "$0")/../contracts/memo-rescue"

ensure_key() {
  if ! stellar keys public-key "$1" >/dev/null 2>&1; then
    stellar keys generate "$1" --network testnet
  fi
  # Fails if the account is already funded, which is fine.
  stellar keys fund "$1" --network testnet >/dev/null 2>&1 || true
}

ensure_key memo-rescue-deployer
ensure_key memo-rescue-practice-exchange

stellar contract build
contract_id=$(stellar contract deploy \
  --wasm target/wasm32v1-none/release/memo_rescue.wasm \
  --source-account memo-rescue-deployer \
  --network testnet)

echo "NEXT_PUBLIC_CONTRACT_ID=$contract_id"
echo "NEXT_PUBLIC_PRACTICE_EXCHANGE_ADDRESS=$(stellar keys public-key memo-rescue-practice-exchange)"
