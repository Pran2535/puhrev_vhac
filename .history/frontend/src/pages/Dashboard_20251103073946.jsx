import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import StudentCard from "../components/StudentCard";
import Chatbot from "../components/Chatbot";
import axios from "axios";
import "../dashboard.css";

const API = "http://localhost:5000/api/orders";

export default function Dashboard() {
  const [students, setStudents] = useState([]); // pending orders
  const [loadingText, setLoadingText] = useState("Loading pending orders...");
  const [search, setSearch] = useState("");
  const [showPast, setShowPast] = useState(false);
  const [pastBills, setPastBills] = useState([]);

  // ✅ Fetch Pending Orders from Backend
  const fetchPendingOrders = async () => {
    try {
      setLoadingText("Fetching pending orders...");
      const res = await axios.get(`${API}?status=Pending`);
      setStudents(res.data || []);
      setLoadingText(res.data.length ? "" : "No pending orders found.");
    } catch (err) {
      console.error(err);
      setLoadingText("Failed to load pending orders.");
    }
  };

  useEffect(() => {
    fetchPendingOrders();
    // Optionally auto-refresh every few seconds
    const interval = setInterval(fetchPendingOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  // ✅ Confirm Order
  const confirmOrder = async (studentId) => {
    const student = students.find((s) => s._id === studentId || s.id === studentId);
    if (!student) return;
    try {
      setLoadingText(`Confirming order for ${student.username || student.name}...`);
      await axios.put(`${API}/${studentId}`, { status: "Confirmed" });

      setStudents((prev) => prev.filter((s) => s._id !== studentId && s.id !== studentId));
      setLoadingText("Order confirmed successfully!");
    } catch (err) {
      console.error(err);
      setLoadingText("Error confirming order.");
    }
  };

  // ✅ Fetch Past Bills
  const fetchPastBills = async () => {
    try {
      const res = await axios.get(`${API}?status=Confirmed`);
      setPastBills(res.data || []);
      setShowPast(true);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch past bills");
    }
  };

  const filtered = students.filter((s) =>
    (s.username || s.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (s.roomNo || s.room || "").toString().includes(search)
  );

  return (
    <div className="dashboard">
      <Sidebar
        onShowPastBills={fetchPastBills}
        onSendBill={() => alert("Send Bills feature coming soon!")}
        onNotify={() => alert("Notifications feature coming soon!")}
      />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1>{showPast ? "Past Bills" : "Pending Orders"}</h1>
          {!showPast && (
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
              placeholder="Search student..."
            />
          )}
        </div>

        {!showPast ? (
          <>
            <div className="student-grid">
              {filtered.length > 0 ? (
                filtered.map((student) => (
                  <StudentCard
                    key={student._id || student.id}
                    student={{
                      name: student.username || student.name,
                      room: student.roomNo || student.room,
                      amount: student.totalAmount || student.amount,
                    }}
                    onConfirm={() => confirmOrder(student._id || student.id)}
                  />
                ))
              ) : (
                <p className="loading-text">{loadingText}</p>
              )}
            </div>
          </>
        ) : (
          <div className="past-bills">
            <div className="past-header">
              <button onClick={() => setShowPast(false)} className="back-btn">
                ⬅ Back to Pending Orders
              </button>
              <h2>Past Bills</h2>
            </div>

            <div className="past-grid">
              {pastBills.length > 0 ? (
                Object.entries(groupByStudent(pastBills)).map(([key, orders]) => {
                  const o = orders[0];
                  const total = orders.reduce(
                    (sum, order) => sum + (order.totalAmount || 0),
                    0
                  );
                  return (
                    <div className="past-card" key={key}>
                      <h3>
                        {o.username} (Room {o.roomNo})
                      </h3>
                      <div className="past-items">
                        {o.items?.map((item, idx) => (
                          <div className="past-item" key={idx}>
                            <span>
                              {item.name} x {item.quantity}
                            </span>
                            <span>₹{(item.quantity * item.price).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="past-total">Total: ₹{total.toFixed(2)}</div>
                    </div>
                  );
                })
              ) : (
                <p>No past bills found.</p>
              )}
            </div>
          </div>
        )}
      </main>

      <Chatbot />
    </div>
  );
}

/* ✅ Helper: group orders by student */
function groupByStudent(orders = []) {
  return orders.reduce((acc, o) => {
    const key = `${o.username}-${o.roomNo}`;
    (acc[key] = acc[key] || []).push(o);
    return acc;
  }, {});
}
