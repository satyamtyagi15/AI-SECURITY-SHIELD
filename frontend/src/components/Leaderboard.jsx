import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { getProvider, switchNetwork, getCurrentChainId } from '../utils/web3';
import { getContractAddress } from '../utils/contracts';

const TARGET_CHAIN_ID = 1337;

const LEADERBOARD_ABI = [
  {
    "inputs": [{ "internalType": "string", "name": "_contractAddress", "type": "string" }, { "internalType": "uint256", "name": "_riskScore", "type": "uint256" }],
    "name": "addScore",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAllScores",
    "outputs": [
      {
        "components": [
          { "internalType": "address", "name": "user", "type": "address" },
          { "internalType": "string", "name": "contractAddress", "type": "string" },
          { "internalType": "uint256", "name": "riskScore", "type": "uint256" },
          { "internalType": "uint256", "name": "timestamp", "type": "uint256" }
        ],
        "internalType": "struct RiskLeaderboard.ScoreEntry[]",
        "name": "",
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

function Leaderboard({ analysisResult, account }) {
  const [scores, setScores] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wrongNetwork, setWrongNetwork] = useState(false);

  // Get addresses dynamically from contracts.json
  const RISK_LEADERBOARD_ADDRESS = getContractAddress('RiskLeaderboard');
  const BOUNTY_TOKEN_ADDRESS = getContractAddress('BountyToken');

  const checkNetworkAndLoad = async () => {
    if (!window.ethereum) {
      setError("MetaMask not installed");
      setLoading(false);
      return;
    }
    const chainId = await getCurrentChainId();
    if (chainId !== TARGET_CHAIN_ID) {
      setWrongNetwork(true);
      setLoading(false);
      return;
    }
    setWrongNetwork(false);
    await loadScores();
  };

  const loadScores = async () => {
    if (!RISK_LEADERBOARD_ADDRESS) {
      setError("Leaderboard contract address not found. Please run deployment scripts first.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const provider = getProvider();
      const contract = new ethers.Contract(RISK_LEADERBOARD_ADDRESS, LEADERBOARD_ABI, provider);
      const allScores = await contract.getAllScores();
      const formatted = allScores.map(entry => ({
        user: entry.user,
        contractAddress: entry.contractAddress,
        riskScore: Number(entry.riskScore),
        timestamp: Number(entry.timestamp) * 1000
      }));
      formatted.sort((a, b) => b.riskScore - a.riskScore);
      setScores(formatted);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkNetworkAndLoad();
  }, []);

  const switchToHardhat = async () => {
    try {
      await switchNetwork(TARGET_CHAIN_ID);
      window.location.reload();
    } catch (err) {
      alert("Please add Hardhat Local manually:\n\nRPC: http://127.0.0.1:8545\nChain ID: 1337");
    }
  };

  const submitScore = async () => {
    if (!RISK_LEADERBOARD_ADDRESS) {
      alert("Leaderboard contract address not found. Deploy contracts first.");
      return;
    }
    if (!account) { alert('Connect wallet first'); return; }
    if (!analysisResult) { alert('Run a security scan first'); return; }
    const chainId = await getCurrentChainId();
    if (chainId !== TARGET_CHAIN_ID) { alert("Switch to Hardhat Local"); return; }
    setSubmitting(true);
    try {
      const provider = getProvider();
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(RISK_LEADERBOARD_ADDRESS, LEADERBOARD_ABI, signer);
      const tx = await contract.addScore(analysisResult.contractScanned, analysisResult.riskScore);
      await tx.wait();
      alert('✅ Score submitted! You earned bounty tokens.');
      await loadScores();
    } catch (err) {
      alert('Submission failed: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="card">Loading leaderboard...</div>;
  if (wrongNetwork) return (
    <div className="card">
      <h2>⚠️ Wrong Network</h2>
      <p>Leaderboard is only on <strong>Hardhat Local (Chain ID 1337)</strong>.</p>
      <button onClick={switchToHardhat} style={{ background: '#f97316' }}>Switch to Hardhat Local</button>
    </div>
  );
  if (error) return (
    <div className="card">
      <h2>❌ Error</h2>
      <pre style={{ whiteSpace: 'pre-wrap' }}>{error}</pre>
      <button onClick={loadScores} style={{ background: '#4CAF50' }}>Retry</button>
    </div>
  );

  return (
    <div className="card">
      <h2>🏆 On‑Chain Risk Leaderboard</h2>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
        {account && analysisResult && (
          <button onClick={submitScore} disabled={submitting} style={{ background: '#f97316' }}>
            {submitting ? 'Submitting...' : '📊 Submit Current Score (Get Tokens)'}
          </button>
        )}
        <button onClick={loadScores} style={{ background: '#4CAF50' }}>🔄 Refresh</button>
      </div>
      {scores.length === 0 && <p>No scores yet. Be the first to submit!</p>}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>Rank</th><th>User</th><th>Contract</th><th>Score</th><th>Timestamp</th></tr>
        </thead>
        <tbody>
          {scores.slice(0, 10).map((entry, idx) => (
            <tr key={idx}>
              <td>{idx + 1}</td>
              <td>{entry.user.slice(0,6)}...{entry.user.slice(-4)}</td>
              <td>{entry.contractAddress.slice(0,8)}...</td>
              <td style={{ color: '#ff3366', fontWeight: 'bold' }}>{entry.riskScore}</td>
              <td>{new Date(entry.timestamp).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Leaderboard;