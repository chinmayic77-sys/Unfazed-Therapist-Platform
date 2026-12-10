
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function ClientIntake() {
  const API = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("clientToken");

  const [form, setForm] = useState({
    age: "",
    gender: "Prefer not to say",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    reason_for_therapy: "",
    medical_history: "",
    previous_therapy: "",
    current_medications: "",
    consent_given: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadIntake = async () => {
      try {
        const response = await fetch(`${API}/client-portal/intake`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load intake form");
        }

        setForm({
          age: data.age || "",
          gender: data.gender || "Prefer not to say",
          emergency_contact_name: data.emergency_contact_name || "",
          emergency_contact_phone: data.emergency_contact_phone || "",
          reason_for_therapy: data.intake?.reason_for_therapy || "",
          medical_history: data.intake?.medical_history || "",
          previous_therapy: data.intake?.previous_therapy || "",
          current_medications: data.intake?.current_medications || "",
          consent_given: data.consent?.given || false,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      loadIntake();
    } else {
      setError("Please log in to access your intake form.");
      setLoading(false);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!form.consent_given) {
      setError("Please provide consent before submitting.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API}/client-portal/intake`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not submit intake form");
      }

      setMessage(data.message || "Intake form submitted successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const fieldStyle = {
    width: "100%",
    padding: "10px",
    marginTop: "6px",
    marginBottom: "15px",
    boxSizing: "border-box",
  };

  if (loading) {
    return <p style={{ textAlign: "center" }}>Loading intake form...</p>;
  }

  return (
    <div style={{ maxWidth: "750px", margin: "30px auto", padding: "20px" }}>
      <h1>Client Intake Form</h1>
      <p>Please complete your details before your therapy session.</p>

      <Link to="/client-dashboard">Back to Dashboard</Link>

      <hr />

      <form onSubmit={handleSubmit}>
        <h2>Personal Information</h2>

        <label>Age</label>
        <input
          type="number"
          name="age"
          min="1"
          max="120"
          value={form.age}
          onChange={handleChange}
          style={fieldStyle}
        />

        <label>Gender</label>
        <select
          name="gender"
          value={form.gender}
          onChange={handleChange}
          style={fieldStyle}
        >
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
          <option value="Prefer not to say">Prefer not to say</option>
        </select>

        <h2>Emergency Contact</h2>

        <label>Emergency Contact Name</label>
        <input
          type="text"
          name="emergency_contact_name"
          value={form.emergency_contact_name}
          onChange={handleChange}
          style={fieldStyle}
        />

        <label>Emergency Contact Phone</label>
        <input
          type="tel"
          name="emergency_contact_phone"
          value={form.emergency_contact_phone}
          onChange={handleChange}
          style={fieldStyle}
        />

        <h2>Therapy Information</h2>

        <label>Reason for Therapy</label>
        <textarea
          name="reason_for_therapy"
          value={form.reason_for_therapy}
          onChange={handleChange}
          rows="4"
          style={fieldStyle}
        />

        <label>Medical History</label>
        <textarea
          name="medical_history"
          value={form.medical_history}
          onChange={handleChange}
          rows="4"
          style={fieldStyle}
        />

        <label>Have you attended therapy before?</label>
        <textarea
          name="previous_therapy"
          value={form.previous_therapy}
          onChange={handleChange}
          rows="3"
          style={fieldStyle}
        />

        <label>Current Medications</label>
        <textarea
          name="current_medications"
          value={form.current_medications}
          onChange={handleChange}
          rows="3"
          style={fieldStyle}
        />

        <h2>Consent</h2>

        <div style={{ margin: "15px 0" }}>
          <label>
            <input
              type="checkbox"
              name="consent_given"
              checked={form.consent_given}
              onChange={handleChange}
            />{" "}
            I confirm that the information I have provided is accurate and
            agree to share it with my assigned therapist for the purpose of
            providing therapy services.
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          style={{ padding: "12px 22px", cursor: "pointer" }}
        >
          {saving ? "Submitting..." : "Submit Intake Form"}
        </button>
      </form>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

export default ClientIntake;
