import React, { useState } from 'react';
import WalletConnector from './components/WalletConnector';
import ScanForm from './components/ScanForm';
import Results from './components/Results';
import Leaderboard from './components/Leaderboard';
import Marketplace from './components/Marketplace';
import Intro from './components/Intro';

function App() {
  const [account, setAccount] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [activeTab, setActiveTab] = useState('shield');

  const handleIntroComplete = () => setShowIntro(false);

  if (showIntro) return <Intro onComplete={handleIntroComplete} />;

  return (
    <div className="container">
      <div className="wallet-info">
        <WalletConnector account={account} setAccount={setAccount} />
      </div>
      <div className="header">
        <h1>🛡️ AI Security Shield</h1>
        <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginTop: 20 }}>
          <button
            onClick={() => setActiveTab('shield')}
            style={{ background: activeTab === 'shield' ? '#f97316' : '#334155' }}
          >
            🔍 Security Scanner
          </button>
          <button
            onClick={() => setActiveTab('marketplace')}
            style={{ background: activeTab === 'marketplace' ? '#f97316' : '#334155' }}
          >
            🏪 Audit Marketplace
          </button>
        </div>
      </div>
      {activeTab === 'shield' ? (
        <>
          <ScanForm setAnalysisResult={setAnalysisResult} setLoading={setLoading} loading={loading} />
          <Results analysisResult={analysisResult} loading={loading} account={account} />
          <Leaderboard analysisResult={analysisResult} account={account} />
        </>
      ) : (
        <Marketplace account={account} />
      )}
    </div>
  );
}

export default App;