const Database = require('better-sqlite3');
const path = require('path');

class CredentialDatabase {
    constructor() {
        const dbPath = path.join(__dirname, '..', 'data', 'failed_credentials.db');
        const dbDir = path.dirname(dbPath);
        
        // Ensure data directory exists
        const fs = require('fs');
        if (!fs.existsSync(dbDir)) {
            fs.mkdirSync(dbDir, { recursive: true });
        }
        
        this.db = new Database(dbPath);
        this.init();
    }

    init() {
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS failed_credentials (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                attempted_at TEXT NOT NULL,
                error_message TEXT
            )
        `);
        
        this.db.exec(`
            CREATE INDEX IF NOT EXISTS idx_username ON failed_credentials(username)
        `);
    }

    isFailed(username) {
        const stmt = this.db.prepare('SELECT 1 FROM failed_credentials WHERE username = ?');
        return stmt.get(username) !== undefined;
    }

    addFailed(username, password, error = null) {
        try {
            const stmt = this.db.prepare(
                'INSERT INTO failed_credentials (username, password, attempted_at, error_message) VALUES (?, ?, ?, ?)'
            );
            stmt.run(username, password, new Date().toISOString(), error);
        } catch (e) {
            // Username already exists
        }
    }

    getStats() {
        const total = this.db.prepare('SELECT COUNT(*) as count FROM failed_credentials').get();
        const today = this.db.prepare(
            'SELECT COUNT(*) as count FROM failed_credentials WHERE DATE(attempted_at) = DATE(\'now\')'
        ).get();
        
        return {
            total_failed: total.count,
            failed_today: today.count
        };
    }

    getRecentFailures(limit = 50) {
        const stmt = this.db.prepare(
            'SELECT username, attempted_at, error_message FROM failed_credentials ORDER BY attempted_at DESC LIMIT ?'
        );
        const rows = stmt.all(limit);
        return rows.map(row => ({
            username: row.username,
            attempted_at: row.attempted_at,
            error: row.error_message
        }));
    }

    close() {
        this.db.close();
    }
}

module.exports = CredentialDatabase;
