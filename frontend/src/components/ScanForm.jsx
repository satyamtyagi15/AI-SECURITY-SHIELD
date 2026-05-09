import React, { useState } from 'react';
import axios from 'axios';
import { switchNetwork } from '../utils/web3';

function ScanForm({ setAnalysisResult, setLoading, loading }) {
  const [contractAddress, setContractAddress] = useState('');
  const [contractCode, setContractCode] = useState('');
  const [mode, setMode] = useState('address');
  const [selectedChain, setSelectedChain] = useState('ethereum');

  const chains = [
    { id: 'ethereum', name: 'Ethereum', chainId: 1 },
    { id: 'bnb', name: 'BNB Chain', chainId: 56 },
    { id: 'polygon', name: 'Polygon', chainId: 137 },
  ];

  const handleChainChange = async (e) => {
    const newChain = e.target.value;
    const chain = chains.find(c => c.id === newChain);
    if (chain && window.ethereum) {
      try {
        await switchNetwork(chain.chainId);
        setSelectedChain(newChain);
      } catch (err) {
        console.error('Network switch failed:', err);
        alert('Please switch the network manually in MetaMask.');
      }
    } else {
      setSelectedChain(newChain);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = mode === 'address'
        ? { contractAddress, chain: selectedChain }
        : { contractCode, chain: selectedChain };
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/analyze`, payload);
      setAnalysisResult(response.data.data);
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('Error analyzing contract. Check backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>🔍 Smart Contract Security Scan</h2>

      <div style={{ marginBottom: 20 }}>
        <label style={{ marginRight: 20 }}>
          <input
            type="radio"
            value="address"
            checked={mode === 'address'}
            onChange={() => setMode('address')}
          /> Scan by Address
        </label>
        <label>
          <input
            type="radio"
            value="code"
            checked={mode === 'code'}
            onChange={() => setMode('code')}
          /> Scan by Code
        </label>
      </div>

      <div style={{ marginBottom: 20 }}>
        <label style={{ marginRight: 10 }}>Select Network:</label>
        <select value={selectedChain} onChange={handleChainChange}>
          {chains.map(chain => (
            <option key={chain.id} value={chain.id}>{chain.name}</option>
          ))}
        </select>
      </div>

      <form onSubmit={handleSubmit}>
        {mode === 'address' ? (
          <div className="input-group">
            <label>Contract Address</label>
            <input
              type="text"
              placeholder="0x..."
              value={contractAddress}
              onChange={(e) => setContractAddress(e.target.value)}
              required
            />
          </div>
        ) : (
          <div className="input-group">
            <label>Solidity Code</label>
            <textarea
              rows="6"
              placeholder="pragma solidity ^0.8.0; ..."
              value={contractCode}
              onChange={(e) => setContractCode(e.target.value)}
              required
            />
          </div>
        )}
        <button type="submit" disabled={loading}>
          {loading ? 'Analyzing...' : 'Run Security Scan'}
        </button>
      </form>
    </div>
  );
}

export default ScanForm;