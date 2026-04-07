# Setup Guide

## Prerequisites

- Node.js 18+ recommended
- `npm`
- Devices connected to the same local network

Platform-specific clipboard tools:

- Windows: no extra tool required
- Linux: install `xclip`

Example on Ubuntu or Debian:

```bash
sudo apt update
sudo apt install xclip
```

## 1. Install Dependencies

```bash
npm install
```

This installs `winston` for structured logging and `dotenv` for automatic `.env` loading.

## 2. Create a Local Environment File

Copy `.env.example` to `.env`:

```powershell
Copy-Item .env.example .env
```

Example `.env`:

```env
PORT=5000
LOG_LEVEL=info
SERVER_HOST=0.0.0.0
CLIPBOARD_SERVER_HOST=192.168.1.3
CLIPBOARD_POLL_INTERVAL_MS=200
```

Replace `192.168.1.3` with the actual IP address of the server machine for client devices.

## 3. Start the Server

Run this on the machine that will act as the relay server.

```powershell
npm run server
```

## 4. Start a Client

Run this on each device that should sync clipboard text.

```powershell
npm run client
```

## 5. Verify It Works

1. Copy text on one device.
2. Watch the sending client log a send event.
3. Watch other connected clients log a receive event.
4. Paste on another device to confirm the clipboard synced.

## Troubleshooting

### Client cannot connect

- Confirm the server is running.
- Confirm the server IP address is correct.
- Confirm both devices are on the same network.
- Make sure port `5000` is allowed by the system firewall.

### Linux clipboard does not update

- Verify `xclip` is installed.
- Make sure the Linux session has access to a graphical clipboard.

### Clipboard loops or repeated logs

- The client includes loop prevention using `lastSentText`, `lastReceivedText`, and a temporary update lock.
- If needed, increase `CLIPBOARD_POLL_INTERVAL_MS`.

## Security Note

Clipboard contents are transmitted as plain text over TCP without encryption or authentication. Use this project only on networks you trust.
