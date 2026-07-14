import {
  StellarWalletsKit,
  WalletNetwork,
  FreighterModule,
  AlbedoModule,
} from "@creit.tech/stellar-wallets-kit";

export const kit = new StellarWalletsKit({
  network: WalletNetwork.TESTNET,
  modules: [new FreighterModule(), new AlbedoModule()],
});

export async function connectWallet() {
  return new Promise((resolve, reject) => {
    kit.openModal({
      onWalletSelected: async (option) => {
        kit.setWallet(option.id);
        const { address } = await kit.getAddress();
        resolve(address);
      },
      onClosed: (err) => {
        if (err) reject(err);
      },
    });
  });
}

export async function signTransaction(xdr, publicKey) {
  const { signedTxXdr } = await kit.signTransaction(xdr, {
    address: publicKey,
    networkPassphrase: WalletNetwork.TESTNET,
  });
  return signedTxXdr;
}
