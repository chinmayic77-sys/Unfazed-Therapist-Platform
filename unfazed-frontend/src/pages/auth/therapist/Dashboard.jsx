
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    "Dashboard",
    "My Clients",
    "Appointments",
    "Notes",
    "Payments",
    "Messages",
    "Analytics",
    "Settings",
  ];

  const stats = [
    { title: "Total Clients", value: "0", icon: "👥" },
    { title: "Upcoming Sessions", value: "0", icon: "📅" },
    { title: "Total Revenue", value: "₹0", icon: "💰" },
  ];

  return (
    <div style={styles.container}>

      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>Unfazed.</h2>

        <p style={styles.sidebarText}>THERAPIST MENU</p>

        {menuItems.map((item, index) => (
          <div
            key={item}
            style={{
              ...styles.menuItem,
              background: index === 0 ? "#397d75" : "transparent",
            }}
          >
            {item}
          </div>
        ))}

        <button style={styles.logoutButton} onClick={handleLogout}>
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main style={styles.main}>

        <header style={styles.header}>
          <div>
            <h1 style={styles.heading}>Welcome to your Dashboard!</h1>
            <p style={styles.subtitle}>
              Hello, {user?.name || "Therapist"}. Manage your therapy practice from here.
            </p>
          </div>

          <div style={styles.profile}>
            <div style={styles.avatar}>
              {user?.name?.charAt(0)?.toUpperCase() || "T"}
            </div>
            <span>{user?.name || "Therapist"}</span>
          </div>
        </header>

        {/* Statistics */}
        <section style={styles.statsContainer}>
          {stats.map((item) => (
            <div key={item.title} style={styles.statCard}>
              <div style={styles.statTop}>
                <span>{item.title}</span>
                <span style={styles.icon}>{item.icon}</span>
              </div>

              <h2 style={styles.statValue}>{item.value}</h2>
            </div>
          ))}
        </section>

        {/* Welcome Section */}
        <section style={styles.welcomeCard}>
          <h2>Welcome to Unfazed!</h2>
          <p>
            Your therapy practice management workspace is ready.
            You can manage clients, appointments, notes and payments from one place.
          </p>
        </section>

        {/* Quick Actions */}
        <h2 style={styles.sectionHeading}>Quick Actions</h2>

        <section style={styles.actionContainer}>
          <div style={styles.actionCard}>
            <span>👥</span>
            <h3>Manage Clients</h3>
            <p>View and manage your clients.</p>
          </div>

          <div style={styles.actionCard}>
            <span>📅</span>
            <h3>Schedule Session</h3>
            <p>Manage your appointments.</p>
          </div>

          <div style={styles.actionCard}>
            <span>💳</span>
            <h3>Payments</h3>
            <p>Track your payments.</p>
          </div>
        </section>

      </main>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    fontFamily: "Arial, sans-serif",
    background: "#f4f7f6",
  },

  sidebar: {
    width: "240px",
    minHeight: "100vh",
    background: "#214f49",
    color: "white",
    padding: "25px 18px",
    display: "flex",
    flexDirection: "column",
  },

  logo: {
    fontSize: "28px",
    marginBottom: "40px",
  },

  sidebarText: {
    fontSize: "11px",
    color: "#b8d4ce",
    marginBottom: "15px",
  },

  menuItem: {
    padding: "14px",
    borderRadius: "7px",
    marginBottom: "8px",
    cursor: "pointer",
  },

  logoutButton: {
    marginTop: "auto",
    background: "#ffffff",
    color: "#214f49",
    padding: "12px",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },

  main: {
    flex: 1,
    padding: "35px",
    overflow: "auto",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
    marginBottom: "35px",
  },

  heading: {
    color: "#244d47",
    fontSize: "28px",
  },

  subtitle: {
    color: "#777",
    marginTop: "10px",
  },

  profile: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontWeight: "bold",
  },

  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: "#397d75",
    color: "white",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  statsContainer: {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "30px",
  },

  statCard: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    flex: "1",
    minWidth: "200px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },

  statTop: {
    display: "flex",
    justifyContent: "space-between",
    color: "#777",
  },

  icon: {
    fontSize: "25px",
  },

  statValue: {
    color: "#397d75",
    fontSize: "30px",
    marginTop: "20px",
  },

  welcomeCard: {
    background: "#dceee9",
    padding: "30px",
    borderRadius: "12px",
    marginBottom: "30px",
    color: "#244d47",
    lineHeight: "1.8",
  },

  sectionHeading: {
    color: "#244d47",
    marginBottom: "20px",
  },

  actionContainer: {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
  },

  actionCard: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    flex: "1",
    minWidth: "180px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    lineHeight: "1.8",
  },
};

export default Dashboard;
