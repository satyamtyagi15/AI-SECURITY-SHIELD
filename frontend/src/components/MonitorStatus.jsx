import React, { useState, useEffect } from 'react';
import axios from 'axios';

function MonitorStatus({ contractAddress }) {
    const [alert, setAlert] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchAlert = async () => {
        if (!contractAddress) return;
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/monitor/alert/${contractAddress}`);
            setAlert(res.data.alert || '');
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlert();
        const interval = setInterval(fetchAlert, 10000);
        return () => clearInterval(interval);
    }, [contractAddress]);

    if (loading) return <div style={{ marginTop: 10 }}>🔍 Checking monitoring status...</div>;
    if (!alert) return null;

    return (
        <div style={{ marginTop: 15, padding: 12, background: '#ff4444', color: 'white', borderRadius: 8 }}>
            🚨 <strong>Security Alert!</strong> {alert}
        </div>
    );
}

export default MonitorStatus;