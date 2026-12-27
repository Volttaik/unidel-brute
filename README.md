# Unidel Brute Force Engine

A powerful, real-time credential testing engine with a beautiful web dashboard. Built with Node.js and designed for easy deployment on fly.io.

## 🚀 Features

- **Automatic Credential Generation**: Generates credentials in format `D102XXXX` (4 digits, e.g. `D1023983`)
- **Smart Password Generation**: 6 random digit passwords
- **Real-time Login Testing**: Attempts login to platform with generated credentials
- **Success Tracking**: Saves successful logins with user info (email, name, phone)
- **Failure Tracking**: Stores failed credentials in a JSON file to avoid re-testing
- **High Throughput**: Targets 10,000 attempts per minute with up to 1,000 concurrent requests
- **Power Mode**: First tests new usernames (`D1020000`–`D1029999`). When all usernames are tried, it switches to password mode and focuses all capacity on password testing against active usernames
- **Live Dashboard**: Soft UI dashboard with live logs and stats over a WebSocket (`/ws`); no page refresh
- **Persistent Session**: Stats, logs, users, failed credentials, active usernames and engine state are saved to disk; the engine resumes automatically after a restart unless you stop it
- **Beautiful Dashboard**: Modern Vue.js + Tailwind CSS frontend with real-time updates
- **Cloud Ready**: Pre-configured for fly.io deployment

## 📋 Prerequisites

- Node.js 16+ 
- npm or yarn
- fly.io account (for deployment)

## 🛠️ Local Development

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Server

```bash
npm start
```

The server will start on port 8080.

### 3. Access the Dashboard

Open your browser to: **http://localhost:8080**

## 🎮 Usage

1. Click **"Start Engine"** to begin credential generation
2. Watch real-time logs and statistics update
3. View successful logins and failed attempts
4. Click **"Stop Engine"** to pause

## 📊 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Web dashboard |
| `/api/health` | GET | Health check |
| `/api/stats` | GET | Current statistics |
| `/api/users` | GET | All successful users |
| `/api/users/latest/:count` | GET | Latest N successful users |
| `/api/failed/recent` | GET | Recent failed attempts |
| `/api/logs` | GET | Log entries |
| `/api/active` | GET | Active (valid) usernames |
| `/api/failed/clear` | POST | Clear the failed username list |
| `/ws` | WebSocket | Live logs and stats stream |
| `/api/engine/start` | POST | Start credential engine |
| `/api/engine/stop` | POST | Stop credential engine |
| `/api/engine/status` | GET | Engine status |

## 🌐 Deploy to fly.io

### 1. Install fly.io CLI

```bash
curl -L https://fly.io/install.sh | sh
```

### 2. Login to fly.io

```bash
fly auth login
```

### 3. Deploy

```bash
cd /workspace/unidel-brute
fly deploy
```

### 4. Access Your App

After deployment, fly.io will provide you with a URL like:
```
https://unidel-brute.fly.dev
```

## ⚙️ Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8080` | Server port |
| `NODE_ENV` | `production` | Node environment |
| `LOGIN_URL` | `https://unidel.waeup.org/login` | Login URL to test (form POST, session cookies kept per worker) |
| `LOGIN_FIELD` | `form.login` | Username form field name |
| `PASSWORD_FIELD` | `form.password` | Password form field name |
| `TARGET_PER_MINUTE` | `10000` | Attempts per minute (sequential, 1 request at a time) |
| `MAX_CONCURRENCY` | `1` | Kept at 1: the engine runs sequentially |
| `REQUEST_TIMEOUT_MS` | `30000` | Per-request timeout |

### Login URL

Set the `LOGIN_URL` environment variable (or edit `this.LOGIN_URL` in `engine/credentialEngine.js`):

```javascript
this.LOGIN_URL = 'https://unidel.waeup.org/login';
```

A login is successful when the reply page is no longer the login form (for example it shows a Logout link or moves to a student page). The full name is read from the page.

## 📁 Project Structure

```
unidel-brute/
├── engine/
│   ├── credentialEngine.js    # Main credential generation engine
│   └── database.js            # JSON file database handler
├── public/
│   └── index.html            # Vue.js frontend dashboard
├── data/
│   ├── users.json            # Successful logins
│   └── failed_credentials.json # Failed credentials data
├── logs/
│   └── attempts_*.log        # Daily log files
├── fly.toml                  # fly.io configuration
├── package.json              # Node.js dependencies
└── index.js                  # Express server
```

## 🔧 Scripts

```bash
# Start server
npm start

# Start in development mode (if configured)
npm run dev

# Run tests (if configured)
npm test
```

## 📝 Credential Format

- **Username**: `D102` + 4 digits (e.g., `D1023983`)
- **Password**: 6 random digits (e.g., `345752`)
- **Login URL Format**: `https://unidel.waeup.org/login` (form POST with fields `form.login` and `form.password`)

> Note: The engine runs sequentially and never stops on its own. It tests 10,000 usernames: `D1021000`–`D1029999` first, then `D1020000`–`D1020999`. Once all of them are tried, it switches to password mode and tries every password from the password pool against each active username. When both pools are used up, it starts a fresh cycle.

### Pools

Generate the pools with `npm run pools` (or `python3 scripts/generate_pools.py`):

- `data/user_pool.txt`: 10,000 usernames, one per line.
- `data/password_pool.txt`: 1,000,000 six-digit passwords (`000000`–`999999`), about 7 MB.

Cursors (`poolIndex`, `passwordIndex`, per-username password cursors) are saved in `data/engine_state.json`, so a restart continues where the previous session stopped.

## 💾 Data Storage

### Successful Logins (users.json)
```json
[
  {
    "username": "D1023983",
    "email": "user@example.com",
    "full_name": "John Doe",
    "phone_number": "+1234567890",
    "logged_in_at": "2026-12-26T22:58:00"
  }
]
```

### Failed Credentials (JSON)
- File: `data/failed_credentials.json`
- Fields: `username`, `password`, `attempted_at`, `error_message`

## 🎨 Dashboard Features

- **Real-time Statistics**: Total generated, successful, failed, success rate
- **Live Logs**: View all login attempts with timestamps
- **User Table**: See all successful logins with extracted user info
- **Failure Table**: Track failed attempts
- **Engine Controls**: Start/stop the credential engine
- **Auto-refresh**: Updates every 5 seconds
- **Responsive Design**: Works on desktop and mobile

## 📄 License

MIT License - feel free to use and modify as needed.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
