const express = require('express');
const router = express.Router();
const axios = require('axios');

router.post('/upload-report', async (req, res) => {
    try {
        const report = req.body;

        if (!report.contractScanned || report.riskScore === undefined) {
            return res.status(400).json({ error: 'Invalid report data' });
        }

        const JWT = process.env.PINATA_JWT;
        if (!JWT) {
            return res.status(500).json({ error: 'Pinata JWT not configured in .env' });
        }

        const url = 'https://api.pinata.cloud/pinning/pinJSONToIPFS';
        
        // Correct format: pinataContent contains the actual report, pinataMetadata is separate
        const payload = {
            pinataContent: report,
            pinataMetadata: {
                name: `Security-Report-${report.contractScanned.slice(0, 8)}`,
                keyvalues: {
                    app: "AI-Security-Shield",
                    riskLevel: report.riskLevel,
                    timestamp: report.timestamp
                }
            }
        };

        const response = await axios.post(url, payload, {
            headers: {
                'Authorization': `Bearer ${JWT}`,
                'Content-Type': 'application/json'
            }
        });

        const ipfsHash = response.data.IpfsHash;
        res.json({
            success: true,
            ipfsHash: ipfsHash,
            ipfsUrl: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
            message: 'Report stored on IPFS successfully!'
        });
    } catch (error) {
        console.error('IPFS upload error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Failed to upload to IPFS' });
    }
});

module.exports = router;