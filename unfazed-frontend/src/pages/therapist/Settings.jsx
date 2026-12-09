
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";

function Settings() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axiosInstance.get("/auth/profile");

        setProfile({
          name: response.data.therapist?.name || "",
          email: response.data.therapist?.email || "",
          phone: response.data.therapist?.phone || "",
        });
      } catch (error) {
        setNotice(
          error.response?.data?.message ||
            "Could not load profile. Please check the backend profile API."
        );
        setNoticeType("error");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice("");

    try {
      await axiosInstance.put("/auth/profile", profile);

      setNotice("Profile updated successfully!");
      setNoticeType("success");
    } catch (error) {
      setNotice(
        error.response?.data?.message ||
          "Could not update profile. Please try again."
      );
      setNoticeType("error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <p>Loading settings...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div>
          <h1>Settings</h1>
          <p>Manage your therapist account information.</p>
        </div>

        <Link to="/dashboard" style={styles.backButton}>
          Back to Dashboard
        </Link>
      </header>

      {notice && (
        <div
          style={{
            ...styles.notice,
            ...(noticeType === "error"
              ? styles.errorNotice
              : styles.successNotice),
          }}
        >
          {notice}
        </div>
      )}

      <section style={styles.profileCard}>
        <div style={styles.profileHeading}>
          <div style={styles.avatar}>
            {(profile.name || "T").charAt(0).toUpperCase()}
          </div>

          <div>
            <h2>{profile.name || "Therapist Profile"}</h2>
            <p>Therapist Account</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <h2>Profile Settings</h2>
          <p style={styles.description}>
            Update your personal and contact information.
          </p>

          <label style={styles.label}>Full Name</label>
          <input
            type="text"
            name="name"
            value={profile.name}
            onChange={handleChange}
            style={styles.input}
            placeholder="Enter your full name"
            required
          />

          <label style={styles.label}>Email Address</label>
          <input
            type="email"
            name="email"
            value={profile.email}
            onChange={handleChange}
            style={styles.input}
            placeholder="Enter your email address"
            required
          />

          <label style={styles.label}>Phone Number</label>
          <input
            type="tel"
            name="phone"
            value={profile.phone}
            onChange={handleChange}
            style={styles.input}
            placeholder="Enter your phone number"
          />

          <button
            type="submit"
            style={styles.button}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </section>

      <section style={styles.infoCard}>
        <h2>Account Information</h2>
        <p>
          <strong>Account Type:</strong> Therapist
        </p>
        <p>
          <strong>Platform:</strong> Unfazed
        </p>
        <p>
          Your account information is managed securely through
          your therapist account.
        </p>
      </section>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    padding: "30px",
    background: "#f4f7f6",
    fontFamily: "Arial, sans-serif",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    maxWidth: "900px",
    margin: "auto",
  },

  backButton: {
    background: "#397d75",
    color: "white",
    padding: "11px 18px",
    borderRadius: "7px",
    textDecoration: "none",
  },

  profileCard: {
    maxWidth: "850px",
    margin: "30px auto",
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px #ddd",
  },

  profileHeading: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    marginBottom: "25px",
  },

  avatar: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    background: "#397d75",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "25px",
    fontWeight: "bold",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  description: {
    color: "#777",
    marginTop: "-8px",
  },

  label: {
    fontWeight: "bold",
  },

  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    boxSizing: "border-box",
    fontSize: "14px",
  },

  button: {
    padding: "13px",
    background: "#397d75",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "15px",
    marginTop: "10px",
  },

  notice: {
    maxWidth: "850px",
    margin: "20px auto",
    padding: "13px",
    borderRadius: "7px",
    fontWeight: "bold",
  },

  successNotice: {
    background: "#e3f5ec",
    color: "#24734b",
  },

  errorNotice: {
    background: "#fdeaea",
    color: "#b52b2b",
  },

  infoCard: {
    maxWidth: "850px",
    margin: "25px auto",
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px #ddd",
    lineHeight: "1.7",
  },
};

export default Settings;
