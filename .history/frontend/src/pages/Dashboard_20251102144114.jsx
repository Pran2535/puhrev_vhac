import React, { useEffect, useState, useRef } from "react";
import Sidebar from "../components/Sidebar";
import StudentCard from "../components/StudentCard";
import Chatbot from "../components/Chatbot";
import axios from "axios";
import "../dashboard.css"; // 👈 Add this line

const API = "http://localhost:5000/api/orders";

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [loadingText, setLoadingText] = useState("Waiting for order data...");
  const [search, setSearch] = useState("");
  const [showPast, setShowPast] = useState(false);
  const [pastBills, setPastBills] = useState([]);
  const intervalRef = useRef(null);

  const foodItems = [
    { name: "Aloo Paratha", price: 50 },
    { name: "Tea", price: 20 },
    { name: "Coffee", price: 30 },
    { name: "Roti", price: 10 },
    { name: "Dal Makhani", price: 120 },
    { name: "Paneer Butter Masala", price: 180 },
    { name: "Lemon Soda", price: 40 },
    { name: "Butter Naan", price: 35 },
  ];

  function randStudent() {
    const names = ["Rahul", "Priya", "Amit", "Neha", "Rajesh", "Sneha", "Vikram", "Ananya"];
    const itemCount = Math.floor(Math.random() * 4) + 1;
    const items = [];
    let total = 0;
    for (let i = 0; i < itemCount; i++) {
      const it = foodItems[Math.floor(Math.random() * foodItems.length)];
      const qty = Math.floor(Math.random() * 3) + 1;
      items.push({ name: it.name, quantity: qty, price: it.price });
      total += it.price * qty;
    }
    return {
      id: Math.floor(Math.random() * 1000000),
      name: names[Math.floor(Math.random() * names.length)],
      room: Math.floor(Math.random() * 100) + 1,
      amount: total.toFixed(2),
      items,
    };
  }

  useEffect(() => {
    setLoadingText("Generating student order data...");
    const initial = Array.from({ length: 10 }, () => randStudent());
    setStudents(initial);
    setLoadingText("Orders are being received. Confirm orders as they appear.");

    intervalRef.current = setInterval(() => {
      setStudents(prev => {
        if (prev.length >= 30) return prev;
        return [randStudent(), ...prev];
      });
    }, 2500);

    return () => clearInterval(intervalRef.current);
  }, []);

  const confirmOrder = async (studentId) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;
    try {
      const orderPayload = {
        username: student.name,
        items: student.items,
        totalAmount: parseFloat(student.amount),
        status: "Confirmed",
        roomNo: student.room
      };

      setLoadingText(`Processing order for ${student.name}...`);
      await axios.post(API, orderPayload);

      setStudents(prev => prev.filter(s => s.id !== studentId));
      setLoadingText("Orders are being received. Confirm orders as they appear.");
      alert(`Order confirmed for ${student.name} (Room ${student.room})`);
    } catch (err) {
      console.error(err);
      alert("Error confirming order: " + (err?.response?.data?.message || err.message));
      setLoadingText("Error processing order.");
    }
  };

  const fetchPastBills = async () => {
    try {
      const res = await axios.get(API);
      setPastBills(res.data || []);
      setShowPast(true);
    } catch (err) {
      alert("Failed to fetch past bills: " + (err?.message || err));
    }
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.room.toString().includes(search)
  );

  return (
    <div className="dashboard">
      <Sidebar
        onShowPastBills={fetchPastBills}
        onSendBill={() => alert("Bill sent to cashier successfully!")}
        onNotify={() => alert("Notification to students sent successfully!")}
      />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1>Student Bills</h1>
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
              {filtered.map(student => (
                <StudentCard key={student.id} student={student} onConfirm={() => confirmOrder(student.id)} />
              ))}
            </div>

            <div className="bill-section">
              <p className="loading-text">{loadingText}</p>
            </div>
          </>
        ) : (
          <div className="past-bills">
            <div className="past-header">
              <button onClick={() => setShowPast(false)} className="back-btn">⬅ Back to Live Orders</button>
              <h2>Past Bills</h2>
            </div>

            <div className="past-grid">
              {Object.entries(groupByStudent(pastBills)).map(([key, orders]) => {
                const o = orders[0];
                const total = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
                return (
                  <div className="past-card" key={key}>
                    <h3>{o.username} (Room {o.roomNo})</h3>
                    <div className="past-items">
                      {o.items?.map((item, idx) => (
                        <div className="past-item" key={idx}>
                          <span>{item.name} x {item.quantity}</span>
                          <span>₹{(item.quantity * item.price).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="past-total">Total: ₹{total.toFixed(2)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <Chatbot />
    </div>
  );
}

/* helpers */
function groupByStudent(orders = []) {
  return orders.reduce((acc, o) => {
    const key = `${o.username}-${o.roomNo}`;
    (acc[key] = acc[key] || []).push(o);
    return acc;
  }, {});
}
