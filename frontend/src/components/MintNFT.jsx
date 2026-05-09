import React, { useState } from 'react';
import { ethers } from 'ethers';
import { switchNetwork, getCurrentChainId, getSigner } from '../utils/web3';
import { getContractAddress } from '../utils/contracts';

function MintNFT({ account, ipfsHash, onMintSuccess }) {
  const [minting, setMinting] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [lastTxHash, setLastTxHash] = useState(null);
  const [lastTokenId, setLastTokenId] = useState(null);

  const TARGET_CHAIN_ID = 1337;
  const NFT_CONTRACT_ADDRESS = getContractAddress('SimpleNFT');

  const mintNFT = async () => {
    if (!NFT_CONTRACT_ADDRESS) {
      alert('NFT contract address not found. Please run deployment scripts first.');
      return;
    }
    if (!account) {
      alert('Please connect your wallet first.');
      return;
    }
    if (!ipfsHash) {
      alert('Please upload the report to IPFS first.');
      return;
    }

    const currentChainId = await getCurrentChainId();
    if (currentChainId !== TARGET_CHAIN_ID) {
      setSwitching(true);
      try {
        await switchNetwork(TARGET_CHAIN_ID);
        alert(`Network switched to Hardhat Local. Please click "Mint NFT Badge" again.`);
      } catch (error) {
        alert('Failed to switch network. Please add Hardhat Local to MetaMask manually:\n\nRPC: http://127.0.0.1:8545\nChain ID: 1337');
        setSwitching(false);
        return;
      } finally {
        setSwitching(false);
      }
      return;
    }

    setMinting(true);
    setLastTxHash(null);
    setLastTokenId(null);
    try {
      // Use the unified getSigner() – works for both MetaMask and Passkey
      const signer = await getSigner();
      if (!signer) throw new Error('No signer available');

      const contract = new ethers.Contract(
        NFT_CONTRACT_ADDRESS,
        ["function mint(address to, string memory ipfsHash) external returns (uint256)"],
        signer
      );
      const tx = await contract.mint(account, ipfsHash);
      setLastTxHash(tx.hash);
      const receipt = await tx.wait();

      let tokenId = null;
      const transferEventTopic = ethers.id("Transfer(address,address,uint256)");
      for (const log of receipt.logs) {
        if (log.topics && log.topics[0] === transferEventTopic) {
          tokenId = ethers.toNumber(log.topics[3]);
          break;
        }
      }

      if (tokenId === null) {
        const iface = new ethers.Interface(["function mint(address to, string memory ipfsHash) external returns (uint256)"]);
        const decoded = iface.decodeFunctionResult("mint", receipt.logs[0]?.data || "0x");
        tokenId = decoded[0].toString();
      }

      const finalTokenId = tokenId !== null ? tokenId : "Unknown";
      setLastTokenId(finalTokenId);
      alert(`✅ NFT minted successfully!\n\nTransaction hash: ${tx.hash}\nToken ID: ${finalTokenId}`);
      if (onMintSuccess) {
        onMintSuccess(tx.hash, finalTokenId);
      }
    } catch (err) {
      console.error(err);
      alert('Minting failed: ' + (err.message || err));
    } finally {
      setMinting(false);
    }
  };

  return (
    <div style={{ display: 'inline-block' }}>
      <button
        onClick={mintNFT}
        disabled={minting || switching || !ipfsHash}
        style={{ marginLeft: '10px', background: '#f97316' }}
      >
        {switching ? 'Switching network...' : (minting ? 'Minting...' : '🎨 Mint NFT Badge')}
      </button>
      {lastTxHash && (
        <div style={{ fontSize: '12px', marginTop: '5px', color: '#2ecc71' }}>
          ✅ Tx: {lastTxHash.slice(0, 10)}...{lastTxHash.slice(-6)}
          {lastTokenId && <span> | Token ID: {lastTokenId}</span>}
        </div>
      )}
    </div>
  );
}

export default MintNFT;