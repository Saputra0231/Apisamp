const express = require('express');
const SampQuery = require('samp-query');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000; // ganti ke 3000
const IPINFO_TOKEN = 'a40d929eaa0462'; // ganti pake token sendiri

app.get('/query/:host/:port', async (req, res) => {
    const { host, port } = req.params;
    
    // Tambahin validasi biar ga dipake iseng
    if (!host || !port) {
        return res.status(400).json({ error: 'Host dan port wajib diisi' });
    }

    const options = {
        host: host,
        port: parseInt(port),
        timeout: 5000 // kasih timeout lebih longgar
    };

    const start = Date.now();

    SampQuery(options, async (error, response) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }

        const ping = Date.now() - start;

        let ipInfo = {};
        try {
            const ipRes = await fetch(`https://ipinfo.io/${host}?token=${IPINFO_TOKEN}`);
            if (ipRes.ok) {
                ipInfo = await ipRes.json();
            }
        } catch (err) {
            console.error("IP Info Error:", err.message);
        }

        res.json({
            ip: host,
            port: parseInt(port),
            ping,
            hostname: response.hostname || '',
            gamemode: response.gamemode || '',
            mapname: response.mapname || '',
            online: response.online || 0,
            maxplayers: response.maxplayers || 0,
            ipinfo: ipInfo
        });
    });
});

app.get('/', (req, res) => {
    res.send('SAMP Query API is running!');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
