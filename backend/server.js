require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');
const { analyzeSecurity } = require('./ai/securityAnalyzer');
const { startMonitoringService } = require('./services/monitorService');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Existing IPFS routes
const ipfsRoutes = require('./routes/ipfs');
app.use('/api/ipfs', ipfsRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({ 
        name: 'AI Security Shield Backend', 
        version: '1.0.0',
        message: 'Server is running! Use POST /api/analyze'
    });
});

// AI analysis endpoint
app.post('/api/analyze', async (req, res) => {
    try {
        const { contractAddress, contractCode } = req.body;
        if (!contractAddress && !contractCode) {
            return res.status(400).json({ error: 'Please provide either a contract address or contract code' });
        }
        const result = await analyzeSecurity(contractAddress, contractCode);
        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Monitoring endpoint: start monitoring a contract
app.post('/api/monitor/start', async (req, res) => {
    let { contractAddress, riskScore } = req.body;
    if (!contractAddress) return res.status(400).json({ error: 'Contract address required' });
    try {
        // ✅ Fix: Normalize to checksummed address
        contractAddress = ethers.getAddress(contractAddress);

        const contractsPath = path.join(__dirname, '../frontend/src/contracts.json');
        let contracts = {};
        if (fs.existsSync(contractsPath)) {
            contracts = JSON.parse(fs.readFileSync(contractsPath, 'utf8'));
        }
        const monitorAddress = contracts.SecurityMonitor;
        if (!monitorAddress) throw new Error('SecurityMonitor contract not deployed. Run scripts/deployMonitor.js first.');

        const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
        const signer = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider);
        const monitorABI = ["function startMonitoring(address _contract, uint256 _riskScore) external"];
        const monitor = new ethers.Contract(monitorAddress, monitorABI, signer);
        const tx = await monitor.startMonitoring(contractAddress, riskScore);
        await tx.wait();
        res.json({ success: true, message: 'Monitoring started' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Monitoring endpoint: get alert for a contract
app.get('/api/monitor/alert/:address', async (req, res) => {
    let contractAddress = req.params.address;
    try {
        // ✅ Fix: Normalize to checksummed address
        contractAddress = ethers.getAddress(contractAddress);

        const contractsPath = path.join(__dirname, '../frontend/src/contracts.json');
        let contracts = {};
        if (fs.existsSync(contractsPath)) {
            contracts = JSON.parse(fs.readFileSync(contractsPath, 'utf8'));
        }
        const monitorAddress = contracts.SecurityMonitor;
        if (!monitorAddress) throw new Error('SecurityMonitor contract not deployed');
        const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
        const monitorABI = ["function getAlert(address) view returns (string)"];
        const monitor = new ethers.Contract(monitorAddress, monitorABI, provider);
        const alert = await monitor.getAlert(contractAddress);
        res.json({ alert: alert || '' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// Start the background monitoring service
startMonitoringService();

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});