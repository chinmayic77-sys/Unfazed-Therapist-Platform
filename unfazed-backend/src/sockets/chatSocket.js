
const Message = require("../models/Message");
const Client = require("../models/Client");
const jwt = require("jsonwebtoken");

const initializeChatSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join chat room for therapist or client
    socket.on("joinRoom", async ({ clientId, token }) => {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role === "client") {
          // Verify that the logged-in client joins only their own room
          const client = await Client.findOne({
            _id: decoded.id,
            status: "Active",
          });

          if (!client || String(client._id) !== String(clientId)) {
            socket.emit("chatError", "Client authentication failed");
            return;
          }

          socket.join(`client_${client._id}`);

          console.log("Client joined chat room:", client._id);
          return;
        }

        // Therapist authentication
        const client = await Client.findOne({
          _id: clientId,
          therapist_id: decoded.id,
        });

        if (!client) {
          socket.emit("chatError", "Client not found");
          return;
        }

        socket.join(`client_${clientId}`);

        console.log("Therapist joined chat room:", clientId);
      } catch (error) {
        console.error("Join room error:", error.message);
        socket.emit("chatError", "Authentication failed");
      }
    });

    // Send a real-time therapist message
    socket.on("sendMessage", async ({ clientId, content, token }) => {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role === "client") {
          socket.emit(
            "chatError",
            "Clients should send messages through the client portal."
          );
          return;
        }

        if (!content || !content.trim()) return;

        const client = await Client.findOne({
          _id: clientId,
          therapist_id: decoded.id,
        });

        if (!client) {
          socket.emit("chatError", "Client not found");
          return;
        }

        const newMessage = await Message.create({
          therapist_id: decoded.id,
          client_id: clientId,
          sender: "Therapist",
          content: content.trim(),
        });

        // Send message to both therapist and client room members
        io.to(`client_${clientId}`).emit("newMessage", newMessage);

      } catch (error) {
        console.error("Send message error:", error.message);
        socket.emit("chatError", "Message could not be sent");
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });
};

module.exports = initializeChatSocket;
