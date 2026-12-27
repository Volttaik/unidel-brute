// Generate username and password pools for the Unidel engine.
// Writes data/user_pool.txt and data/password_pool.txt (plain text, no SQLite).
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '..', 'data');
fs.mkdirSync(DATA, { recursive: true });

// Usernames: D1023983 style first (D1021000..D1029999), then D1020000..D1020999.
const usernames = [];
for (let i = 1000; i <= 9999; i++) usernames.push('D102' + i);
for (let i = 0; i < 1000; i++) usernames.push('D102' + String(i).padStart(4, '0'));
fs.writeFileSync(path.join(DATA, 'user_pool.txt'), usernames.join('\n') + '\n');

// Passwords: all 1,000,000 six-digit values (000000..999999). About 7 MB as text.
const pwPath = path.join(DATA, 'password_pool.txt');
const stream = fs.createWriteStream(pwPath);
let i = 0;
function writeChunk() {
    if (i >= 1000000) {
        stream.end(() => console.log(`wrote ${usernames.length} usernames and 1000000 passwords to ${DATA}`));
        return;
    }
    const lines = [];
    for (let n = 0; n < 10000 && i < 1000000; n++, i++) lines.push(String(i).padStart(6, '0'));
    stream.write(lines.join('\n') + '\n');
    setImmediate(writeChunk);
}
writeChunk();
