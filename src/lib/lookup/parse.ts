const HASH = /(?<![0-9a-f])[0-9a-f]{64}(?![0-9a-f])/i;

/** Accepts a bare hash or a link copied from a block explorer. */
export function parseTransactionHash(input: string): string | null {
  return input.match(HASH)?.[0].toLowerCase() ?? null;
}

const isSecretKey = (text: string) => /^S[A-Z2-7]{55}$/.test(text);
const isRecoveryPhrase = (text: string) => /^([a-z]+\s+){11,}[a-z]+$/i.test(text);

export function looksSecret(input: string): boolean {
  const text = input.trim();
  return isSecretKey(text) || isRecoveryPhrase(text);
}

/** Explains what was pasted, when it is something people commonly mix up. */
export function explainBadInput(input: string): string {
  const text = input.trim();
  if (!text) return "Paste a transaction hash first.";
  if (isSecretKey(text)) {
    return "That looks like a secret key. Never paste it into any website. If you have pasted it anywhere, move your money to a new wallet.";
  }
  if (/^[GM][A-Z2-7]{55,}$/.test(text)) {
    return "That is a wallet address. We need the transaction hash, which your wallet shows in the payment’s details.";
  }
  if (isRecoveryPhrase(text)) {
    return "That looks like a recovery phrase. Never paste it into any website. If you have pasted it anywhere, move your money to a new wallet.";
  }
  if (/^0x/i.test(text)) {
    return "That starts with 0x, so it is from another network, such as Ethereum. This page only reads Stellar payments.";
  }
  return "That is not a transaction hash. A Stellar hash has 64 characters, using only 0 to 9 and a to f.";
}
