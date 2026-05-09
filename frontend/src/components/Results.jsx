import React, { useState } from 'react';
import { exportToPDF } from '../utils/pdfExport';
import IpfsUpload from './IpfsUpload';
import MintNFT from './MintNFT';
import MonitorStatus from './MonitorStatus';
import axios from 'axios';
import { ethers } from 'ethers';

function Results({ analysisResult, loading, account }) {
    const [ipfsHash, setIpfsHash] = useState(null);
    const [mintTxHash, setMintTxHash] = useState(null);
    const [mintTokenId, setMintTokenId] = useState(null);
    const [monitoring, setMonitoring] = useState(false);

    if (loading) {
        return (
            <div className="card" style={{ textAlign: 'center' }}>
                <p>🔄 AI is analyzing the contract... (may take 5-10 seconds)</p>
            </div>
        );
    }

    if (!analysisResult) {
        return null;
    }

    const riskClass = 
        analysisResult.riskLevel === 'High' ? 'risk-high' :
        analysisResult.riskLevel === 'Medium' ? 'risk-medium' : 'risk-low';

    // Check if we have a real contract address (starts with 0x and length 42)
    const isRealAddress = analysisResult.contractScanned && 
                          analysisResult.contractScanned.startsWith('0x') && 
                          analysisResult.contractScanned.length === 42;
    const startMonitoring = async () => {
    if (!isRealAddress) {
        alert('Cannot monitor – this is a code scan without a contract address.');
        return;
    }
    setMonitoring(true);
    try {
        // ✅ Send checksummed address
        const checksummedAddress = ethers.getAddress(analysisResult.contractScanned);
        await axios.post(`${import.meta.env.VITE_API_URL}/monitor/start`, {
            contractAddress: checksummedAddress,
            riskScore: analysisResult.riskScore
        });
        alert('✅ Contract is now being monitored 24/7!');
    } catch (err) {
        console.error(err);
        alert('Failed to start monitoring: ' + (err.response?.data?.error || err.message));
    } finally {
        setMonitoring(false);
    }
};
    return (
        <div className="card" id="report-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <h2>📊 Security Report</h2>
                <div>
                    <button 
                        onClick={() => exportToPDF('report-content', `security-report-${Date.now()}.pdf`)}
                        style={{ marginRight: '10px', background: '#4CAF50' }}
                    >
                        📄 Export PDF
                    </button>
                    <IpfsUpload 
                        analysisResult={analysisResult} 
                        account={account} 
                        onUploadSuccess={setIpfsHash} 
                    />
                    <MintNFT 
                        account={account} 
                        ipfsHash={ipfsHash} 
                        onMintSuccess={(txHash, tokenId) => {
                            setMintTxHash(txHash);
                            setMintTokenId(tokenId);
                        }} 
                    />
                    <button 
                        onClick={startMonitoring} 
                        disabled={monitoring || !isRealAddress}
                        style={{ marginLeft: '10px', background: '#ff9800' }}
                        title={!isRealAddress ? "Monitoring only available for contract addresses (not code scans)" : ""}
                    >
                        {monitoring ? 'Starting...' : '🛡️ Monitor Contract (Auto-Alerts)'}
                    </button>
                </div>
            </div>
            {ipfsHash && (
                <div style={{ marginTop: 10, fontSize: '12px', color: '#888' }}>
                    ✅ IPFS Hash ready for NFT minting
                </div>
            )}
            {mintTxHash && (
                <div style={{ marginTop: 10, fontSize: '12px', background: '#2ecc71', color: 'white', padding: '5px', borderRadius: '5px' }}>
                    🎉 NFT Minted! Transaction: {mintTxHash} {mintTokenId && `| Token ID: ${mintTokenId}`}
                </div>
            )}
            <div style={{ marginTop: 20 }}>
                <p><strong>Contract Scanned:</strong> {analysisResult.contractScanned}</p>
                <p><strong>Risk Score:</strong> <span className={riskClass}>{analysisResult.riskScore}/100</span></p>
                <p><strong>Risk Level:</strong> <span className={riskClass}>{analysisResult.riskLevel}</span></p>
                <p><strong>AI Model:</strong> {analysisResult.aiModel}</p>
                <p><strong>Timestamp:</strong> {new Date(analysisResult.timestamp).toLocaleString()}</p>
            </div>
            <div style={{ marginTop: 20 }}>
                <h3>🔴 Findings</h3>
                {analysisResult.findings.map((finding, idx) => (
                    <div key={idx} className="result-item">⚠️ {finding}</div>
                ))}
            </div>
            <div style={{ marginTop: 20 }}>
                <h3>💡 Recommendations</h3>
                {analysisResult.recommendations.map((rec, idx) => (
                    <div key={idx} className="result-item">✅ {rec}</div>
                ))}
            </div>
            {isRealAddress && (
                <MonitorStatus contractAddress={analysisResult.contractScanned} />
            )}
        </div>
    );
}

export default Results;