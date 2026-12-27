const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { WebSocketServer } = require('ws');
const CredentialEngine = require('./engine/credentialEngine');

const app = express();
const PORT = process.env.PORT || 8080;
const server = http.createServer(app);

// WebSocket server for live logs and stats.
const wss = new WebSocketServer({ server, path: '/ws' });

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize engine (it owns the database and persisted state)
const engine = new CredentialEngine();
const db = engine.db;

// Broadcast live logs to every connected client.
engine.on('log', (entry) => {
    const payload = JSON.stringify({ type: 'log', entry });
    wss.clients.forEach((client) => {
        if (client.readyState === 1) {
            client.send(payload);
        }
    });
});

// Broadcast stats snapshot every second.
engine.on('stats', (stats) => {
    const payload = JSON.stringify({ type: 'stats', stats });
    wss.clients.forEach((client) => {
        if (client.readyState === 1) {
            client.send(payload);
        }
    });
});

wss.on('connection', (ws) => {
    // Send a snapshot on connect.
    ws.send(JSON.stringify({ type: 'stats', stats: engine.getFullStats() }));
    ws.on('error', () => {});
});

// API Routes
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        engineRunning: engine.isRunning()
    });
});

app.get('/api/stats', (req, res) => {
    res.json(engine.getFullStats());
});

app.get('/api/users', (req, res) => {
    const users = engine.getUsers();
    res.json({ users: users.slice(-100).reverse() });
});

app.get('/api/users/latest/:count', (req, res) => {
    const count = parseInt(req.params.count) || 10;
    const users = engine.getUsers().slice(-count);
    res.json({ users });
});

app.get('/api/active', (req, res) => {
    const usernames = db.getActiveUsernames();
    res.json({ count: usernames.length, usernames: usernames.slice(-200) });
});

app.get('/api/failed/recent', (req, res) => {
    const limit = parseInt(req.query.limit) || 50;
    const failures = db.getRecentFailures(limit);
    res.json({ failures });
});

app.post('/api/failed/clear', (req, res) => {
    db.clearFailed();
    db.flush();
    res.json({ status: 'cleared' });
});

app.get('/api/logs', (req, res) => {
    const logs = engine.getLogs().slice(-200).reverse();
    res.json({ logs });
});

app.post('/api/engine/start', (req, res) => {
    if (engine.isRunning()) {
        return res.json({ status: 'already_running' });
    }
    engine.start();
    res.json({ status: 'started' });
});

app.post('/api/engine/stop', (req, res) => {
    engine.stop();
    res.json({ status: 'stopped' });
});

app.get('/api/engine/status', (req, res) => {
    res.json({
        running: engine.isRunning(),
        mode: engine.mode
    });
});

app.get('/api/download/users', (req, res) => {
    const users = engine.getUsers();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="users.json"');
    res.json(users);
});

// Serve frontend for all other routes
app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
        next();
    } else {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    }
});

// Start server
server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Unidel Brute Force Engine running on port ${PORT}`);
    console.log(`📊 Dashboard available at http://localhost:${PORT}`);
    console.log(`🔌 Live WebSocket endpoint: ws://localhost:${PORT}/ws`);
});

// Persist state and flush data on shutdown
const shutdown = (signal) => {
    console.log(`\n${signal} received. Saving state before exit...`);
    try {
        engine.cleanup();
        db.close();
    } catch (e) {
        console.error('Shutdown error:', e.message);
    }
    process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

module.exports = app;