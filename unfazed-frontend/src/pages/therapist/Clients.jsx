
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";

function Clients() {
  const [clients, setClients] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [activationToken, setActivationToken] = useState("");
  const [activatingClient, setActivatingClient] = useState("");

  const fetchClients = async () => {
    try {
      const response = await axiosInstance.get("/clients");
      setClients(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not load clients.");
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      client.name?.toLowerCase().includes(search.toLowerCase()) ||
      client.email?.toLowerCase().includes(search.toLowerCase()) ||
      client.phone?.includes(search);

    const matchesStatus =
      statusFilter === "All" || client.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleAddClient = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setActivationToken("");

    try {
      await axiosInstance.post("/clients", { name, email, phone });
      setName("");
      setEmail("");
      setPhone("");
      setMessage("Client added successfully!");
      fetchClients();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to add client.");
    } finally {
      setLoading(false);
    }
  };

  const handleActivateClient = async (clientId) => {
    setMessage("");
    setActivationToken("");
    setActivatingClient(clientId);

    try {
      const response = await axiosInstance.post(
        `/client-activation/${clientId}/generate-token`
      );

      setActivationToken(response.data.activationToken);
      setMessage("Activation token generated successfully! It expires in 30 minutes.");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not generate activation token."
      );
    } finally {
      setActivatingClient("");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this client?")) {
      return;
    }

    try {
      await axiosInstance.delete(`/clients/${id}`);
      setMessage("Client deleted successfully!");
      setActivationToken("");
      fetchClients();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete client.");
    }
  };

  return (
    <div style={styles.container}>
      <h1>My Clients</h1>
      <p>Manage your therapy clients here.</p>

      {message && <p style={styles.message}>{message}</p>}

      {activationToken && (
        <div style={styles.tokenBox}>
          <h3>Client Activation Token</h3>
          <p>Copy this token and provide it privately to your test client.</p>
          <textarea value={activationToken} readOnly rows={3} style={styles.tokenInput} />
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(activationToken);
              setMessage("Activation token copied!");
            }}
          >
            Copy Token
          </button>
          <p style={styles.warning}>
            This token expires in 30 minutes and can only be used once. Keep it private.
          </p>
        </div>
      )}

      <form onSubmit={handleAddClient} style={styles.form}>
        <h2>Add New Client</h2>
        <input placeholder="Client Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Client"}
        </button>
      </form>

      <section style={styles.list}>
        <h2>Client List ({filteredClients.length} of {clients.length})</h2>

        <div style={styles.filters}>
          <input
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.search}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={styles.search}
          >
            <option value="All">All Clients</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {filteredClients.length === 0 ? (
          <p>No matching clients found.</p>
        ) : (
          filteredClients.map((client) => (
            <div key={client._id} style={styles.client}>
              <div>
                <h3>{client.name}</h3>
                <p>{client.email || "No email"}</p>
                <p>{client.phone || "No phone number"}</p>
                <p>
                  Status: <strong>{client.status || "Active"}</strong>
                </p>

                <button
                  type="button"
                  style={styles.activateButton}
                  disabled={activatingClient === client._id || !client.email}
                  onClick={() => handleActivateClient(client._id)}
                >
                  {activatingClient === client._id ? "Generating..." : "Activate Client Account"}
                </button>
              </div>

              <button style={styles.deleteButton} onClick={() => handleDelete(client._id)}>
                Delete
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

const styles = {
  container: {
    padding: "35px",
    minHeight: "100vh",
    background: "#f4f7f6",
    fontFamily: "Arial, sans-serif",
  },
  message: { margin: "15px 0", color: "#28645e" },
  form: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    maxWidth: "500px",
    marginTop: "25px",
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  list: { marginTop: "30px" },
  filters: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
    marginTop: "15px",
  },
  search: {
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    flex: "1",
    minWidth: "180px",
  },
  client: {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    marginTop: "15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
  },
  activateButton: {
    background: "#28645e",
    color: "white",
    padding: "10px 15px",
    marginTop: "10px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  deleteButton: {
    background: "#c0392b",
    color: "white",
    padding: "10px 15px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  tokenBox: {
    background: "#e8f5e9",
    padding: "20px",
    borderRadius: "10px",
    marginTop: "20px",
    maxWidth: "600px",
  },
  tokenInput: {
    width: "100%",
    padding: "10px",
    boxSizing: "border-box",
    overflowWrap: "anywhere",
  },
  warning: { color: "#9a3412", fontSize: "13px" },
};

export default Clients;
