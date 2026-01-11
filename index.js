const express = require('express');
const fetch = require('node-fetch');
const app = express();
const port = 3000;
const path = require('path');

app.get('/stream', async (req, res) => {
    const { url, cookie, referer, ua } = req.query;
    if (!url) {
        return res.status(400).json({ error: 'Missing required query parameter: url' });
    }
    const headers = {};
    if (cookie) headers['cookie'] = cookie;
    if (referer) headers['referer'] = referer;
    if (ua) headers['user-agent'] = ua;
    try {
        const response = await fetch(url, {
            headers,
            redirect: 'follow',
        });
        if (!response.ok) {
            res.status(response.status).json({ error: `Upstream error: ${response.statusText}` });
            return;
        }
        // Forward headers that are relevant to video streaming
        const videoHeaders = [
            'accept-ranges','cache-control','content-type','content-length','content-range','content-disposition','etag','last-modified','date','expires','pragma'
        ];
        for (const [key, value] of response.headers.entries()) {
            if (videoHeaders.includes(key.toLowerCase())) {
                res.setHeader(key, value);
            }
        }
        res.status(response.status);
        response.body.pipe(res);
    } catch (err) {
        console.error(err);
        res.status(502).json({ error: 'Error fetching remote video' });
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
    console.log(`Proxy server running at http://localhost:${port}`);
});
