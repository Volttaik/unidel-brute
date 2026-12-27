const fs = require('fs');
const path = require('path');

class CredentialDatabase {
    constructor() {
        const dataDir = path.join(__dirname, '..', 'data');
        this.dbFile = path.join(dataDir, 'failed_credentials.json');

        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }

        this.failures = this.load();
        this.failedUsernames = new Set(this.failures.map(f => f.username));
        this.dirty = false;

        // Batch disk writes for high throughput.
        this.flushTimer = setInterval(() => this.flush(), 1000);
        if (this.flushTimer.unref) this.flushTimer.unref();
    }

    load() {
        try {
            if (fs.existsSync(this.dbFile)) {
                const raw = fs.readFileSync(this.dbFile, 'utf8');
                const data = JSON.parse(raw);
                return Array.isArray(data) ? data : [];
            }
        } catch (e) {
            console.error('Error loading failed credentials:', e.message);
        }
        return [];
    }

    flush() {
        if (!this.dirty) return;
        try {
            fs.writeFileSync(this.dbFile, JSON.stringify(this.failures));
            this.dirty = false;
        } catch (e) {
            console.error('Error saving failed credentials:', e.message);
        }
    }

    isFailed(username) {
        return this.failedUsernames.has(username);
    }

    addFailed(username, password, error = null) {
        if (this.failedUsernames.has(username)) return;

        this.failures.push({
            username,
            password,
            attempted_at: new Date().toISOString(),
            error_message: error
        });
        this.failedUsernames.add(username);
        this.dirty = true;
    }

    getStats() {
        const today = new Date().toISOString().slice(0, 10);
        const failedToday = this.failures.filter(
            f => typeof f.attempted_at === 'string' && f.attempted_at.slice(0, 10) === today
        ).length;

        return {
            total_failed: this.failures.length,
            failed_today: failedToday
        };
    }

    getRecentFailures(limit = 50) {
        return [...this.failures]
            .sort((a, b) => String(b.attempted_at).localeCompare(String(a.attempted_at)))
            .slice(0, limit)
            .map(f => ({
                username: f.username,
                attempted_at: f.attempted_at,
                error: f.error_message
            }));
    }

    close() {
        clearInterval(this.flushTimer);
        this.flush();
    }
}

module.exports = CredentialDatabase;