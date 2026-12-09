
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";

function Analytics() {
  const [clients, setClients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [clientRes, appointmentRes, paymentRes] =
          await Promise.all([
            axiosInstance.get("/clients"),
            axiosInstance.get("/appointments"),
            axiosInstance.get("/payments"),
          ]);

        const clientData = Array.isArray(clientRes.data)
          ? clientRes.data
          : clientRes.data.clients || [];

        const appointmentData = Array.isArray(appointmentRes.data)
          ? appointmentRes.data
          : appointmentRes.data.appointments || [];

        const paymentData = Array.isArray(paymentRes.data)
          ? paymentRes.data
          : paymentRes.data.payments || [];

        setClients(clientData);
        setAppointments(appointmentData);
        setPayments(paymentData);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load analytics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  // Revenue calculations
  const paidPayments = payments.filter(
    (payment) => payment.status === "Paid"
  );

  const totalRevenue = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const pendingPayments = payments
    .filter((payment) => payment.status === "Pending")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const failedPayments = payments.filter(
    (payment) => payment.status === "Failed"
  );

  // Appointment calculations
  const scheduledAppointments = appointments.filter(
    (appointment) => appointment.status === "Scheduled"
  );

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "Completed"
  );

  const cancelledAppointments = appointments.filter(
    (appointment) => appointment.status === "Cancelled"
  );

  // Monthly revenue for the last six months
  const monthlyRevenue = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.getMonth();
    const year = date.getFullYear();

    const amount = paidPayments
      .filter((payment) => {
        if (!payment.payment_date) return false;

        const paymentDate = new Date(payment.payment_date);

        return (
          !Number.isNaN(paymentDate.getTime()) &&
          paymentDate.getMonth() === month &&
          paymentDate.getFullYear() === year
        );
      })
      .reduce(
        (total, payment) => total + Number(payment.amount || 0),
        0
      );

    return {
      label: date.toLocaleString("en-IN", {
        month: "short",
        year: "2-digit",
      }),
      amount,
    };
  });

  const maxRevenue = Math.max(
    ...monthlyRevenue.map((item) => item.amount),
    1
  );

  if (loading) {
    return <p style={styles.message}>Loading analytics...</p>;
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div>
          <h1>Analytics Dashboard</h1>
          <p>Overview of your therapy practice.</p>
        </div>

        <Link to="/dashboard" style={styles.backButton}>
          Back to Dashboard
        </Link>
      </header>

      {error && <p style={styles.error}>{error}</p>}

      {/* Main Statistics */}
      <h2 style={styles.sectionTitle}>Practice Overview</h2>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h3>👥 Total Clients</h3>
          <h2>{clients.length}</h2>
        </div>

        <div style={styles.card}>
          <h3>📅 Total Appointments</h3>
          <h2>{appointments.length}</h2>
        </div>

        <div style={styles.card}>
          <h3>💰 Total Revenue</h3>
          <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
        </div>

        <div style={styles.card}>
          <h3>⏳ Pending Payments</h3>
          <h2>₹{pendingPayments.toLocaleString("en-IN")}</h2>
        </div>
      </div>

      {/* Appointment Statistics */}
      <h2 style={styles.sectionTitle}>Appointment Statistics</h2>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h3>Scheduled</h3>
          <h2>{scheduledAppointments.length}</h2>
        </div>

        <div style={styles.card}>
          <h3>Completed</h3>
          <h2>{completedAppointments.length}</h2>
        </div>

        <div style={styles.card}>
          <h3>Cancelled</h3>
          <h2>{cancelledAppointments.length}</h2>
        </div>
      </div>

      {/* Payment Statistics */}
      <h2 style={styles.sectionTitle}>Payment Statistics</h2>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h3>Paid Records</h3>
          <h2>{paidPayments.length}</h2>
        </div>

        <div style={styles.card}>
          <h3>Pending Records</h3>
          <h2>
            {payments.filter(
              (payment) => payment.status === "Pending"
            ).length}
          </h2>
        </div>

        <div style={styles.card}>
          <h3>Failed Records</h3>
          <h2>{failedPayments.length}</h2>
        </div>
      </div>

      {/* Monthly Revenue */}
      <section style={styles.chartCard}>
        <h2>Monthly Revenue</h2>
        <p style={styles.subtitle}>
          Revenue from paid payments during the last six months.
        </p>

        {monthlyRevenue.map((item) => (
          <div key={item.label} style={styles.barRow}>
            <span style={styles.month}>{item.label}</span>

            <div style={styles.barBackground}>
              <div
                style={{
                  ...styles.bar,
                  width: `${(item.amount / maxRevenue) * 100}%`,
                }}
              />
            </div>

            <span style={styles.amount}>
              ₹{item.amount.toLocaleString("en-IN")}
            </span>
          </div>
        ))}
      </section>

      {/* Payment History Summary */}
      <section style={styles.chartCard}>
        <h2>Payment Summary</h2>

        <div style={styles.summaryRow}>
          <span>Total Payment Records</span>
          <strong>{payments.length}</strong>
        </div>

        <div style={styles.summaryRow}>
          <span>Successfully Paid</span>
          <strong>
            ₹{totalRevenue.toLocaleString("en-IN")}
          </strong>
        </div>

        <div style={styles.summaryRow}>
          <span>Pending Amount</span>
          <strong>
            ₹{pendingPayments.toLocaleString("en-IN")}
          </strong>
        </div>

        <div style={styles.summaryRow}>
          <span>Failed Payment Records</span>
          <strong>{failedPayments.length}</strong>
        </div>

        <Link to="/payments" style={styles.paymentLink}>
          Manage Payments →
        </Link>
      </section>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    padding: "30px",
    maxWidth: "1200px",
    margin: "auto",
    fontFamily: "Arial, sans-serif",
    background: "#f4f7f6",
  },

  header: {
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

  sectionTitle: {
    marginTop: "35px",
    marginBottom: "18px",
    color: "#244b47",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
  },

  card: {
    background: "white",
    padding: "22px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px #ddd",
  },

  chartCard: {
    background: "white",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px #ddd",
    marginTop: "30px",
  },

  subtitle: {
    color: "#777",
    fontSize: "14px",
  },

  barRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginTop: "20px",
  },

  month: {
    width: "65px",
    fontSize: "13px",
  },

  barBackground: {
    flex: 1,
    height: "16px",
    background: "#e5e7eb",
    borderRadius: "10px",
    overflow: "hidden",
  },

  bar: {
    height: "100%",
    background: "#397d75",
    borderRadius: "10px",
    transition: "width 0.4s",
  },

  amount: {
    width: "100px",
    textAlign: "right",
    fontSize: "13px",
  },

  summaryRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "14px 0",
    borderBottom: "1px solid #eee",
  },

  paymentLink: {
    display: "inline-block",
    marginTop: "20px",
    color: "#28645e",
    fontWeight: "bold",
    textDecoration: "none",
  },

  message: {
    padding: "30px",
  },

  error: {
    color: "red",
    fontWeight: "bold",
  },
};

export default Analytics;
