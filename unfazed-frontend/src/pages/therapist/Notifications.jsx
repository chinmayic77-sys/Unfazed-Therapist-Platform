
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [clients, setClients] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  const fetchNotifications = async () => {
    try {
      const response = await axiosInstance.get("/notifications");
      setNotifications(response.data);
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await axiosInstance.get("/clients");
      setClients(response.data);
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not load clients."
      );
    }
  };

  useEffect(() => {
    fetchNotifications();
    fetchClients();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();

    try {
      await axiosInstance.post("/notifications", {
        title,
        message,
        type: "General",
        client_id: selectedClient || null,
      });

      setTitle("");
      setMessage("");
      setSelectedClient("");
      setNotice(
        selectedClient
          ? "Notification sent to selected client successfully!"
          : "General notification sent successfully!"
      );

      fetchNotifications();
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not create notification."
      );
    }
  };

  const handleRead = async (id) => {
    try {
      await axiosInstance.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (error) {
      setNotice("Could not update notification.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this notification?")) return;

    try {
      await axiosInstance.delete(`/notifications/${id}`);
      setNotice("Notification deleted successfully!");
      fetchNotifications();
    } catch (error) {
      setNotice("Could not delete notification.");
    }
  };

  const getClientName = (clientId) => {
    if (!clientId) return "All Clients";

    const client = clients.find(
      (item) => item._id === clientId
    );

    return client ? client.name : "Client";
  };

  return (
    <div style={styles.container}>
      <h1>Notifications</h1>
      <p>Manage your notifications and reminders.</p>

      {notice && <p style={styles.notice}>{notice}</p>}

      <form onSubmit={handleCreate} style={styles.form}>
        <h2>Create Notification</h2>

        <input
          type="text"
          placeholder="Notification title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={styles.input}
          required
        />

        <textarea
          placeholder="Write your notification..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          style={styles.textarea}
          required
        />

        <label style={styles.label}>Send Notification To</label>

        <select
          value={selectedClient}
          onChange={(e) => setSelectedClient(e.target.value)}
          style={styles.input}
        >
          <option value="">All Clients (General Notification)</option>

          {clients.map((client) => (
            <option key={client._id} value={client._id}>
              {client.name} - {client.email}
            </option>
          ))}
        </select>

        <button type="submit" style={styles.button}>
          Create Notification
        </button>
      </form>

      <h2>My Notifications ({notifications.length})</h2>

      {loading ? (
        <p>Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <p>No notifications available.</p>
      ) : (
        notifications.map((item) => (
          <div key={item._id} style={styles.card}>
            <div style={styles.details}>
              <h3>{item.title}</h3>
              <p>{item.message}</p>

              <small>
                Type: {item.type} •{" "}
                {new Date(item.createdAt).toLocaleString()}
              </small>

              <p>
                <strong>Recipient:</strong>{" "}
                {getClientName(item.client_id)}
              </p>

              <p style={styles.status}>
                {item.is_read ? "Read" : "Unread"}
              </p>
            </div>

            <div style={styles.actions}>
              {!item.is_read && (
                <button
                  onClick={() => handleRead(item._id)}
                  style={styles.readButton}
                >
                  Mark as Read
                </button>
              )}

              <button
                onClick={() => handleDelete(item._id)}
                style={styles.deleteButton}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "30px",
    maxWidth: "1000px",
    margin: "auto",
    fontFamily: "Arial, sans-serif",
  },
  notice: {
    color: "#166534",
    fontWeight: "bold",
  },
  form: {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px #ddd",
    margin: "25px 0",
  },
  label: {
    display: "block",
    marginBottom: "8px",
    fontWeight: "bold",
  },
  input: {
    display: "block",
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    boxSizing: "border-box",
  },
  textarea: {
    display: "block",
    width: "100%",
    minHeight: "90px",
    padding: "12px",
    marginBottom: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    boxSizing: "border-box",
  },
  button: {
    padding: "12px 20px",
    background: "#397d75",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  card: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px #ddd",
    marginTop: "15px",
  },
  details: {
    flex: 1,
  },
  status: {
    color: "#397d75",
    fontWeight: "bold",
  },
  actions: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  readButton: {
    padding: "9px",
    background: "#397d75",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  deleteButton: {
    padding: "9px",
    background: "#dc2626",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
};

export default Notifications;
