// Load the pre-generated username and password pools from data/*.txt.
// Falls back to in-memory generation when a pool file is missing.
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const USER_POOL_FILE = path.join(DATA_DIR, 'user_pool.txt');
const PASSWORD_POOL_FILE = path.join(DATA_DIR, 'password_pool.txt');

function readLines(file) {
    try {
        if (fs.existsSync(file)) {
            return fs.readFileSync(file, 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
        }
    } catch (e) {
        console.error('Error reading pool file:', file, e.message);
    }
    return null;
}

function loadUserPool() {
    const lines = readLines(USER_POOL_FILE);
    if (lines && lines.length > 0) return lines;
    const pool = [];
    for (let i = 1000; i <= 9999; i++) pool.push('D102' + i);
    for (let i = 0; i < 1000; i++) pool.push('D102' + String(i).padStart(4, '0'));
    return pool;
}

function loadPasswordPool() {
    const lines = readLines(PASSWORD_POOL_FILE);
    if (lines && lines.length > 0) return lines;
    const pool = new Array(1000000);
    for (let i = 0; i < 1000000; i++) pool[i] = String(i).padStart(6, '0');
    return pool;
}

module.exports = { loadUserPool, loadPasswordPool, USER_POOL_FILE, PASSWORD_POOL_FILE };
