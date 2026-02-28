import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import StudentCard from "../components/StudentCard";
import Chatbot from "../components/Chatbot";
import axios from "axios";
import "../dashboard.css";

const API = "http://localhost:5000/api/orders";

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [pastBills, setPastBills] = useState([]);
  const [showPast, setShowPast] = useState(false);
  const [loadingText, setLoadingText] = useState("Loading pending orders...");
  const [search, setSearch] = useState("");

  // ✅ Fetch pending orders from backend
  const fetchPendingOrders = async () => {
    try {
      setLoadingText("Fetching pending orders...");
      const res = await axios.get(`${API}?status=Pending`);
      if (res.data && res.data.length > 0) {
        setStudents(res.data);
        setLoadingText("");
      } else {
        setStudents([]);
        setLoadingText("No pending orders found.");
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
      setLoadingText("Error loading orders.");
    }
  };

  // ✅ Fetch confirmed (past) bills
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

  // ✅ Confirm an order
  const confirmOrder = async (orderId) => {
    try {
      setLoadingText("Confirming order...");
      await axios.put(`${API}/${orderId}`, { status: "Confirmed" });
      alert("Order confirmed successfully!");
      fetchPendingOrders(); // refresh list
    } catch (err) {
      console.error("Error confirming order:", err);
      alert("Failed to confirm order.");
    }
  };

  // ✅ On mount, fetch data
  useEffect(() => {
    fetchPendingOrders();
    const interval = setInterval(fetchPendingOrders, 7000); // auto-refresh every 7 sec
    return () => clearInterval(interval);
  }, []);

  // ✅ Search logic
  const filtered = students.filter((s) =>
    (s.username || s.name || "")
      .toLowerCase()
      .includes(search.toLowerCase()) ||
    (s.roomNo || "").toString().includes(search)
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

        {/* ✅ Pending Orders Section */}
        {!showPast ? (
          <>
            {filtered.length > 0 ? (
              <div className="student-grid">
                {filtered.map((student) => (
                  <StudentCard
                    key={student._id}
                    student={{
                      name: student.username,
                      room: student.roomNo,
                      amount: student.totalAmount,
                      items: student.items,
                    }}
                    onConfirm={() => confirmOrder(student._id)}
                  />
                ))}
              </div>
            ) : (
              <p className="loading-text">{loadingText}</p>
            )}
          </>
        ) : (
          /* ✅ Past Bills Section */
          <div className="past-bills">
            <div className="past-header">
              <button
                onClick={() => setShowPast(false)}
                className="back-btn"
              >
                ⬅ Back to Pending Orders
              </button>
              <h2>Past Bills</h2>
            </div>

            {pastBills.length > 0 ? (
              <div className="past-grid">
                {Object.entries(groupByStudent(pastBills)).map(
                  ([key, orders]) => {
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
                              <span>
                                ₹{(item.quantity * item.price).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="past-total">
                          Total: ₹{total.toFixed(2)}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            ) : (
              <p>No past bills available.</p>
            )}
          </div>
        )}
      </main>

      <Chatbot />
    </div>
  );
}

// ✅ Helper: group orders by student
function groupByStudent(orders = []) {
  return orders.reduce((acc, o) => {
    const key = `${o.username}-${o.roomNo}`;
    (acc[key] = acc[key] || []).push(o);
    return acc;
  }, {});
}
