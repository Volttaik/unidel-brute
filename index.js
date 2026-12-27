const express = require('express');
const cors = require('cors');
const path = require('path');
const CredentialEngine = require('./engine/credentialEngine');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize engine (it owns the database and persisted state)
const engine = new CredentialEngine();
const db = engine.db;

// API Routes
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        engineRunning: engine.isRunning()
    });
});

app.get('/api/stats', (req, res) => {
    const stats = engine.getStats();
    const dbStats = db.getStats();
    res.json({
        ...stats,
        ...dbStats,
        target_per_minute: engine.targetPerMinute,
        max_concurrency: engine.maxConcurrency,
        in_flight: engine.inFlight
    });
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

app.get('/api/failed/recent', (req, res) => {
    const limit = parseInt(req.query.limit) || 50;
    const failures = db.getRecentFailures(limit);
    res.json({ failures });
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
        running: engine.isRunning()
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
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Unidel Brute Force Engine running on port ${PORT}`);
    console.log(`📊 Dashboard available at http://localhost:${PORT}`);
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