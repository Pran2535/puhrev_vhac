import React from "react";
import "../sidebar.css";

export default function Sidebar({ onShowPastBills, onSendBill, onNotify }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Bill Management</h2>
      </div>

      <button onClick={onSendBill} className="sidebar-btn">
        <i className="fas fa-cash-register"></i>
        <span>Send Bill to Cashier</span>
      </button>

      <button onClick={onNotify} className="sidebar-btn">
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
