
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";

function Packages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    total_sessions: "",
    duration_days: "30",
  });

  const fetchPackages = async () => {
    try {
      const response = await axiosInstance.get("/packages");
      setPackages(response.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not load packages."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      total_sessions: "",
      duration_days: "30",
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const data = {
        ...formData,
        price: Number(formData.price),
        total_sessions: Number(formData.total_sessions),
        duration_days: Number(formData.duration_days),
      };

      if (editingId) {
        await axiosInstance.put(`/packages/${editingId}`, data);
        setMessage("Package updated successfully!");
      } else {
        await axiosInstance.post("/packages", data);
        setMessage("Package created successfully!");
      }

      resetForm();
      await fetchPackages();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not save package."
      );
    }
  };

  const handleEdit = (pkg) => {
    setEditingId(pkg._id);

    setFormData({
      name: pkg.name,
      description: pkg.description || "",
      price: String(pkg.price),
      total_sessions: String(pkg.total_sessions),
      duration_days: String(pkg.duration_days),
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this package?")) {
      return;
    }

    try {
      await axiosInstance.delete(`/packages/${id}`);
      setMessage("Package deleted successfully!");
      await fetchPackages();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not delete package."
      );
    }
  };

  return (
    <div style={styles.container}>
      <h1>Package Management</h1>
      <p>Create and manage your therapy packages.</p>

      {message && <p style={styles.message}>{message}</p>}

      <div style={styles.card}>
        <h2>{editingId ? "Edit Package" : "Create New Package"}</h2>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label>Package Name</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Example: Monthly Therapy Plan"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter package description"
          />

          <label>Price (₹)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            min="1"
            placeholder="Enter price"
            required
          />

          <label>Total Sessions</label>
          <input
            type="number"
            name="total_sessions"
            value={formData.total_sessions}
            onChange={handleChange}
            min="1"
            placeholder="Example: 5"
            required
          />

          <label>Validity (Days)</label>
          <input
            type="number"
            name="duration_days"
            value={formData.duration_days}
            onChange={handleChange}
            min="1"
            required
          />

          <button type="submit" style={styles.button}>
            {editingId ? "Update Package" : "Create Package"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              style={styles.cancelButton}
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      <div style={styles.card}>
        <h2>My Packages ({packages.length})</h2>

        {loading ? (
          <p>Loading packages...</p>
        ) : packages.length === 0 ? (
          <p>No packages created yet.</p>
        ) : (
          packages.map((pkg) => (
            <div key={pkg._id} style={styles.packageItem}>
              <h3>{pkg.name}</h3>
              <p>{pkg.description}</p>
              <p><strong>Price:</strong> ₹{pkg.price}</p>
              <p><strong>Sessions:</strong> {pkg.total_sessions}</p>
              <p><strong>Validity:</strong> {pkg.duration_days} days</p>
              <p><strong>Status:</strong> {pkg.status}</p>

              <button
                onClick={() => handleEdit(pkg)}
                style={styles.editButton}
              >
                Edit
              </button>

              <button
                onClick={() => handleDelete(pkg._id)}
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
    background: "#ffffff",
    padding: "25px",
    marginTop: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  message: {
    color: "#166534",
    fontWeight: "bold",
  },
  button: {
    padding: "12px",
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    marginTop: "10px",
  },
  cancelButton: {
    padding: "10px",
    cursor: "pointer",
  },
  packageItem: {
    border: "1px solid #dddddd",
    padding: "18px",
    borderRadius: "8px",
    marginTop: "15px",
  },
  editButton: {
    background: "#0f766e",
    color: "white",
    padding: "9px 18px",
    border: "none",
    borderRadius: "5px",
    marginRight: "10px",
    cursor: "pointer",
  },
  deleteButton: {
    background: "#dc2626",
    color: "white",
    padding: "9px 18px",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
};

export default Packages;
