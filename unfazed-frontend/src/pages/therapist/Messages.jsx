
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import axiosInstance from "../../api/axiosInstance";

function Messages() {
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const socketRef = useRef(null);

  // Load therapist's clients
  const fetchClients = async () => {
    try {
      const response = await axiosInstance.get("/clients");

      setClients(response.data);

      if (response.data.length > 0) {
        setSelectedClient((current) => {
          if (current && response.data.some(
            (client) => client._id === current
          )) {
            return current;
          }

          return response.data[0]._id;
        });
      }
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not load clients."
      );
    }
  };

  // Load messages for selected client
  const fetchMessages = async (clientId) => {
    if (!clientId) return;

    setLoading(true);

    try {
      const response = await axiosInstance.get(
        `/messages/${clientId}`
      );

      setMessages(response.data);
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not load messages."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  // Connect to selected client's chat
  useEffect(() => {
    if (!selectedClient) {
      setMessages([]);
      return;
    }

    fetchMessages(selectedClient);

    const token = localStorage.getItem("unfazedToken");

    if (!token) {
      setNotice("Please login again.");
      return;
    }

    const socket = io(
      import.meta.env.VITE_API_BASE_URL?.replace(/\/api\/?$/, "") ||
        "http://localhost:5000"
    );

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("joinRoom", {
        clientId: selectedClient,
        token,
      });
    });

    socket.on("newMessage", (receivedMessage) => {
      if (
        String(receivedMessage.client_id) === String(selectedClient)
      ) {
        setMessages((previous) => {
          const exists = previous.some(
            (item) => item._id === receivedMessage._id
          );

          return exists
            ? previous
            : [...previous, receivedMessage];
        });
      }
    });

    socket.on("chatError", (errorMessage) => {
      setNotice(errorMessage);
    });

    socket.on("connect_error", () => {
      setNotice("Could not connect to real-time chat.");
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [selectedClient]);

  // Send therapist message
  const handleSendMessage = (e) => {
    e.preventDefault();

    if (!newMessage.trim() || !selectedClient) return;

    const socket = socketRef.current;

    if (!socket || !socket.connected) {
      setNotice("Chat connection is not ready. Please try again.");
      return;
    }

    socket.emit("sendMessage", {
      clientId: selectedClient,
      content: newMessage.trim(),
      token: localStorage.getItem("unfazedToken"),
    });

    setNewMessage("");
    setNotice("Message submitted. Checking delivery...");
  };

  // Delete therapist message
  const handleDeleteMessage = async (id) => {
    if (!window.confirm("Delete this message?")) return;

    try {
      await axiosInstance.delete(`/messages/${id}`);

      setNotice("Message deleted successfully!");
      await fetchMessages(selectedClient);
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not delete message."
      );
    }
  };

  return (
    <div style={styles.container}>
      <h1>Messages</h1>
      <p>Communicate with your clients.</p>

      {notice && <p style={styles.notice}>{notice}</p>}

      <div style={styles.chatContainer}>
        <aside style={styles.sidebar}>
          <h2>My Clients ({clients.length})</h2>

          {clients.length === 0 ? (
            <p>No clients available.</p>
          ) : (
            clients.map((client) => (
              <button
                key={client._id}
                onClick={() => {
                  setSelectedClient(client._id);
                  setNotice("");
                }}
                style={{
                  ...styles.clientButton,
                  background:
                    selectedClient === client._id
                      ? "#dceee9"
                      : "#ffffff",
                  border:
                    selectedClient === client._id
                      ? "2px solid #397d75"
                      : "1px solid #dddddd",
                }}
              >
                <strong>{client.name}</strong>
                <span style={styles.email}>
                  {client.email || "No email available"}
                </span>
              </button>
            ))
          )}
        </aside>

        <main style={styles.chatArea}>
          {selectedClient ? (
            <>
              <div style={styles.chatHeader}>
                <h2>
                  {clients.find(
                    (client) => client._id === selectedClient
                  )?.name || "Client"}
                </h2>
                <small>Real-time chat</small>
              </div>

              <div style={styles.messageArea}>
                {loading ? (
                  <p>Loading messages...</p>
                ) : messages.length === 0 ? (
                  <p style={styles.empty}>
                    No messages yet. Start a conversation!
                  </p>
                ) : (
                  messages.map((item) => (
                    <div key={item._id} style={styles.messageWrapper}>
                      <div style={styles.messageBubble}>
                        <strong>{item.sender}</strong>
                        <p>{item.content}</p>
                        <small>
                          {new Date(item.createdAt).toLocaleString()}
                        </small>
                      </div>

                      {item.sender === "Therapist" && (
                        <button
                          onClick={() =>
                            handleDeleteMessage(item._id)
                          }
                          style={styles.deleteButton}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleSendMessage}
                style={styles.messageForm}
              >
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  style={styles.input}
                  required
                />

                <button type="submit" style={styles.sendButton}>
                  Send
                </button>
              </form>
            </>
          ) : (
            <p>Select a client to view messages.</p>
          )}
        </main>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "30px",
    fontFamily: "Arial, sans-serif",
    maxWidth: "1200px",
    margin: "auto",
  },
  notice: {
    color: "#166534",
    fontWeight: "bold",
    marginTop: "15px",
  },
  chatContainer: {
    display: "flex",
    flexWrap: "wrap",
    background: "white",
    borderRadius: "12px",
    boxShadow: "0 2px 10px #ddd",
    marginTop: "25px",
    minHeight: "550px",
    overflow: "hidden",
  },
  sidebar: {
    width: "260px",
    minWidth: "230px",
    padding: "20px",
    borderRight: "1px solid #ddd",
    boxSizing: "border-box",
  },
  clientButton: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    width: "100%",
    padding: "14px",
    marginTop: "12px",
    borderRadius: "8px",
    textAlign: "left",
    cursor: "pointer",
  },
  email: {
    fontSize: "12px",
    color: "#666",
    overflowWrap: "anywhere",
  },
  chatArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    minWidth: "250px",
  },
  chatHeader: {
    padding: "15px 20px",
    borderBottom: "1px solid #ddd",
  },
  messageArea: {
    flex: 1,
    padding: "20px",
    minHeight: "350px",
    maxHeight: "450px",
    overflowY: "auto",
  },
  empty: {
    textAlign: "center",
    color: "#777",
    marginTop: "100px",
  },
  messageWrapper: {
    marginBottom: "15px",
  },
  messageBubble: {
    background: "#dceee9",
    padding: "12px 16px",
    borderRadius: "10px",
    maxWidth: "75%",
    overflowWrap: "anywhere",
  },
  deleteButton: {
    border: "none",
    background: "transparent",
    color: "#dc2626",
    cursor: "pointer",
    marginTop: "5px",
  },
  messageForm: {
    display: "flex",
    gap: "10px",
    padding: "15px",
    borderTop: "1px solid #ddd",
  },
  input: {
    flex: 1,
    padding: "13px",
    border: "1px solid #ccc",
    borderRadius: "7px",
  },
  sendButton: {
    background: "#397d75",
    color: "white",
    border: "none",
    borderRadius: "7px",
    padding: "12px 22px",
    cursor: "pointer",
  },
};

export default Messages;
