import React, { useState } from 'react';
import axios from 'axios';

function IpfsUpload({ analysisResult, account, onUploadSuccess }) {
    const [uploading, setUploading] = useState(false);
    const [ipfsHash, setIpfsHash] = useState(null);

    const handleUpload = async () => {
        if (!account) {
            alert('Please connect your wallet first.');
            return;
        }
        if (!analysisResult) {
            alert('No analysis result to upload.');
            return;
        }

        setUploading(true);
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}/ipfs/upload-report`,
                analysisResult
            );
            setIpfsHash(response.data.ipfsHash);
            if (onUploadSuccess) onUploadSuccess(response.data.ipfsHash);
            alert(`✅ Report uploaded to IPFS!\nHash: ${response.data.ipfsHash}`);
        } catch (error) {
            console.error('IPFS upload failed:', error);
            alert('Failed to upload to IPFS. Check backend.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div>
            <button
                onClick={handleUpload}
                disabled={uploading || !analysisResult}
                style={{ background: '#8b5cf6', marginLeft: '10px' }}
            >
                {uploading ? 'Uploading...' : '☁️ Upload to IPFS'}
            </button>
            {ipfsHash && (
                <div style={{ marginTop: '10px', fontSize: '12px', wordBreak: 'break-all' }}>
                    📦 IPFS Hash: {ipfsHash}
                    <br />
                    🔗 <a href={`https://gateway.pinata.cloud/ipfs/${ipfsHash}`} target="_blank" rel="noopener noreferrer">
                        View on IPFS Gateway
                    </a>
                </div>
            )}
        </div>
    );
}

export default IpfsUpload;