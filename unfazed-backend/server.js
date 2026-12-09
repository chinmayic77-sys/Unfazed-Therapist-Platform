
require("dotenv").config();

const http = require("http");
const app = require("./src/app");
const connectDB = require("./src/config/db");
const { Server } = require("socket.io");
const initializeChatSocket = require("./src/sockets/chatSocket");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Initialize chat
initializeChatSocket(io);

// Start server after connecting MongoDB
const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(`Unfazed server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
