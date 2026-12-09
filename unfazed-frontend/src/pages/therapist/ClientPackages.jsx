
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";

function ClientPackages() {
  const [clients, setClients] = useState([]);
  const [packages, setPackages] = useState([]);
  const [assignedPackages, setAssignedPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    client_id: "",
    package_id: "",
    amount_paid: "",
  });

  const fetchData = async () => {
    try {
      const [clientsResponse, packagesResponse, assignedResponse] =
        await Promise.all([
          axiosInstance.get("/clients"),
          axiosInstance.get("/packages"),
          axiosInstance.get("/client-packages"),
        ]);

      setClients(clientsResponse.data);
      setPackages(
        packagesResponse.data.filter((pkg) => pkg.status === "Active")
      );
      setAssignedPackages(assignedResponse.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not load client packages."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePackageChange = (e) => {
    const selected = packages.find(
      (pkg) => pkg._id === e.target.value
    );

    setFormData({
      ...formData,
      package_id: e.target.value,
      amount_paid: selected ? String(selected.price) : "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await axiosInstance.post("/client-packages", {
        client_id: formData.client_id,
        package_id: formData.package_id,
        amount_paid: Number(formData.amount_paid),
      });

      setMessage("Package assigned successfully!");

      setFormData({
        client_id: "",
        package_id: "",
        amount_paid: "",
      });

      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not assign package."
      );
    }
  };

  const handleUseSession = async (id) => {
    if (!window.confirm("Use one session from this package?")) {
      return;
    }

    try {
      const response = await axiosInstance.put(
        `/client-packages/${id}/use-session`
      );

      setMessage(response.data.message);
      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not update session."
      );
      await fetchData();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this assigned package?")) {
      return;
    }

    try {
      await axiosInstance.delete(`/client-packages/${id}`);
      setMessage("Assigned package deleted successfully!");
      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Could not delete assigned package."
      );
    }
  };

  return (
    <div style={styles.container}>
      <h1>Client Package Management</h1>
      <p>Assign therapy packages and track client sessions.</p>

      {message && <p style={styles.message}>{message}</p>}

      <div style={styles.card}>
        <h2>Assign Package to Client</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            <label>Select Client</label>
            <select
              name="client_id"
              value={formData.client_id}
              onChange={handleChange}
              required
            >
              <option value="">Choose a client</option>
              {clients.map((client) => (
                <option key={client._id} value={client._id}>
                  {client.name}
                </option>
              ))}
            </select>

            <label>Select Package</label>
            <select
              name="package_id"
              value={formData.package_id}
              onChange={handlePackageChange}
              required
            >
              <option value="">Choose a package</option>
              {packages.map((pkg) => (
                <option key={pkg._id} value={pkg._id}>
                  {pkg.name} - ₹{pkg.price}
                </option>
              ))}
            </select>

            <label>Amount Paid (₹)</label>
            <input
              type="number"
              name="amount_paid"
              value={formData.amount_paid}
              onChange={handleChange}
              min="0"
              required
            />

            <button type="submit" style={styles.button}>
              Assign Package
            </button>
          </form>
        )}
      </div>

      <div style={styles.card}>
        <h2>Assigned Packages ({assignedPackages.length})</h2>

        {loading ? (
          <p>Loading assigned packages...</p>
        ) : assignedPackages.length === 0 ? (
          <p>No packages assigned yet.</p>
        ) : (
          assignedPackages.map((item) => (
            <div key={item._id} style={styles.packageItem}>
              <h3>{item.client_id?.name || "Client"}</h3>

              <p>
                <strong>Package:</strong>{" "}
                {item.package_id?.name || "Package"}
              </p>

              <p>
                <strong>Total Sessions:</strong>{" "}
                {item.total_sessions}
              </p>

              <p>
                <strong>Remaining Sessions:</strong>{" "}
                {item.remaining_sessions}
              </p>

              <p>
                <strong>Amount Paid:</strong> ₹{item.amount_paid}
              </p>

              <p>
                <strong>Expiry Date:</strong>{" "}
                {new Date(item.expiry_date).toLocaleDateString()}
              </p>

              <p>
                <strong>Status:</strong> {item.status}
              </p>

              {item.status === "Active" &&
                item.remaining_sessions > 0 && (
                  <button
                    onClick={() => handleUseSession(item._id)}
                    style={styles.button}
                  >
                    Use One Session
                  </button>
                )}

              <button
                onClick={() => handleDelete(item._id)}
                style={styles.deleteButton}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "30px",
    maxWidth: "900px",
    margin: "auto",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    background: "white",
    padding: "25px",
    marginTop: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  message: {
    color: "#166534",
    fontWeight: "bold",
  },
  button: {
    background: "#2563eb",
    color: "white",
    padding: "12px 18px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    marginTop: "10px",
  },
  deleteButton: {
    background: "#dc2626",
    color: "white",
    padding: "10px 18px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    marginLeft: "10px",
    marginTop: "10px",
  },
  packageItem: {
    border: "1px solid #ddd",
    padding: "18px",
    borderRadius: "8px",
    marginTop: "15px",
  },
};

export default ClientPackages;
