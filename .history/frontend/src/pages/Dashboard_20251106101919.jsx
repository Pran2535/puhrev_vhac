import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import StudentCard from "../components/StudentCard";
import Chatbot from "../components/Chatbot";
import axios from "axios";
import "../Dash.css"; 

const API = "http://localhost:5000/api/orders";

export default function CanteenDashboard() {
  const [pendingOrders, setPendingOrders] = useState([]);
  const [loadingText, setLoadingText] = useState("Loading pending canteen orders...");
  const [search, setSearch] = useState("");
  const [showPast, setShowPast] = useState(false);
  const [pastBills, setPastBills] = useState([]);

  // ✅ Fetch pending CANTEEN orders only
  const fetchPendingOrders = async () => {
    try {
      // Add orderType=canteen to filter only canteen orders
      const res = await axios.get(`${API}?status=Pending&orderType=canteen`);
      const pending = (res.data || []).filter(o => o.status === "Pending" && o.orderType === "canteen");
      setPendingOrders(pending);
      setLoadingText(pending.length > 0 
        ? "Pending canteen orders loaded. Confirm orders as needed." 
        : "No pending canteen orders at the moment.");
    } catch (err) {
      console.error(err);
      setLoadingText("Error loading canteen orders.");
    }
  };

  useEffect(() => {
    fetchPendingOrders();
    
    // Refresh pending orders every 5 seconds
    const interval = setInterval(fetchPendingOrders, 5000);
    
    return () => clearInterval(interval);
  }, []);

  // Confirm order using PUT request
  const confirmOrder = async (orderId) => {
    const order = pendingOrders.find(o => o._id === orderId);
    if (!order) return;

    try {
      setLoadingText(`Confirming order for ${order.username}...`);
      
      // PUT request to update status
      await axios.put(`${API}/${orderId}`, { status: "Confirmed" });

      // Immediately remove from pending list
      setPendingOrders(prev => prev.filter(o => o._id !== orderId));
      
      alert(`✅ Order confirmed for ${order.username} (Room ${order.roomNo})`);
      setLoadingText(pendingOrders.length - 1 > 0 
        ? "Order confirmed! Remaining pending orders shown." 
        : "Order confirmed! No more pending orders.");
      
      // Refresh pending orders after 1 second
      setTimeout(fetchPendingOrders, 1000);
    } catch (err) {
      console.error(err);
      alert("❌ Error confirming order: " + (err?.response?.data?.message || err.message));
      setLoadingText("Error processing order.");
      fetchPendingOrders();
    }
  };

  // ✅ Fetch past CANTEEN bills only
  const fetchPastBills = async () => {
    try {
      const res = await axios.get(`${API}?status=Confirmed&orderType=canteen`);
      setPastBills(res.data || []);
      setShowPast(true);
    } catch (err) {
      alert("Failed to fetch past bills: " + (err?.message || err));
    }
  };

  // ✅ Send canteen bills to cashier
  const sendBillsToCashier = async () => {
    try {
      const res = await axios.post(`${API}/send-to-cashier`, { orderType: "canteen" });
      alert(`✅ ${res.data.message}`);
    } catch (err) {
      alert("❌ Failed to send bills to cashier: " + (err?.response?.data?.message || err.message));
    }
  };

  const filtered = pendingOrders.filter(o =>
    o.username.toLowerCase().includes(search.toLowerCase()) ||
    o.roomNo.toString().includes(search)
  );

  return (
    <div className="dashboard">
      <Sidebar
        onShowPastBills={fetchPastBills}
        onSendBill={sendBillsToCashier}
        onNotify={() => alert("Notification to students sent successfully!")}
         orderType="canteen"
      />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1>☕ Canteen Bills</h1>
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
                  <StudentCard 
                    key={order._id} 
                    student={{
                      id: order._id,
                      name: order.username,
                      room: order.roomNo,
                      amount: order.totalAmount.toFixed(2),
                      items: order.items
                    }} 
                    onConfirm={() => confirmOrder(order._id)} 
                  />
                ))
              ) : (
                <p className="no-orders">No pending canteen orders found.</p>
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
              <h2>Past Canteen Bills (Confirmed)</h2>
            </div>

            <div className="past-grid">
              {pastBills.length > 0 ? (
                pastBills.map(order => (
                  <div className="past-card" key={order._id}>
                    <h3>{order.username} (Room {order.roomNo})</h3>
                    <div className="past-items">
                      {order.items?.map((item, idx) => (
                        <div className="past-item" key={idx}>
                          <span>{item.name} x {item.quantity}</span>
                          <span>₹{(item.quantity * item.price).toFixed(2)}</span>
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
                <p>No confirmed canteen orders yet.</p>
              )}
            </div>
          </div>
        )}
      </main>

      <Chatbot />
    </div>
  );
}