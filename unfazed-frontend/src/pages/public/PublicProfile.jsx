
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

function PublicProfile() {
  const { slug } = useParams();

  const [therapist, setTherapist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/therapists/public/${slug}`
        );
        setTherapist(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load therapist profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [slug]);

  if (loading) {
    return <div style={styles.center}>Loading profile...</div>;
  }

  if (error) {
    return <div style={styles.center}>{error}</div>;
  }

  return (
    <div style={styles.page}>
      <nav style={styles.navbar}>
        <h2 style={styles.logo}>Unfazed.</h2>
        <span style={styles.navText}>Therapist Profile</span>
      </nav>

      <section style={styles.hero}>
        <div style={styles.avatar}>
          {therapist.name?.charAt(0).toUpperCase()}
        </div>

        <p style={styles.eyebrow}>WELCOME TO MY PROFILE</p>

        <h1 style={styles.name}>{therapist.name}</h1>

        <p style={styles.bio}>
          {therapist.bio ||
            "Welcome to my therapist profile. Your mental well-being matters."}
        </p>

        <a href="#contact" style={styles.heroButton}>
          Get in Touch
        </a>
      </section>

      <main style={styles.content}>
        <section style={styles.section}>
          <h2>About Me</h2>
          <p style={styles.paragraph}>
            I am dedicated to supporting individuals on their journey
            towards better mental well-being through understanding,
            guidance and professional care.
          </p>
        </section>

        <section style={styles.section}>
          <h2>My Specializations</h2>

          <div style={styles.grid}>
            {therapist.specializations?.length > 0 ? (
              therapist.specializations.map((item, index) => (
                <div key={index} style={styles.specialCard}>
                  <span style={styles.cardIcon}>✦</span>
                  <h3>{item}</h3>
                  <p>Professional guidance and support.</p>
                </div>
              ))
            ) : (
              <p>Specializations not added yet.</p>
            )}
          </div>
        </section>

        <section style={styles.section}>
          <h2>Languages I Speak</h2>

          <div style={styles.languageList}>
            {therapist.languages?.length > 0 ? (
              therapist.languages.map((language, index) => (
                <span key={index} style={styles.languageTag}>
                  {language}
                </span>
              ))
            ) : (
              <p>Languages not added yet.</p>
            )}
          </div>
        </section>

        <section id="contact" style={styles.contact}>
          <h2>Take the First Step</h2>
          <p>
            Your journey towards better mental well-being starts
            with a conversation.
          </p>
          {therapist.phone && (
            <a href={`tel:${therapist.phone}`} style={styles.heroButton}>
              Contact Therapist
            </a>
          )}
        </section>
      </main>

      <footer style={styles.footer}>
        <h2>Unfazed.</h2>
        <p>Supporting mental well-being, one step at a time.</p>
        <small>© {new Date().getFullYear()} Unfazed. All rights reserved.</small>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f8f7",
    color: "#263b38",
    fontFamily: "Arial, sans-serif",
  },
  navbar: {
    padding: "18px 7%",
    background: "white",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 8px #e5eae8",
  },
  logo: {
    color: "#397d75",
    margin: 0,
    fontSize: "25px",
  },
  navText: {
    color: "#667875",
  },
  hero: {
    padding: "65px 20px",
    textAlign: "center",
    background: "linear-gradient(135deg, #dcefeb, #eff7f4)",
  },
  avatar: {
    width: "95px",
    height: "95px",
    margin: "0 auto 20px",
    borderRadius: "50%",
    background: "#397d75",
    color: "white",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "42px",
    fontWeight: "bold",
  },
  eyebrow: {
    color: "#397d75",
    letterSpacing: "3px",
    fontSize: "12px",
    fontWeight: "bold",
  },
  name: {
    fontSize: "clamp(30px, 5vw, 45px)",
    margin: "12px 0",
  },
  bio: {
    maxWidth: "650px",
    margin: "15px auto 25px",
    lineHeight: 1.8,
    color: "#5c716c",
    fontSize: "17px",
  },
  heroButton: {
    display: "inline-block",
    background: "#397d75",
    color: "white",
    padding: "13px 25px",
    borderRadius: "7px",
    textDecoration: "none",
    marginTop: "12px",
  },
  content: {
    maxWidth: "1000px",
    margin: "auto",
    padding: "25px 20px",
  },
  section: {
    padding: "30px 0",
  },
  paragraph: {
    color: "#647772",
    lineHeight: 1.9,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "18px",
    marginTop: "20px",
  },
  specialCard: {
    background: "white",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px #e3eae7",
  },
  cardIcon: {
    color: "#397d75",
    fontSize: "25px",
  },
  languageList: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    marginTop: "18px",
  },
  languageTag: {
    background: "#dcefeb",
    color: "#28665e",
    padding: "10px 18px",
    borderRadius: "25px",
  },
  contact: {
    textAlign: "center",
    background: "white",
    padding: "35px 20px",
    borderRadius: "12px",
    margin: "25px 0",
  },
  footer: {
    textAlign: "center",
    padding: "30px 15px",
    background: "#244c46",
    color: "white",
    lineHeight: 1.8,
  },
  center: {
    textAlign: "center",
    padding: "60px 20px",
  },
};

export default PublicProfile;
