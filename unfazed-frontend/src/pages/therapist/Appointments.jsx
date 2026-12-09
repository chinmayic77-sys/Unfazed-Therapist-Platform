
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [clients, setClients] = useState([]);

  const [clientId, setClientId] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [sessionType, setSessionType] = useState("Online");
  const [notes, setNotes] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [appointmentResponse, clientResponse] = await Promise.all([
        axiosInstance.get("/appointments"),
        axiosInstance.get("/clients"),
      ]);

      setAppointments(appointmentResponse.data);
      setClients(clientResponse.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not load appointments."
      );
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddAppointment = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await axiosInstance.post("/appointments", {
        client_id: clientId,
        title,
        date,
        start_time: startTime,
        end_time: endTime,
        session_type: sessionType,
        notes,
      });

      setTitle("");
      setDate("");
      setStartTime("");
      setEndTime("");
      setSessionType("Online");
      setNotes("");
      setClientId("");

      setMessage("Appointment scheduled successfully!");
      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to schedule appointment."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axiosInstance.put(`/appointments/${id}`, { status });
      setMessage("Appointment status updated!");
      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not update appointment."
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this appointment?")) {
      return;
    }

    try {
      await axiosInstance.delete(`/appointments/${id}`);
      setMessage("Appointment deleted successfully!");
      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to delete appointment."
      );
    }
  };

  return (
    <div style={styles.container}>
      <h1>Appointments</h1>
      <p>Schedule and manage your therapy sessions.</p>

      {message && <p style={styles.message}>{message}</p>}

      <form onSubmit={handleAddAppointment} style={styles.form}>
        <h2>Schedule New Appointment</h2>

        <label>Select Client</label>
        <select
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          required
          style={styles.input}
        >
          <option value="">Choose a client</option>
          {clients.map((client) => (
            <option key={client._id} value={client._id}>
              {client.name}
            </option>
          ))}
        </select>

        <label>Appointment Title</label>
        <input
          style={styles.input}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Example: Therapy Session"
          required
        />

        <label>Date</label>
        <input
          type="date"
          style={styles.input}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          min={new Date().toLocaleDateString("en-CA")}
          required
        />

        <label>Start Time</label>
        <input
          type="time"
          style={styles.input}
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          required
        />

        <label>End Time</label>
        <input
          type="time"
          style={styles.input}
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          min={startTime || undefined}
          required
        />

        <label>Session Type</label>
        <select
          style={styles.input}
          value={sessionType}
          onChange={(e) => setSessionType(e.target.value)}
        >
          <option value="Online">Online</option>
          <option value="In-person">In-person</option>
        </select>

        <label>Notes</label>
        <textarea
          style={styles.input}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter appointment notes"
          rows="3"
        />

        <button type="submit" disabled={loading || clients.length === 0}>
          {loading ? "Scheduling..." : "Schedule Appointment"}
        </button>

        {clients.length === 0 && (
          <p>Please add a client before scheduling an appointment.</p>
        )}
      </form>

      <section style={styles.list}>
        <h2>Appointment List ({appointments.length})</h2>

        {appointments.length === 0 ? (
          <p>No appointments scheduled yet.</p>
        ) : (
          appointments.map((appointment) => (
            <div key={appointment._id} style={styles.card}>
              <div>
                <h3>{appointment.title}</h3>
                <p>
                  Client: {appointment.client_id?.name || "Unknown"}
                </p>
                <p>
                  Date: {new Date(appointment.date).toLocaleDateString()}
                </p>
                <p>
                  Time: {appointment.start_time} - {appointment.end_time}
                </p>
                <p>Type: {appointment.session_type}</p>
                <p>Status: {appointment.status}</p>
              </div>

              <div style={styles.actions}>
                <select
                  value={appointment.status}
                  onChange={(e) =>
                    handleStatusChange(appointment._id, e.target.value)
                  }
                  style={styles.statusSelect}
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <button
                  style={styles.deleteButton}
                  onClick={() => handleDelete(appointment._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    padding: "35px",
    background: "#f4f7f6",
    fontFamily: "Arial, sans-serif",
  },
  message: {
    color: "#28645e",
    marginTop: "15px",
  },
  form: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    maxWidth: "550px",
    marginTop: "25px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "14px",
  },
  list: {
    marginTop: "35px",
  },
  card: {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    marginTop: "15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
  },
  actions: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  statusSelect: {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  },
  deleteButton: {
    background: "#c0392b",
  },
};

export default Appointments;
