import React from "react";

export default function Sidebar({ onShowPastBills, onSendBill, onNotify }) {
  return (
    <aside className="w-64 bg-slate-800 text-white p-6 flex flex-col gap-4 shadow-lg">
      <div className="sidebar-header text-center pb-4 border-b border-slate-700">
        <h2 className="text-xl font-semibold">Bill Management</h2>
      </div>

      <button onClick={onSendBill} className="flex items-center gap-3 bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded">
        <i className="fas fa-cash-register"></i> <span>Send Bill to Cashier</span>
      </button>

      <button onClick={onNotify} className="flex items-center gap-3 bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded">
        <i className="fas fa-bell"></i> <span>Send Notification</span>
      </button>

      <button onClick={onShowPastBills} className="flex items-center gap-3 bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded">
        <i className="fas fa-history"></i> <span>Past Bills</span>
      </button>
    </aside>
  );
}
