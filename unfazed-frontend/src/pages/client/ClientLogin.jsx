
import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function ClientLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/client-auth/login`,
        { email, password }
      );

      localStorage.setItem("clientToken", response.data.token);
      localStorage.setItem(
        "clientUser",
        JSON.stringify(response.data.client)
      );

      setMessage("Login successful!");
      navigate("/client-dashboard");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Login failed. Check backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "60px auto", padding: "25px" }}>
      <h1>Unfazed</h1>
      <h2>Client Login</h2>
      <p>Login to access your client portal.</p>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ width: "100%", padding: "12px", marginBottom: "15px" }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ width: "100%", padding: "12px", marginBottom: "15px" }}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {message && <p>{message}</p>}

      <p>
        Need to activate your account?{" "}
        <Link to="/client-activate">Activate Account</Link>
      </p>
    </div>
  );
}

export default ClientLogin;
