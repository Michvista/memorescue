import { TESTNET_PASSPHRASE } from "@/config";

/** A problem the user can fix. `message` is shown as is. */
export class WalletError extends Error {}

// The wallet SDK touches `window`, so it is only loaded in the browser, on demand.
const sdk = () => import("@stellar/varial-sdk");

export async function connectWallet(): Promise<string> {
  const { isConnected, requestAccess } = await sdk();
  const { isConnected: installed } = await isConnected();
  if (!installed) {
    throw new WalletError(
      "We cannot find the Varial wallet (it used to be called Freighter). Install or unlock the browser extension on this computer, then try again.",
    );
  }
  const { address, error } = await requestAccess();
  if (error || !address) {
    throw new WalletError("The wallet did not share its address. Open it and approve the request.");
  }
  return address;
}

export async function requireTestNetwork(): Promise<void> {
  const { getNetworkDetails } = await sdk();
  const { networkPassphrase, error } = await getNetworkDetails();
  if (error) throw new WalletError("We could not read which network your wallet is on.");
  if (networkPassphrase !== TESTNET_PASSPHRASE) {
    throw new WalletError(
      "Your wallet is not on the test network, so we stopped. Switch it to Test Net in the wallet’s settings, then try again.",
    );
  }
}

export async function signForTestNetwork(xdr: string, address: string): Promise<string> {
  // Checked again here because the user can switch networks between steps.
  await requireTestNetwork();
  const { signTransaction } = await sdk();
  const { signedTxXdr, signerAddress, error } = await signTransaction(xdr, {
    networkPassphrase: TESTNET_PASSPHRASE,
    address,
  });
  if (error || !signedTxXdr) {
    throw new WalletError("The claim was not signed. Nothing has been recorded.");
  }
  if (signerAddress && signerAddress !== address) {
    throw new WalletError("A different wallet signed. Switch back to the wallet that sent the payment.");
  }
  return signedTxXdr;
}
