const express = require('express');
const { startTcpServer, getLogs, getErrorLogs } = require('./tcp_server');
const { analyzeErrors } = require('./ai_analyzer');

const HTTP_PORT = process.env.HTTP_PORT || 3000;

// HTTP Server for Health Checks & Manual Triggers
const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
    res.json({ status: 'ok', logsBuffered: getLogs().length });
});

app.get('/errors', (req, res) => {
    res.json({ errors: getErrorLogs() });
});

app.post('/trigger-analysis', async (req, res) => {
    try {
        const result = await analyzeErrors();
        res.json({ success: true, result });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start servers
app.listen(HTTP_PORT, () => {
    console.log(\`[HTTP] Health check server running on port \${HTTP_PORT}\`);
});

startTcpServer();

// Cron: Run AI Analysis every 10 minutes
setInterval(async () => {
    console.log('[CRON] Running scheduled AI anomaly detection...');
    try {
        await analyzeErrors();
    } catch (e) {
        console.error('[CRON] AI Analysis failed:', e.message);
    }
}, 10 * 60 * 1000);
