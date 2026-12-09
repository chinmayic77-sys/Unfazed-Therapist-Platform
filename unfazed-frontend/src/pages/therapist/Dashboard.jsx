
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [totalClients, setTotalClients] = useState(0);
  const [upcomingSessions, setUpcomingSessions] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          clientResponse,
          appointmentResponse,
          paymentResponse,
        ] = await Promise.all([
          axiosInstance.get("/clients"),
          axiosInstance.get("/appointments"),
          axiosInstance.get("/payments"),
        ]);

        const clients = Array.isArray(clientResponse.data)
          ? clientResponse.data
          : clientResponse.data.clients || [];

        const appointments = Array.isArray(appointmentResponse.data)
          ? appointmentResponse.data
          : appointmentResponse.data.appointments || [];

        const payments = Array.isArray(paymentResponse.data)
          ? paymentResponse.data
          : paymentResponse.data.payments || [];

        setTotalClients(clients.length);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcoming = appointments.filter((appointment) => {
          const appointmentDate = new Date(appointment.date);
          appointmentDate.setHours(0, 0, 0, 0);

          return (
            appointmentDate >= today &&
            appointment.status === "Scheduled"
          );
        });

        setUpcomingSessions(upcoming.length);

        const revenue = payments
          .filter((payment) => payment.status === "Paid")
          .reduce(
            (total, payment) =>
              total + Number(payment.amount || 0),
            0
          );

        setTotalRevenue(revenue);
      } catch (error) {
        console.error("Could not load dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "My Clients", path: "/clients" },
    { name: "Appointments", path: "/appointments" },
    { name: "Notes", path: "/notes" },
    { name: "Payments", path: "/payments" },
    { name: "Packages", path: "/packages" },
    {
      name: "Client Packages",
      path: "/client-packages-management",
    },
    { name: "Messages", path: "/messages" },
    { name: "Notifications", path: "/notifications" },
    { name: "Analytics", path: "/analytics" },
    { name: "Settings", path: "/settings" },
  ];

  const quickActions = [
    {
      icon: "👥",
      title: "Manage Clients",
      description: "View and manage your clients.",
      path: "/clients",
    },
    {
      icon: "📅",
      title: "Appointments",
      description: "Manage your therapy sessions.",
      path: "/appointments",
    },
    {
      icon: "📝",
      title: "Clinical Notes",
      description: "Create and manage clinical notes.",
      path: "/notes",
    },
    {
      icon: "💳",
      title: "Payments",
      description: "Track client payments and revenue.",
      path: "/payments",
    },
    {
      icon: "📦",
      title: "Packages",
      description: "Create and manage therapy packages.",
      path: "/packages",
    },
    {
      icon: "🎟️",
      title: "Client Packages",
      description: "Assign packages and track remaining sessions.",
      path: "/client-packages-management",
    },
    {
      icon: "💬",
      title: "Messages",
      description: "Communicate with your clients.",
      path: "/messages",
    },
    {
      icon: "🔔",
      title: "Notifications",
      description: "Manage your notifications and reminders.",
      path: "/notifications",
    },
  ];

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>Unfazed.</h2>

        <h4 style={styles.menuHeading}>MAIN MENU</h4>

        <nav style={styles.navigation}>
          {menuItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              style={{
                ...styles.navLink,
                ...(item.name === "Dashboard"
                  ? styles.activeLink
                  : {}),
              }}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <button
          style={styles.logoutButton}
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <h1>Welcome to your Dashboard!</h1>
            <p>
              Hello, {user?.name || "Therapist"}. Manage your
              therapy practice from here.
            </p>
          </div>

          <div style={styles.avatar}>
            {(user?.name || "T").charAt(0).toUpperCase()}
          </div>
        </header>

        <section style={styles.stats}>
          <div style={styles.statCard}>
            <h3>👥 Total Clients</h3>
            <h2>{loading ? "..." : totalClients}</h2>
          </div>

          <div style={styles.statCard}>
            <h3>📅 Upcoming Sessions</h3>
            <h2>{loading ? "..." : upcomingSessions}</h2>
          </div>

          <div style={styles.statCard}>
            <h3>💰 Total Revenue</h3>
            <h2>
              {loading
                ? "..."
                : `₹${totalRevenue.toLocaleString("en-IN")}`}
            </h2>
          </div>
        </section>

        <section style={styles.welcomeCard}>
          <h2>Welcome to Unfazed!</h2>
          <p>
            Your therapy practice management workspace is ready.
            Manage your clients, appointments, clinical notes,
            payments, therapy packages, client package assignments,
            messages and notifications from one place.
          </p>
        </section>

        <section style={styles.quickSection}>
          <h2>Quick Actions</h2>

          <div style={styles.quickGrid}>
            {quickActions.map((action) => (
              <Link
                key={action.title}
                to={action.path}
                style={styles.quickCard}
              >
                <h3>
                  {action.icon} {action.title}
                </h3>
                <p>{action.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

const styles = {
  layout: {
    display: "flex",
    minHeight: "100vh",
    background: "#f4f7f6",
    fontFamily: "Arial, sans-serif",
  },

  sidebar: {
    width: "240px",
    minWidth: "220px",
    background: "#214e4a",
    color: "white",
    padding: "25px 15px",
    display: "flex",
    flexDirection: "column",
  },

  logo: {
    margin: "0 0 35px",
    paddingLeft: "12px",
    fontSize: "27px",
  },

  menuHeading: {
    paddingLeft: "12px",
    color: "#b8d2ce",
    fontSize: "12px",
    letterSpacing: "1px",
  },

  navigation: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  navLink: {
    color: "white",
    textDecoration: "none",
    padding: "12px",
    borderRadius: "7px",
    fontSize: "14px",
  },

  activeLink: {
    background: "#39736c",
    fontWeight: "bold",
  },

  logoutButton: {
    marginTop: "auto",
    padding: "12px",
    background: "#c0392b",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },

  main: {
    flex: 1,
    padding: "35px",
    minWidth: 0,
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
  },

  avatar: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: "#39736c",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    fontWeight: "bold",
  },

  stats: {
    display: "flex",
    flexWrap: "wrap",
    gap: "20px",
    marginTop: "30px",
  },

  statCard: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    flex: 1,
    minWidth: "180px",
    boxShadow: "0 2px 10px #ddd",
  },

  welcomeCard: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    marginTop: "30px",
    lineHeight: "1.7",
  },

  quickSection: {
    marginTop: "35px",
  },

  quickGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
    marginTop: "20px",
  },

  quickCard: {
    background: "white",
    padding: "22px",
    borderRadius: "10px",
    textDecoration: "none",
    color: "#263b39",
    boxShadow: "0 2px 10px #ddd",
    lineHeight: "1.6",
  },
};

export default Dashboard;
