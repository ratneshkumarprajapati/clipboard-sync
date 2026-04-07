
const net = require("net");
const logger = require("./logger");
require("dotenv").config();

const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.SERVER_HOST || "0.0.0.0";
const clients = new Map();
let nextClientId = 1;

const server = net.createServer((socket) => {
    const clientId = nextClientId++;
    const clientLabel = `${socket.remoteAddress || "unknown"}:${socket.remotePort || "n/a"}`;

    clients.set(socket, clientId);
    logger.info("Client connected", {
        clientId,
        client: clientLabel,
        totalClients: clients.size
    });

    socket.on("data", (data) => {
        const message = data.toString().trim();
        let recipients = 0;

        logger.info("Clipboard payload received", {
            clientId,
            bytes: data.length,
            preview: message.slice(0, 80)
        });

        clients.forEach((targetClientId, clientSocket) => {
            if (clientSocket !== socket) {
                clientSocket.write(data);
                recipients += 1;
            }
        });

        logger.info("Clipboard payload broadcast", {
            clientId,
            recipients
        });
    });

    socket.on("end", () => {
        clients.delete(socket);
        logger.info("Client disconnected", {
            clientId,
            totalClients: clients.size
        });
    });

    socket.on("close", () => {
        if (clients.has(socket)) {
            clients.delete(socket);
            logger.info("Client connection closed", {
                clientId,
                totalClients: clients.size
            });
        }
    });

    socket.on("error", (error) => {
        logger.error("Socket error", {
            clientId,
            error: error.message
        });
    });
});

server.on("error", (error) => {
    logger.error("Server failed to start", {
        error: error.message
    });
});

server.listen(PORT, HOST, () => {
    logger.info("Clipboard server started", {
        host: HOST,
        port: PORT
    });
});
