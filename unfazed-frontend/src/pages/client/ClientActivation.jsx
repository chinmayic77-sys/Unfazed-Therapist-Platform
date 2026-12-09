
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function ClientActivation() {
  const navigate = useNavigate();

  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/client-activation/activate`,
        {
          token: token.trim(),
          password,
        }
      );

      setMessage(response.data.message);

      setTimeout(() => {
        navigate("/client-login");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Account activation failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Unfazed</h1>

        <h2>Activate Your Account</h2>

        <p style={styles.description}>
          Enter the activation token provided by your therapist
          and create your password.
        </p>

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Activation Token</label>

          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Enter activation token"
            required
            style={styles.input}
          />

          <label style={styles.label}>Create Password</label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            required
            minLength={8}
            style={styles.input}
          />

          <label style={styles.label}>Confirm Password</label>

          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            required
            style={styles.input}
          />

          {message && (
            <p style={styles.success}>{message}</p>
          )}

          {error && (
            <p style={styles.error}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={styles.button}
          >
            {loading ? "Activating..." : "Activate Account"}
          </button>
        </form>

        <p style={styles.footer}>
          Already activated? <Link to="/client-login">Client Login</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f3f4f6",
    padding: "20px",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    background: "#ffffff",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
  },
  heading: {
    color: "#2563eb",
    textAlign: "center",
  },
  description: {
    color: "#666",
    marginBottom: "20px",
  },
  label: {
    display: "block",
    marginBottom: "7px",
    fontWeight: "bold",
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "18px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: "13px",
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  success: {
    color: "green",
    marginBottom: "12px",
  },
  error: {
    color: "red",
    marginBottom: "12px",
  },
  footer: {
    textAlign: "center",
    marginTop: "20px",
  },
};

export default ClientActivation;
