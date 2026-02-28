import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Chatbot from "../components/Chatbot";
import "../Dash.css";
import axios from "axios";

const API = "http://localhost:5000/api/messOrders"; // mess section API

export default function MessDashboard() {
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loadingText, setLoadingText] = useState("Loading pending mess orders...");
  const [search, setSearch] = useState("");
  const [showPast, setShowPast] = useState(false);
  const [pastOrders, setPastOrders] = useState([]);

  // Fetch pending mess orders
  const fetchPendingOrders = async () => {
    try {
      const res = await axios.get(`${API}?status=Pending`);
      const pending = (res.data || []).filter(o => o.status === "Pending");
      setPendingOrders(pending);
      setLoadingText(
        pending.length > 0
          ? "Pending mess orders loaded successfully."
          : "No pending mess orders currently."
      );
    } catch (err) {
      console.error(err);
      setLoadingText("Error loading mess orders.");
    }
  };

  useEffect(() => {
    fetchPendingOrders();
    const interval = setInterval(fetchPendingOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  // Confirm mess order
  const confirmOrder = async (orderId) => {
    const order = pendingOrders.find(o => o._id === orderId);
    if (!order) return;

    try {
      setLoadingText(`Confirming order for ${order.studentName}...`);
      await axios.put(`${API}/${orderId}`, { status: "Confirmed" });
      setPendingOrders(prev => prev.filter(o => o._id !== orderId));

      alert(`✅ Mess order confirmed for ${order.studentName} (Room ${order.roomNo})`);
      setLoadingText("Order confirmed! Updating list...");
      setTimeout(fetchPendingOrders, 1000);
    } catch (err) {
      console.error(err);
      alert("❌ Error confirming order: " + (err?.response?.data?.message || err.message));
      setLoadingText("Error processing mess order.");
      fetchPendingOrders();
    }
  };

  // Fetch past confirmed mess orders
  const fetchPastOrders = async () => {
    try {
      const res = await axios.get(`${API}?status=Confirmed`);
      setPastOrders(res.data || []);
      setShowPast(true);
    } catch (err) {
      alert("Failed to fetch confirmed mess orders: " + err.message);
    }
  };

  const filtered = pendingOrders.filter(o =>
    o.studentName.toLowerCase().includes(search.toLowerCase()) ||
    o.roomNo.toString().includes(search)
  );

  return (
    <div className="dashboard">
      <Sidebar
        onShowPastBills={fetchPastOrders}
        onSendBill={() => alert("Meal summary sent to cashier successfully!")}
        onNotify={() => alert("Students notified successfully about meal updates!")}
      />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1>Mess Orders</h1>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="search-input"
            placeholder="Search student..."
          />
        </div>

        {!showPast ? (
          <>
            <div className="student-grid">
              {filtered.length > 0 ? (
                filtered.map(order => (
                  <div className="student-card border rounded-lg p-4 bg-white shadow hover:shadow-lg transition" key={order._id}>
                    <h2 className="font-semibold text-lg">{order.studentName}</h2>
                    <p className="text-sm text-slate-600">Room No: {order.roomNo}</p>

                    <div className="items-list mt-2">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm border-b py-1">
                          <span>{item.name} × {item.quantity}</span>
                          <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <p className="font-medium mt-2">Total: ₹{order.totalAmount.toFixed(2)}</p>
                    <button
                      onClick={() => confirmOrder(order._id)}
                      className="confirm-btn mt-2 bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                    >
                      Confirm Order
                    </button>
                  </div>
                ))
              ) : (
                <p className="no-orders">No pending mess orders.</p>
              )}
            </div>

            <div className="bill-section">
              <p className="loading-text">{loadingText}</p>
            </div>
          </>
        ) : (
          <div className="past-bills">
            <div className="past-header">
              <button onClick={() => setShowPast(false)} className="back-btn">⬅ Back to Live Orders</button>
              <h2>Confirmed Mess Orders</h2>
            </div>

            <div className="past-grid">
              {pastOrders.length > 0 ? (
                pastOrders.map(order => (
                  <div className="past-card" key={order._id}>
                    <h3>{order.studentName} (Room {order.roomNo})</h3>
                    <div className="past-items">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="past-item">
                          <span>{item.name} × {item.quantity}</span>
                          <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="past-total">Total: ₹{order.totalAmount.toFixed(2)}</div>
                    <small className="order-date">
                      {new Date(order.createdAt).toLocaleString('en-IN')}
                    </small>
                  </div>
                ))
              ) : (
                <p>No confirmed mess orders yet.</p>
              )}
            </div>
          </div>
        )}
      </main>

      <Chatbot />
    </div>
  );
}
