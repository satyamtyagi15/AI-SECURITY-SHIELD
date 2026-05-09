import { ethers } from 'ethers';

// This file is now passkey‑aware but still works exactly as before for MetaMask.
// Passkey signer is stored in window.passkeySigner (set by PasskeyConnector).

export const getProvider = () => {
  // If a passkey signer is active, use its provider
  if (window.passkeySigner && window.passkeySigner.provider) {
    return window.passkeySigner.provider;
  }
  // Otherwise fall back to MetaMask
  if (window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  }
  return null;
};

export const getSigner = async () => {
  // 1️⃣ Passkey takes priority when connected
  if (window.passkeySigner) {
    return window.passkeySigner;
  }
  // 2️⃣ Otherwise use MetaMask
  const provider = getProvider();
  if (provider) {
    return await provider.getSigner();
  }
  return null;
};

// Switch network – only works with MetaMask (passkey wallets are still on Hardhat)
export const switchNetwork = async (chainId) => {
  if (!window.ethereum) throw new Error('MetaMask not installed');
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${chainId.toString(16)}` }],
    });
  } catch (switchError) {
    if (switchError.code === 4902) {
      let chainParams;
      if (chainId === 1) {
        chainParams = {
          chainId: '0x1',
          chainName: 'Ethereum Mainnet',
          nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
          rpcUrls: ['https://mainnet.infura.io/v3/'],
          blockExplorerUrls: ['https://etherscan.io'],
        };
      } else if (chainId === 56) {
        chainParams = {
          chainId: '0x38',
          chainName: 'BNB Smart Chain',
          nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
          rpcUrls: ['https://bsc-dataseed.binance.org/'],
          blockExplorerUrls: ['https://bscscan.com'],
        };
      } else if (chainId === 137) {
        chainParams = {
          chainId: '0x89',
          chainName: 'Polygon Mainnet',
          nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
          rpcUrls: ['https://polygon-rpc.com/'],
          blockExplorerUrls: ['https://polygonscan.com'],
        };
      } else if (chainId === 1337) {
        chainParams = {
          chainId: '0x539',
          chainName: 'Hardhat Local',
          nativeCurrency: { name: 'Hardhat Ether', symbol: 'ETH', decimals: 18 },
          rpcUrls: ['http://127.0.0.1:8545'],
          blockExplorerUrls: [],
        };
      } else {
        throw new Error('Unsupported chain');
      }
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [chainParams],
      });
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }],
      });
    } else {
      throw switchError;
    }
  }
};

// Get current chain ID – works with both MetaMask and passkey
export const getCurrentChainId = async () => {
  const provider = getProvider();
  if (!provider) return null;
  const network = await provider.getNetwork();
  return Number(network.chainId);
};