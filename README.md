# Memo Rescue

Sent crypto to an exchange without the memo? Paste the Stellar transaction and get what you need to
ask for it back.

**Live app: https://memorescue.vercel.app**

A big exchange uses one Stellar address for thousands of customers. The memo tells it whose money
arrived. Leave it out and the payment succeeds, but nobody's balance goes up. Memo Rescue reads the
payment, says what happened in plain words, shows the exchange's own recovery steps, and writes a
claim file with every detail its form asks for. You can then sign with the sending wallet to prove
the claim comes from the sender.

It never moves money, never asks for a secret key, and never promises a refund.

## Run it

Needs Node 22 or newer.

```shell
npm install
npm run dev
```

It works with no setup. Settings you can change are in `.env.example`.

```shell
npm test             # lookup rules, claim file, exchange data
npm run lint
npm run typecheck
```

## Try a claim without real money

1. Install the [Varial](https://developers.stellar.org/docs/build/guides/freighter) wallet, which used to be called Freighter, and switch
   it to Test Net.
2. Send a few test XLM, with no memo, to the practice exchange:
   `GDGF2737YCCNI456OHJYE3SXRGWKEI2Q2WRDMXJYJYJZ2KQ2JKTS3JR2`
3. Paste that transaction's hash into Memo Rescue, make the claim file, and sign.

## Contract

On Stellar's **test network**:
[`CCE6FQHNAGKYZQLTOP7ETFHU2SPNRPBQSALGAWOA527GY6DQ76QRKM7J`](https://stellar.expert/explorer/testnet/contract/CCE6FQHNAGKYZQLTOP7ETFHU2SPNRPBQSALGAWOA527GY6DQ76QRKM7J)

It has two functions, `file` and `get`, and no owner. The test network is wiped from time to time, and
the contract must be deployed again when that happens.

To deploy your own you need Rust 1.91 or newer and the
[Stellar CLI](https://developers.stellar.org/docs/tools/cli) 30 or newer:

```shell
rustup target add wasm32v1-none
(cd contracts/memo-rescue && cargo test)
./scripts/setup-testnet.sh    # prints the two values for .env.local
```

## How it works

```
browser ── /tx/{hash} ──> Next.js server ──> Horizon            the payment
                                         └─> StellarExpert      who owns the address
browser ── claim file made and hashed on the device
        ── wallet signs ──> contract on the test network       hash of the file only
/claim/{hash}/{sender} ──> contract + Horizon                  does the signer match the sender?
```

| Where | What |
| --- | --- |
| `src/lib/lookup` | The rules. Turns a transaction into one plain result |
| `src/lib/stellar` | Horizon and directory clients. The only code that knows their formats |
| `src/lib/claim` | Claim file, contract calls, wallet |
| `src/data/exchanges.json` | Recovery steps per exchange, with the date each was checked |
| `contracts/memo-rescue` | The Soroban contract |

Decisions worth knowing:

- **No database.** The payment is on Stellar, the claim hash is in the contract, and personal details
  stay in a file on the user's device.
- **An outage is never an answer.** If Horizon or the directory is down, the page says so. It does
  not say "not found" or "unknown address".
- **The contract does not know about main network payments.** It proves which wallet signed. The claim
  page reads the payment and checks that the same wallet sent it.
- **The hash covers the exact bytes of the saved file,** so anyone can check it with `sha256sum`. A
  random salt stops people guessing the details.
- **Exchanges sweep deposits between their own addresses without a memo.** If one exchange owns both
  sides, the app says so and does not call it a lost deposit.
- **Muxed (M...) addresses already carry a customer number,** so they do not count as a missing memo.

## How often it happens

`node scripts/measure-missing-memos.mjs` counts recent deposits of at least 20 XLM or 5 USDC to
Coinbase's listed deposit addresses. On 25 December 2026, 83 of 4,702 had no memo: 43 from unlisted
addresses, 37 from other exchanges, and 3 from Coinbase itself. The home page uses a separate, larger
sample. Neither is a count of lost money: some senders look like businesses, and the network does not
show who was refunded.

## Adding an exchange

Add an entry to `src/data/exchanges.json`. Set `confirmed` to `true` only after reading the
exchange's own help page, and fill in `checked_on`. Until then the app links to official support and
says the steps are not confirmed.
