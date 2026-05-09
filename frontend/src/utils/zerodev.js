import { ethers } from 'ethers';

// Simulated passkey wallet (works on Hardhat local)
// Creates a random wallet and funds it from Hardhat account #0
export async function createPasskeySigner() {
    const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
    const randomWallet = ethers.Wallet.createRandom();
    const signer = randomWallet.connect(provider);
    const address = await signer.getAddress();

    // Fund the wallet with 1 ETH from the default Hardhat account #0
    try {
        const defaultSigner = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider);
        const balance = await provider.getBalance(address);
        if (balance === 0n) {
            const tx = await defaultSigner.sendTransaction({
                to: address,
                value: ethers.parseEther('1')
            });
            await tx.wait();
            console.log(`✅ Funded passkey wallet with 1 ETH`);
        }
    } catch (err) {
        console.warn('Funding failed (node not running or already funded)');
    }

    // Return a signer object compatible with ethers.Signer
    const ethersSigner = {
        // Core methods
        getAddress: async () => address,
        signMessage: async (message) => await signer.signMessage(message),
        sendTransaction: async (tx) => await signer.sendTransaction(tx),
        // Provider property
        provider: provider,
        // Additional methods for compatibility
        _isSigner: true,
        connect: (prov) => signer.connect(prov)
    };

    return { signer: ethersSigner, address };
}