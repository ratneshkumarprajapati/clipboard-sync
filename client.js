
const net = require("net");
const { spawnSync } = require("child_process");
const logger = require("./logger");
require("dotenv").config();

const HOST = process.env.CLIPBOARD_SERVER_HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 5000);
const POLL_INTERVAL_MS = Number(process.env.CLIPBOARD_POLL_INTERVAL_MS || 200);

let lastSentText = "";
let lastReceivedText = "";
let isUpdatingClipboard = false;

const getClipboard = () => {
    try {
        if (process.platform === "win32") {
            return spawnSync("powershell", ["-command", "Get-Clipboard"])
                .stdout.toString()
                .trim();
        }

        if (process.platform === "linux") {
            return spawnSync("xclip", ["-selection", "clipboard", "-o"], {
                env: process.env
            }).stdout.toString().trim();
        }

        logger.warn("Clipboard read is not configured for this platform", {
            platform: process.platform
        });
        return "";
    } catch (error) {
        logger.error("Clipboard read error", {
            error: error.message
        });
        return "";
    }
};

const setClipboard = (text) => {
    try {
        if (process.platform === "win32") {
            spawnSync("clip", [], {
                input: text
            });
            return;
        }

        if (process.platform === "linux") {
            spawnSync("xclip", ["-selection", "clipboard"], {
                input: text,
                env: process.env
            });
            return;
        }

        logger.warn("Clipboard write is not configured for this platform", {
            platform: process.platform
        });
    } catch (error) {
        logger.error("Clipboard write error", {
            error: error.message
        });
    }
};

const client = net.createConnection(PORT, HOST, () => {
    logger.info("Connected to clipboard server", {
        host: HOST,
        port: PORT
    });
});

client.on("error", (error) => {
    logger.error("Connection error", {
        error: error.message
    });
});

client.on("close", () => {
    logger.warn("Disconnected from clipboard server");
});

setInterval(() => {
    if (isUpdatingClipboard) {
        return;
    }

    const text = getClipboard();

    if (text && text !== lastSentText && text !== lastReceivedText) {
        lastSentText = text;
        logger.info("Sending clipboard update", {
            length: text.length,
            preview: text.slice(0, 80)
        });
        client.write(text);
    }
}, POLL_INTERVAL_MS);

client.on("data", (data) => {
    const text = data.toString().trim();

    if (text && text !== lastReceivedText) {
        lastReceivedText = text;

        logger.info("Received clipboard update", {
            length: text.length,
            preview: text.slice(0, 80)
        });

        isUpdatingClipboard = true;
        setClipboard(text);

        setTimeout(() => {
            isUpdatingClipboard = false;
        }, 500);
    }
});
