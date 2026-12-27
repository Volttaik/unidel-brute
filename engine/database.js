const fs = require('fs');
const path = require('path');

class CredentialDatabase {
    constructor() {
        const dataDir = path.join(__dirname, '..', 'data');
        this.dbFile = path.join(dataDir, 'failed_credentials.json');
        this.activeFile = path.join(dataDir, 'active_usernames.json');

        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }

        this.failures = this.load();
        this.failedUsernames = new Set(this.failures.map(f => f.username));
        this.activeUsers = this.loadActive();
        this.activeSet = new Set(this.activeUsers);
        this.dirty = false;
        this.activeDirty = false;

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

    loadActive() {
        try {
            if (fs.existsSync(this.activeFile)) {
                const data = JSON.parse(fs.readFileSync(this.activeFile, 'utf8'));
                return Array.isArray(data) ? data : [];
            }
        } catch (e) {
            console.error('Error loading active usernames:', e.message);
        }
        return [];
    }

    flush() {
        if (this.dirty) {
            try {
                fs.writeFileSync(this.dbFile, JSON.stringify(this.failures));
                this.dirty = false;
            } catch (e) {
                console.error('Error saving failed credentials:', e.message);
            }
        }
        if (this.activeDirty) {
            try {
                fs.writeFileSync(this.activeFile, JSON.stringify(this.activeUsers));
                this.activeDirty = false;
            } catch (e) {
                console.error('Error saving active usernames:', e.message);
            }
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

        // A username that was active is now failed, so remove it from the active list.
        if (this.activeSet.delete(username)) {
            this.activeUsers = this.activeUsers.filter(u => u !== username);
            this.activeDirty = true;
        }
    }

    addActive(username) {
        if (this.activeSet.has(username) || this.failedUsernames.has(username)) return;
        this.activeSet.add(username);
        this.activeUsers.push(username);
        this.activeDirty = true;
    }

    getActiveUsernames() {
        return [...this.activeUsers];
    }

    getStats() {
        const today = new Date().toISOString().slice(0, 10);
        const failedToday = this.failures.filter(
            f => typeof f.attempted_at === 'string' && f.attempted_at.slice(0, 10) === today
        ).length;

        return {
            total_failed: this.failures.length,
            failed_today: failedToday,
            active_usernames: this.activeUsers.length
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

    clearFailed() {
        this.failures = [];
        this.failedUsernames.clear();
        this.dirty = true;
    }

    close() {
        clearInterval(this.flushTimer);
        this.flush();
    }
}

module.exports = CredentialDatabase;