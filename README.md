# Clipboard Sync

`clipboard-sync` is a lightweight Node.js app that mirrors clipboard text between devices over a local TCP connection.

It has two runtime parts:

- `server.js`: accepts TCP clients and forwards clipboard updates to every other connected client.
- `client.js`: watches the local clipboard, sends new text to the server, and applies updates received from other clients.

## Features

- Simple TCP relay server
- Clipboard polling client for Windows and Linux
- Structured logging with `winston`
- Environment-variable based configuration

## Project Structure

- `server.js`: network relay server
- `client.js`: clipboard watcher and synchronizer
- `logger.js`: shared structured logger used by both processes
- `SETUP.md`: step-by-step installation and usage guide

## How It Works

1. Start the server on one machine in your local network.
2. Start one or more clients and point them at the server IP.
3. Each client checks the local clipboard at a fixed interval.
4. When clipboard text changes, the client sends the new text to the server.
5. The server broadcasts that text to every other connected client.
6. Receiving clients update their clipboard while preventing immediate re-send loops.

## Configuration

Create a local `.env` file from `.env.example`. Both the server and client load this file automatically using `dotenv`.

### Shared

- `PORT`: TCP port used by both server and client. Default: `5000`
- `LOG_LEVEL`: logger level such as `info`, `warn`, or `error`

### Server

- `SERVER_HOST`: bind address for the server. Default: `0.0.0.0`

### Client

- `CLIPBOARD_SERVER_HOST`: IP address or hostname of the server. Default: `127.0.0.1`
- `CLIPBOARD_POLL_INTERVAL_MS`: clipboard polling interval in milliseconds. Default: `200`

## Scripts

- `npm run server`
- `npm run client`
- `npm run start:server`
- `npm run start:client`

## Logging

Both processes use structured console logs with timestamps, levels, and operational metadata such as host, port, payload size, and client count.

## Notes

- This app currently syncs text clipboard content only.
- Windows clipboard access uses PowerShell `Get-Clipboard` and `clip`.
- Linux clipboard access uses `xclip`, so it must be installed first.
- Clipboard data is sent as plain text over TCP, so this is best used only on trusted local networks.

For installation and run instructions, see [SETUP.md](./SETUP.md).
