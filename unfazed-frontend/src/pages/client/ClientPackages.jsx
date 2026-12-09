
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function ClientPackages() {
  const [packages, setPackages] = useState([]);
  const [message, setMessage] = useState("Loading packages...");

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const token = localStorage.getItem("clientToken");

        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/client-portal/packages`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setPackages(response.data);
        setMessage("");
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          "Could not load packages. Please login again."
        );
      }
    };

    fetchPackages();
  }, []);

  return (
    <div style={{ padding: "30px", maxWidth: "900px", margin: "auto" }}>
      <h1>My Packages</h1>

      <p>View your therapy packages and remaining sessions.</p>

      <Link to="/client-dashboard">Back to Dashboard</Link>

      {message && <p>{message}</p>}

      {packages.map((item) => (
        <div
          key={item._id}
          style={{
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "20px",
            marginTop: "15px",
          }}
        >
          <h3>{item.package_id?.name || "Therapy Package"}</h3>

          <p>
            <strong>Price:</strong> ₹{item.amount_paid}
          </p>

          <p>
            <strong>Total Sessions:</strong> {item.total_sessions}
          </p>

          <p>
            <strong>Remaining Sessions:</strong> {item.remaining_sessions}
          </p>

          <p>
            <strong>Purchase Date:</strong>{" "}
            {item.purchase_date
              ? new Date(item.purchase_date).toLocaleDateString()
              : "Not available"}
          </p>

          <p>
            <strong>Expiry Date:</strong>{" "}
            {item.expiry_date
              ? new Date(item.expiry_date).toLocaleDateString()
              : "Not available"}
          </p>

          <p>
            <strong>Status:</strong> {item.status || "Active"}
          </p>
        </div>
      ))}

      {!message && packages.length === 0 && (
        <p>No packages have been assigned to you yet.</p>
      )}
    </div>
  );
}

export default ClientPackages;
