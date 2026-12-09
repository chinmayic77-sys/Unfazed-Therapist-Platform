
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function ClientNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [message, setMessage] = useState("Loading notifications...");

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("clientToken");

      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/client-portal/notifications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotifications(response.data);
      setMessage("");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not load notifications. Please login again."
      );
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleRead = async (id) => {
    try {
      const token = localStorage.getItem("clientToken");

      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/client-portal/notifications/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchNotifications();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not update notification."
      );
    }
  };

  return (
    <div style={{ padding: "30px", maxWidth: "900px", margin: "auto" }}>
      <h1>My Notifications</h1>

      <p>View important updates and reminders from your therapist.</p>

      <Link to="/client-dashboard">Back to Dashboard</Link>

      {message && <p>{message}</p>}

      <h2>Notifications ({notifications.length})</h2>

      {notifications.map((item) => (
        <div
          key={item._id}
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "20px",
            marginTop: "15px",
            background: item.client_is_read ? "#ffffff" : "#f0fdfa",
          }}
        >
          <h3>{item.title}</h3>

          <p>{item.message}</p>

          <p>
            <strong>Type:</strong> {item.type}
          </p>

          <p>
            <strong>Date:</strong>{" "}
            {new Date(item.createdAt).toLocaleString()}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            {item.client_is_read ? "Read" : "Unread"}
          </p>

          {!item.client_is_read && (
            <button
              onClick={() => handleRead(item._id)}
              style={{
                padding: "10px 15px",
                background: "#397d75",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              Mark as Read
            </button>
          )}
        </div>
      ))}

      {!message && notifications.length === 0 && (
        <p>No notifications available.</p>
      )}
    </div>
  );
}

export default ClientNotifications;
