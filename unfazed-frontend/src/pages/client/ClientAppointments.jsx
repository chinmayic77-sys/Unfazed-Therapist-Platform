
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function ClientAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("Loading appointments...");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = localStorage.getItem("clientToken");

        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/client-portal/appointments`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setAppointments(response.data);
        setMessage("");
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          "Could not load appointments. Please login again."
        );
      }
    };

    fetchAppointments();
  }, []);

  return (
    <div style={{ padding: "30px", maxWidth: "900px", margin: "auto" }}>
      <h1>My Appointments</h1>
      <p>View your scheduled appointments with your therapist.</p>

      <Link to="/client-dashboard">Back to Dashboard</Link>

      {message && <p>{message}</p>}

      {appointments.map((appointment) => (
        <div
          key={appointment._id}
          style={{
            border: "1px solid #ddd",
            padding: "20px",
            marginTop: "15px",
            borderRadius: "8px",
          }}
        >
          <h3>{appointment.title}</h3>

          <p>
            <strong>Date:</strong>{" "}
            {new Date(appointment.date).toLocaleDateString()}
          </p>

          <p>
            <strong>Time:</strong>{" "}
            {appointment.start_time} to {appointment.end_time}
          </p>

          <p>
            <strong>Session:</strong> {appointment.session_type}
          </p>

          <p>
            <strong>Status:</strong> {appointment.status}
          </p>
        </div>
      ))}

      {!message && appointments.length === 0 && (
        <p>No appointments available.</p>
      )}
    </div>
  );
}

export default ClientAppointments;
