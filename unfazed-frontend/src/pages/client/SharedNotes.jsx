
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function SharedNotes() {
  const [notes, setNotes] = useState([]);
  const [message, setMessage] = useState("Loading shared notes...");

  useEffect(() => {
    const fetchSharedNotes = async () => {
      try {
        const token = localStorage.getItem("clientToken");

        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/client-portal/shared-notes`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setNotes(response.data);
        setMessage("");
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          "Could not load shared notes."
        );
      }
    };

    fetchSharedNotes();
  }, []);

  return (
    <div style={{ padding: "30px" }}>
      <h1>My Shared Notes</h1>

      <p>Clinical notes shared by your therapist.</p>

      <Link to="/client-dashboard">Back to Dashboard</Link>

      {message && <p>{message}</p>}

      {notes.map((note) => (
        <div
          key={note._id}
          style={{
            border: "1px solid #ddd",
            padding: "15px",
            marginTop: "15px",
            borderRadius: "8px",
          }}
        >
          <h3>{note.title}</h3>
          <p>{note.content || note.notes}</p>
          <small>Visibility: Shared</small>
        </div>
      ))}

      {!message && notes.length === 0 && (
        <p>No shared notes available.</p>
      )}
    </div>
  );
}

export default SharedNotes;
