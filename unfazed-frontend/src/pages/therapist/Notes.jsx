
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";

function Notes() {
  const [notes, setNotes] = useState([]);
  const [clients, setClients] = useState([]);

  const [clientId, setClientId] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState("Private");

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [notesResponse, clientsResponse] = await Promise.all([
        axiosInstance.get("/notes"),
        axiosInstance.get("/clients"),
      ]);

      setNotes(notesResponse.data);
      setClients(clientsResponse.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not load clinical notes."
      );
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setClientId("");
    setTitle("");
    setContent("");
    setVisibility("Private");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (editingId) {
        await axiosInstance.put(`/notes/${editingId}`, {
          title,
          content,
          visibility,
        });

        setMessage("Clinical note updated successfully!");
      } else {
        await axiosInstance.post("/notes", {
          client_id: clientId,
          title,
          content,
          visibility,
        });

        setMessage("Clinical note saved successfully!");
      }

      resetForm();
      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to save clinical note."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (note) => {
    setEditingId(note._id);
    setClientId(note.client_id?._id || "");
    setTitle(note.title);
    setContent(note.content);
    setVisibility(note.visibility);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }

    try {
      await axiosInstance.delete(`/notes/${id}`);
      setMessage("Clinical note deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to delete clinical note."
      );
    }
  };

  return (
    <div style={styles.container}>
      <h1>Clinical Notes</h1>
      <p>Create and manage your client session notes.</p>

      {message && <p style={styles.message}>{message}</p>}

      <form onSubmit={handleSubmit} style={styles.form}>
        <h2>{editingId ? "Edit Clinical Note" : "Add New Clinical Note"}</h2>

        <label>Select Client</label>
        <select
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          required
          disabled={!!editingId}
          style={styles.input}
        >
          <option value="">Choose a client</option>
          {clients.map((client) => (
            <option key={client._id} value={client._id}>
              {client.name}
            </option>
          ))}
        </select>

        <label>Note Title</label>
        <input
          style={styles.input}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter note title"
          required
        />

        <label>Session Notes</label>
        <textarea
          style={styles.input}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Enter session notes"
          rows="5"
          required
        />

        <label>Visibility</label>
        <select
          style={styles.input}
          value={visibility}
          onChange={(e) => setVisibility(e.target.value)}
        >
          <option value="Private">Private</option>
          <option value="Shared">Shared</option>
        </select>

        <button type="submit" disabled={loading || clients.length === 0}>
          {loading
            ? "Saving..."
            : editingId
            ? "Update Clinical Note"
            : "Save Clinical Note"}
        </button>

        {editingId && (
          <button type="button" style={styles.cancelButton} onClick={resetForm}>
            Cancel Editing
          </button>
        )}

        {clients.length === 0 && (
          <p>Please add a client before creating a note.</p>
        )}
      </form>

      <section style={styles.list}>
        <h2>Saved Notes ({notes.length})</h2>

        {notes.length === 0 ? (
          <p>No clinical notes available yet.</p>
        ) : (
          notes.map((note) => (
            <div key={note._id} style={styles.card}>
              <h3>{note.title}</h3>
              <p>Client: {note.client_id?.name || "Unknown"}</p>
              <p>{note.content}</p>
              <p>Visibility: {note.visibility}</p>

              <div style={styles.actions}>
                <button onClick={() => handleEdit(note)}>
                  Edit
                </button>

                <button
                  style={styles.deleteButton}
                  onClick={() => handleDelete(note._id)}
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
    maxWidth: "600px",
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
    padding: "22px",
    borderRadius: "10px",
    marginTop: "15px",
    lineHeight: "1.8",
    overflowWrap: "anywhere",
  },

  actions: {
    display: "flex",
    gap: "10px",
    marginTop: "12px",
  },

  deleteButton: {
    background: "#c0392b",
  },

  cancelButton: {
    background: "#777",
  },
};

export default Notes;
