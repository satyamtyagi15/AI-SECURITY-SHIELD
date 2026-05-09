import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

function WalletConnector({ account, setAccount }) {
  const [networkName, setNetworkName] = useState('');

  const getNetworkName = async () => {
    if (window.ethereum && account) {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);
      if (chainId === 1) setNetworkName('Ethereum');
      else if (chainId === 56) setNetworkName('BNB Chain');
      else if (chainId === 137) setNetworkName('Polygon');
      else if (chainId === 1337) setNetworkName('Hardhat Local');
      else setNetworkName(`Chain ${chainId}`);
    } else {
      setNetworkName('');
    }
  };

  useEffect(() => {
    getNetworkName();
    if (window.ethereum) {
      window.ethereum.on('chainChanged', () => window.location.reload());
      window.ethereum.on('accountsChanged', () => window.location.reload());
    }
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('chainChanged', () => {});
        window.ethereum.removeListener('accountsChanged', () => {});
      }
    };
  }, [account]);

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send('eth_requestAccounts', []);
        setAccount(accounts[0]);
      } catch (error) {
        console.error('Connection failed:', error);
      }
    } else {
      alert('Please install MetaMask!');
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      {networkName && <span style={{ fontSize: '14px', color: '#94a3b8' }}>{networkName}</span>}
      {account ? (
        <button onClick={disconnectWallet}>
          {account.slice(0, 6)}...{account.slice(-4)}
        </button>
      ) : (
        <button onClick={connectWallet}>Connect MetaMask</button>
      )}
    </div>
  );
}

export default WalletConnector;