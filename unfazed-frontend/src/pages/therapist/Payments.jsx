
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [clients, setClients] = useState([]);

  const [clientId, setClientId] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [status, setStatus] = useState("Pending");
  const [paymentDate, setPaymentDate] = useState("");
  const [notes, setNotes] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [paymentResponse, clientResponse] = await Promise.all([
        axiosInstance.get("/payments"),
        axiosInstance.get("/clients"),
      ]);

      setPayments(paymentResponse.data);
      setClients(clientResponse.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not load payment records."
      );
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddPayment = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await axiosInstance.post("/payments", {
        client_id: clientId,
        description,
        amount: Number(amount),
        payment_method: paymentMethod,
        status,
        payment_date: paymentDate || undefined,
        notes,
      });

      setClientId("");
      setDescription("");
      setAmount("");
      setPaymentMethod("UPI");
      setStatus("Pending");
      setPaymentDate("");
      setNotes("");

      setMessage("Payment record added successfully!");
      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to add payment."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await axiosInstance.put(`/payments/${id}`, {
        status: newStatus,
      });

      setMessage("Payment status updated!");
      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Could not update payment."
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this payment?")) {
      return;
    }

    try {
      await axiosInstance.delete(`/payments/${id}`);
      setMessage("Payment deleted successfully!");
      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to delete payment."
      );
    }
  };

  const totalRevenue = payments
    .filter((payment) => payment.status === "Paid")
    .reduce((total, payment) => total + Number(payment.amount), 0);

  const pendingAmount = payments
    .filter((payment) => payment.status === "Pending")
    .reduce((total, payment) => total + Number(payment.amount), 0);

  return (
    <div style={styles.container}>
      <h1>Payments</h1>
      <p>Manage client payments and payment records.</p>

      {message && <p style={styles.message}>{message}</p>}

      <section style={styles.stats}>
        <div style={styles.statCard}>
          <h3>Total Revenue</h3>
          <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
        </div>

        <div style={styles.statCard}>
          <h3>Pending Payments</h3>
          <h2>₹{pendingAmount.toLocaleString("en-IN")}</h2>
        </div>

        <div style={styles.statCard}>
          <h3>Total Records</h3>
          <h2>{payments.length}</h2>
        </div>
      </section>

      <form onSubmit={handleAddPayment} style={styles.form}>
        <h2>Add New Payment</h2>

        <label>Select Client</label>
        <select
          style={styles.input}
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
          required
        >
          <option value="">Choose a client</option>
          {clients.map((client) => (
            <option key={client._id} value={client._id}>
              {client.name}
            </option>
          ))}
        </select>

        <label>Payment Description</label>
        <input
          style={styles.input}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Example: Therapy Session"
          required
        />

        <label>Amount (₹)</label>
        <input
          style={styles.input}
          type="number"
          min="1"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
          required
        />

        <label>Payment Method</label>
        <select
          style={styles.input}
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
        >
          <option value="UPI">UPI</option>
          <option value="Cash">Cash</option>
          <option value="Card">Card</option>
          <option value="Bank Transfer">Bank Transfer</option>
          <option value="Other">Other</option>
        </select>

        <label>Payment Status</label>
        <select
          style={styles.input}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="Pending">Pending</option>
          <option value="Paid">Paid</option>
          <option value="Failed">Failed</option>
        </select>

        <label>Payment Date</label>
        <input
          style={styles.input}
          type="date"
          value={paymentDate}
          onChange={(e) => setPaymentDate(e.target.value)}
        />

        <label>Additional Notes</label>
        <textarea
          style={styles.input}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter additional details"
          rows="3"
        />

        <button type="submit" disabled={loading || clients.length === 0}>
          {loading ? "Saving..." : "Add Payment"}
        </button>

        {clients.length === 0 && (
          <p>Please add a client before recording a payment.</p>
        )}
      </form>

      <section style={styles.list}>
        <h2>Payment History ({payments.length})</h2>

        {payments.length === 0 ? (
          <p>No payment records available.</p>
        ) : (
          payments.map((payment) => (
            <div key={payment._id} style={styles.card}>
              <div>
                <h3>{payment.description}</h3>
                <p>Client: {payment.client_id?.name || "Unknown"}</p>
                <p>Amount: ₹{Number(payment.amount).toLocaleString("en-IN")}</p>
                <p>Method: {payment.payment_method}</p>
                <p>
                  Date: {new Date(payment.payment_date).toLocaleDateString()}
                </p>
                <p>Status: {payment.status}</p>
                {payment.notes && <p>Notes: {payment.notes}</p>}
              </div>

              <div style={styles.actions}>
                <select
                  style={styles.statusSelect}
                  value={payment.status}
                  onChange={(e) =>
                    handleStatusChange(payment._id, e.target.value)
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Failed">Failed</option>
                </select>

                <button
                  style={styles.deleteButton}
                  onClick={() => handleDelete(payment._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    padding: "35px",
    background: "#f4f7f6",
    fontFamily: "Arial, sans-serif",
  },

  message: {
    color: "#28645e",
    marginTop: "15px",
  },

  stats: {
    display: "flex",
    flexWrap: "wrap",
    gap: "20px",
    marginTop: "25px",
  },

  statCard: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    flex: 1,
    minWidth: "180px",
    boxShadow: "0 2px 10px #ddd",
  },

  form: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    maxWidth: "600px",
    marginTop: "30px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "14px",
  },

  list: {
    marginTop: "35px",
  },

  card: {
    background: "white",
    padding: "22px",
    borderRadius: "10px",
    marginTop: "15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
    lineHeight: "1.8",
  },

  actions: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },

  statusSelect: {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  },

  deleteButton: {
    background: "#c0392b",
  },
};

export default Payments;
