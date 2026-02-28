import React from "react";
import "../sidebar.css";

export default function Cashiersidebar({ onShowPastBills, onPrintBills }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Bill Management</h2>
      </div>

      <button
        onClick={() => alert("💡 Feature Coming Soon: Send bills to cashier!")}
        className="sidebar-btn"
      >
        <i className="fas fa-cash-register"></i>
        <span>Send Bill to Cashier</span>
      </button>

      <button
        onClick={() => alert("🔔 Feature Coming Soon: Send notifications!")}
        className="sidebar-btn"
      >
        <i className="fas fa-bell"></i>
        <span>Send Notification</span>
      </button>

      <button onClick={onShowPastBills} className="sidebar-btn">
        <i className="fas fa-history"></i>
        <span>Past Bills</span>
      </button>

      <button onClick={onPrintBills} className="sidebar-btn">
        <i className="fas fa-print"></i>
        <span>Print Bills (PDF)</span>
      </button>
    </aside>
  );
}
