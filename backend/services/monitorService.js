const { ethers } = require('ethers');
const cron = require('node-cron');
const fs = require('fs');
const path = require('path');

let monitorContractAddress = '';
let isNodeAvailable = true;

const monitorContractABI = [
    "function monitoredContracts(address) view returns (address contractAddress, uint256 riskScore, uint256 lastCheck, bool isActive, string alertMessage)",
    "function triggerAlert(address _contract, string calldata _message) external",
    "function allMonitored(uint256) view returns (address)",
    "function getMonitoredCount() view returns (uint256)"
];

function loadContractAddresses() {
    const contractsPath = path.join(__dirname, '../../frontend/src/contracts.json');
    if (fs.existsSync(contractsPath)) {
        const contracts = JSON.parse(fs.readFileSync(contractsPath, 'utf8'));
        monitorContractAddress = contracts.SecurityMonitor;
        if (!monitorContractAddress) {
            console.warn('⚠️ SecurityMonitor address not found in contracts.json. Deploy it first.');
        } else {
            console.log('✅ SecurityMonitor loaded at', monitorContractAddress);
        }
    } else {
        console.warn('⚠️ contracts.json not found. Monitoring disabled.');
    }
}

// Simulated security check – replace with real on‑chain checks
async function checkContract(contractAddress, riskScore) {
    if (riskScore > 70 && Math.random() < 0.3) {
        return "🚨 Suspicious activity detected! Large withdrawal or ownership change may have occurred.";
    }
    return null;
}

async function runMonitorCycle() {
    if (!monitorContractAddress) return;
    if (!isNodeAvailable) return; // skip if previous attempt failed

    try {
        const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
        // Test connection by getting block number
        await provider.getBlockNumber();
        isNodeAvailable = true;

        const monitor = new ethers.Contract(monitorContractAddress, monitorContractABI, provider);
        const count = await monitor.getMonitoredCount();
        if (count == 0) return;

        const signer = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider);
        const monitorWithSigner = monitor.connect(signer);

        for (let i = 0; i < count; i++) {
            const monitoredAddr = await monitor.allMonitored(i);
            const info = await monitor.monitoredContracts(monitoredAddr);
            if (!info.isActive) continue;
            const alertMsg = await checkContract(monitoredAddr, Number(info.riskScore));
            if (alertMsg) {
                const tx = await monitorWithSigner.triggerAlert(monitoredAddr, alertMsg);
                await tx.wait();
                console.log(`🔔 Alert triggered for ${monitoredAddr}: ${alertMsg}`);
            }
        }
    } catch (err) {
        if (err.code === 'ECONNREFUSED' || err.message.includes('connect ECONNREFUSED')) {
            if (isNodeAvailable) console.warn('⚠️ Hardhat node not running. Monitoring paused.');
            isNodeAvailable = false;
        } else {
            console.error('Monitor cycle error:', err.message);
        }
    }
}

function startMonitoringService() {
    loadContractAddresses();
    cron.schedule('*/30 * * * * *', () => runMonitorCycle());
    console.log('🛡️ Security monitoring service started (checks every 30s)');
}

module.exports = { startMonitoringService };