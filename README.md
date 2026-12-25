# Memo Rescue

Sent crypto to an exchange without the memo? Paste the Stellar transaction and get what you need to
ask for it back.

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

Lookups and claim files work with no setup. Signing needs the contract, below.

```shell
npm test             # lookup rules, claim file, exchange data
npm run lint
npm run typecheck
```

## Turn on signing (test network)

Needs Rust 1.91 or newer and the [Stellar CLI](https://developers.stellar.org/docs/tools/cli) 30 or
newer.

```shell
rustup target add wasm32v1-none
(cd contracts/memo-rescue && cargo test)
./scripts/setup-testnet.sh
```

The script prints two values. Put them in `.env.local` (see `.env.example`) and restart.

To try a claim without real money, switch the Varial wallet (formerly Freighter) to Test Net, send a
few test XLM to the practice exchange address with no memo, and paste that transaction's hash.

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
- **Muxed (M...) addresses already carry a customer number,** so they do not count as a missing memo.

## Adding an exchange

Add an entry to `src/data/exchanges.json`. Set `confirmed` to `true` only after reading the
exchange's own help page, and fill in `checked_on`. Until then the app links to official support and
says the steps are not confirmed.
