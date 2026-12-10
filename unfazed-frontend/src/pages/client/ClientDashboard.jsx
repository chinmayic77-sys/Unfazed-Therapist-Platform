
import { Link, useNavigate } from "react-router-dom";

function ClientDashboard() {
  const navigate = useNavigate();

  const client = JSON.parse(
    localStorage.getItem("clientUser") || "{}"
  );

  const handleLogout = () => {
    localStorage.removeItem("clientToken");
    localStorage.removeItem("clientUser");
    navigate("/client-login");
  };

  return (
    <div style={{ padding: "30px", maxWidth: "900px", margin: "auto" }}>
      <h1>Unfazed - Client Dashboard</h1>

      <h2>Welcome, {client.name || "Client"}!</h2>

      <p>Welcome to your personal client portal.</p>

      <hr />

      <h3>My Portal</h3>

      <ul>
        <li>
          <Link to="/client-intake">My Intake Form</Link>
        </li>

        <li>
          <Link to="/client-appointments">My Appointments</Link>
        </li>

        <li>
          <Link to="/client-packages">My Packages</Link>
        </li>

        <li>
          <Link to="/client-messages">My Messages</Link>
        </li>

        <li>
          <Link to="/client-shared-notes">Shared Notes</Link>
        </li>

        <li>
          <Link to="/client-notifications">My Notifications</Link>
        </li>
      </ul>

      <button
        onClick={handleLogout}
        style={{
          padding: "10px 20px",
          marginTop: "20px",
          cursor: "pointer",
        }}
      >
        Logout
      </button>
    </div>
  );
}

export default ClientDashboard;
