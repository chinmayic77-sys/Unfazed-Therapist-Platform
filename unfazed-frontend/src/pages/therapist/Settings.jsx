
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";

function Settings() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    slug: "",
    bio: "",
    specializations: "",
    languages: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("");

  const publicProfileUrl = profile.slug
    ? `${window.location.origin}/${profile.slug}`
    : "";

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axiosInstance.get("/auth/profile");
        const therapist = response.data.therapist;

        setProfile({
          name: therapist?.name || "",
          email: therapist?.email || "",
          phone: therapist?.phone || "",
          slug: therapist?.slug || "",
          bio: therapist?.bio || "",
          specializations: therapist?.specializations?.join(", ") || "",
          languages: therapist?.languages?.join(", ") || "",
        });
      } catch (error) {
        setNotice("Could not load profile.");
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
      // Update personal information
      const response = await axiosInstance.put("/auth/profile", {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
      });

      // Update public profile information
      await axiosInstance.put("/therapists/profile", {
        name: profile.name,
        bio: profile.bio,
        specializations: profile.specializations
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        languages: profile.languages
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      });

      const therapist = response.data.therapist;

      setProfile((previous) => ({
        ...previous,
        name: therapist?.name || previous.name,
        email: therapist?.email || previous.email,
        phone: therapist?.phone || previous.phone,
      }));

      setNotice("Profile updated successfully!");
      setNoticeType("success");
    } catch (error) {
      setNotice(
        error.response?.data?.message || "Could not update profile."
      );
      setNoticeType("error");
    } finally {
      setSaving(false);
    }
  };

  const copyProfileLink = async () => {
    try {
      await navigator.clipboard.writeText(publicProfileUrl);
      setNotice("Public profile link copied!");
      setNoticeType("success");
    } catch {
      setNotice("Could not copy the link.");
      setNoticeType("error");
    }
  };

  if (loading) {
    return <div style={styles.container}>Loading settings...</div>;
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

      <section style={styles.card}>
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
          <p>Update your personal and contact information.</p>

          <label>Full Name</label>
          <input
            name="name"
            value={profile.name}
            onChange={handleChange}
            style={styles.input}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={profile.email}
            onChange={handleChange}
            style={styles.input}
            required
          />

          <label>Phone Number</label>
          <input
            name="phone"
            value={profile.phone}
            onChange={handleChange}
            style={styles.input}
          />

          <h2>Public Profile Information</h2>

          <label>Professional Bio</label>
          <textarea
            name="bio"
            value={profile.bio}
            onChange={handleChange}
            placeholder="Write a short introduction about yourself..."
            style={styles.textarea}
            rows="4"
          />

          <label>Specializations</label>
          <input
            name="specializations"
            value={profile.specializations}
            onChange={handleChange}
            placeholder="Anxiety, Stress Management, Counselling"
            style={styles.input}
          />
          <small>Separate each specialization with a comma.</small>

          <label>Languages</label>
          <input
            name="languages"
            value={profile.languages}
            onChange={handleChange}
            placeholder="English, Kannada, Hindi"
            style={styles.input}
          />
          <small>Separate each language with a comma.</small>

          <button type="submit" style={styles.button} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </section>

      <section style={styles.card}>
        <h2>Public Therapist Profile</h2>
        <p>Share your public profile link with potential clients.</p>

        {profile.slug && (
          <>
            <p style={styles.profileUrl}>{publicProfileUrl}</p>

            <div style={styles.linkActions}>
              <a
                href={publicProfileUrl}
                target="_blank"
                rel="noreferrer"
                style={styles.linkButton}
              >
                View Public Profile
              </a>

              <button
                onClick={copyProfileLink}
                style={styles.copyButton}
                type="button"
              >
                Copy Profile Link
              </button>
            </div>
          </>
        )}
      </section>

      <section style={styles.card}>
        <h2>Account Information</h2>
        <p><strong>Account Type:</strong> Therapist</p>
        <p><strong>Platform:</strong> Unfazed</p>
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
    maxWidth: "850px",
    margin: "auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
  },
  backButton: {
    background: "#397d75",
    color: "white",
    padding: "11px 18px",
    borderRadius: "7px",
    textDecoration: "none",
  },
  card: {
    maxWidth: "850px",
    margin: "25px auto",
    padding: "25px",
    background: "white",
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
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    boxSizing: "border-box",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    boxSizing: "border-box",
    resize: "vertical",
    fontFamily: "Arial",
  },
  button: {
    padding: "13px",
    background: "#397d75",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    marginTop: "12px",
  },
  notice: {
    maxWidth: "850px",
    margin: "20px auto",
    padding: "13px",
    borderRadius: "7px",
  },
  successNotice: {
    background: "#e3f5ec",
    color: "#24734b",
  },
  errorNotice: {
    background: "#fdeaea",
    color: "#b52b2b",
  },
  profileUrl: {
    padding: "12px",
    background: "#f1f5f4",
    overflowWrap: "anywhere",
  },
  linkActions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
  },
  linkButton: {
    background: "#397d75",
    color: "white",
    padding: "12px 16px",
    borderRadius: "6px",
    textDecoration: "none",
  },
  copyButton: {
    background: "#e5eeee",
    color: "#245b55",
    border: "none",
    padding: "12px 16px",
    borderRadius: "6px",
    cursor: "pointer",
  },
};

export default Settings;
