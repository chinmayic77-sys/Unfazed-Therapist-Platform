
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";

function ClientMessages() {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("clientToken");

  const loadMessages = async () => {
    try {
      const response = await fetch(`${API}/client-portal/messages`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load messages");
      }

      setMessages(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load messages and connect to real-time chat
  useEffect(() => {
    loadMessages();

    if (!token) return;

    const socketURL =
      API?.replace(/\/api\/?$/, "") || "http://localhost:5000";

    const socket = io(socketURL);

    socket.on("connect", () => {
      // Join the logged-in client's private chat room
      const clientUser = JSON.parse(
        localStorage.getItem("clientUser") || "{}"
      );

      socket.emit("joinRoom", {
        clientId: clientUser._id,
        token,
      });
    });

    socket.on("newMessage", (newMessage) => {
      setMessages((previous) => {
        const alreadyExists = previous.some(
          (message) => message._id === newMessage._id
        );

        if (alreadyExists) return previous;

        return [...previous, newMessage];
      });
    });

    socket.on("chatError", (message) => {
      setError(message);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Send client message
  const handleSend = async (e) => {
    e.preventDefault();

    if (!content.trim()) return;

    try {
      const response = await fetch(`${API}/client-portal/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not send message");
      }

      setMessages((previous) => {
        const alreadyExists = previous.some(
          (message) => message._id === data.data._id
        );

        return alreadyExists ? previous : [...previous, data.data];
      });

      setContent("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: "850px", margin: "30px auto", padding: "20px" }}>
      <h1>My Messages</h1>

      <p>Communicate privately with your therapist.</p>

      <Link to="/client-dashboard">Back to Dashboard</Link>

      <hr />

      {loading ? (
        <p>Loading messages...</p>
      ) : (
        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "15px",
            minHeight: "250px",
            marginBottom: "20px",
          }}
        >
          {messages.length === 0 ? (
            <p>No messages yet. Start a conversation with your therapist.</p>
          ) : (
            messages.map((message) => (
              <div
                key={message._id}
                style={{
                  textAlign: message.sender === "Client" ? "right" : "left",
                  marginBottom: "15px",
                }}
              >
                <strong>
                  {message.sender === "Client" ? "You" : "Therapist"}
                </strong>

                <p
                  style={{
                    display: "inline-block",
                    background:
                      message.sender === "Client" ? "#dbeafe" : "#f1f1f1",
                    padding: "10px 15px",
                    borderRadius: "10px",
                    maxWidth: "75%",
                    overflowWrap: "anywhere",
                  }}
                >
                  {message.content}
                </p>

                <div style={{ fontSize: "12px", color: "#777" }}>
                  {new Date(message.createdAt).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <form onSubmit={handleSend}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your message to your therapist..."
          rows="4"
          style={{ width: "100%", padding: "12px", boxSizing: "border-box" }}
        />

        <button
          type="submit"
          style={{ marginTop: "10px", padding: "10px 20px" }}
        >
          Send Message
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

export default ClientMessages;
