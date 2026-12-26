# 🚀 Deployment Guide

## Deploy to fly.io

### Prerequisites
1. Install fly.io CLI:
   ```bash
   curl -L https://fly.io/install.sh | sh
   ```

2. Login to fly.io:
   ```bash
   flyctl auth login
   ```

### Deploy

```bash
# Navigate to project directory
cd /workspace/unidel-brute

# Deploy to fly.io (uses Dockerfile)
flyctl deploy

# Or deploy with specific app name
flyctl deploy --app unidel-brute
```

### Access Your App

After deployment, fly.io will provide a URL like:
```
https://unidel-brute.fly.dev
```

### View Logs

```bash
# View live logs
fly logs

# View logs for specific app
fly logs --app unidel-brute
```

### Scale Your App

```bash
# Scale to 2 instances
fly scale count 2

# Check current scale
fly status
```

### Environment Variables

```bash
# Set environment variables
fly secrets set PORT=8080
fly secrets set NODE_ENV=production

# View secrets
fly secrets list
```

## Local Development

### Install Dependencies
```bash
npm install
```

### Start Server
```bash
npm start
```

Server runs on: **http://localhost:8080**

### Test the Engine
```bash
# Start the engine
curl -X POST http://localhost:8080/api/engine/start

# Check stats
curl http://localhost:8080/api/stats

# Stop the engine
curl -X POST http://localhost:8080/api/engine/stop
```

## GitHub Repository

Your code is now at: **https://github.com/Volttaik/unidel-brute**

### Clone and Deploy

```bash
# Clone the repository
git clone https://github.com/Volttaik/unidel-brute.git

# Navigate to directory
cd unidel-brute

# Install dependencies
npm install

# Deploy to fly.io
fly deploy
```

## Quick Reference

| Action | Command |
|--------|---------|
| Local Start | `npm start` |
| Deploy to fly.io | `fly deploy` |
| View Logs | `fly logs` |
| Check Status | `fly status` |
| Scale App | `fly scale count 2` |
| Set Secret | `fly secrets set KEY=value` |

## Dashboard Features

- **Real-time Statistics**: Total generated, successful, failed, success rate
- **Live Logs**: View all login attempts with timestamps
- **User Table**: See all successful logins with extracted user info
- **Failure Table**: Track failed attempts
- **Engine Controls**: Start/stop the credential engine
- **Auto-refresh**: Updates every 5 seconds

## Default Configuration

- **Server Port**: 8080
- **Login URL**: https://unidel.waeup.org/login
- **Username Format**: D102 + 4 random digits
- **Password Format**: 6 random digits
