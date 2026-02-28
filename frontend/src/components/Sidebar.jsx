import React from "react";
import axios from "axios";
import "../sidebar.css";

export default function Sidebar({ onShowPastBills, onNotify, orderType = "canteen" }) {
  const handleSendBill = async () => {
    try {
      // ✅ Send orderType in request body
      const res = await axios.post(
        "http://localhost:5000/api/orders/send-to-cashier", 
        { orderType }
      );
      alert(res.data?.message || `✅ ${orderType} bills successfully sent to cashier!`);
    } catch (error) {
      console.error(error);
      alert("❌ Failed to send bills: " + (error.response?.data?.message || error.message));
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>
          {orderType === "canteen" ? "☕ Canteen" : "🍽️ Mess"} Bill Management
        </h2>
      </div>

      <button onClick={handleSendBill} className="sidebar-btn">
        <i className="fas fa-cash-register"></i>
        <span>Send Bill to Cashier</span>
      </button>

      <button
        onClick={() => alert("🔔 Send Notification feature coming soon!")}
        className="sidebar-btn"
      >
        <i className="fas fa-bell"></i>
        <span>Send Notification</span>
      </button>

      <button onClick={onShowPastBills} className="sidebar-btn">
        <i className="fas fa-history"></i>
        <span>Past Bills</span>
      </button>
    </aside>
  );
}