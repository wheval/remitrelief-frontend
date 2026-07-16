import {
  StellarWalletsKit,
  WalletNetwork,
  FreighterModule,
  AlbedoModule,
} from "@creit.tech/stellar-wallets-kit";

const network =
  (import.meta.env.VITE_STELLAR_NETWORK || "TESTNET").toUpperCase() ===
  "PUBLIC"
    ? WalletNetwork.PUBLIC
    : WalletNetwork.TESTNET;

export const kit = new StellarWalletsKit({
  network,
  modules: [new FreighterModule(), new AlbedoModule()],
});

/**
 * Open the wallet modal and return the selected public key.
 */
export async function connectWallet() {
  return new Promise((resolve, reject) => {
    kit.openModal({
      onWalletSelected: async (option) => {
        try {
          kit.setWallet(option.id);
          const { address } = await kit.getAddress();
          resolve(address);
        } catch (err) {
          reject(err);
        }
      },
      onClosed: (err) => {
        if (err) reject(err);
        else reject(new Error("Wallet modal closed"));
      },
    });
  });
}

/**
 * Sign a transaction XDR with the connected wallet.
 */
export async function signTransaction(xdr, publicKey) {
  const { signedTxXdr } = await kit.signTransaction(xdr, {
    address: publicKey,
    networkPassphrase: network,
  });
  return signedTxXdr;
}
