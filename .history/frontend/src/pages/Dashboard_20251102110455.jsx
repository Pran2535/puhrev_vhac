import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import StudentGrid from "../components/StudentCard";
import Chatbot from "../components/Chatbot";
import api from "../api";

const Dashboard = () => {
  const [students, setStudents] = useState([]);
  const [showPast, setShowPast] = useState(false);
  const [pastBills, setPastBills] = useState([]);

  // Random student order generator
  const generateStudent = () => {
    const names = ["Rahul", "Priya", "Amit", "Neha", "Rajesh", "Sneha"];
    const foodItems = [
      { name: "Aloo Paratha", price: 50 },
      { name: "Tea", price: 20 },
      { name: "Coffee", price: 30 },
      { name: "Roti", price: 10 },
    ];
    const orderItems = [];
    const itemCount = Math.floor(Math.random() * 3) + 1;
    let total = 0;
    for (let i = 0; i < itemCount; i++) {
      const item = foodItems[Math.floor(Math.random() * foodItems.length)];
      const qty = Math.floor(Math.random() * 3) + 1;
      orderItems.push({ name: item.name, qty, price: item.price });
      total += item.price * qty;
    }
    return {
      id: Math.floor(Math.random() * 10000),
      name: names[Math.floor(Math.random() * names.length)],
      room: Math.floor(Math.random() * 100) + 1,
      amount: total.toFixed(2),
      items: orderItems,
    };
  };

  useEffect(() => {
    const initial = [];
    for (let i = 0; i < 8; i++) initial.push(generateStudent());
    setStudents(initial);
  }, []);

  const confirmOrder = async (id) => {
    const student = students.find((s) => s.id === id);
    if (!student) return;
    try {
      for (const item of student.items) {
        await api.post("/orders", {
          item: item.name,
          quantity: item.qty,
          status: "Confirmed",
          studentName: student.name,
          roomNo: student.room,
        });
      }
      alert(`Order confirmed for ${student.name}`);
      setStudents(students.filter((s) => s.id !== id));
    } catch (err) {
      alert("Error confirming order: " + err.message);
    }
  };

  const showPastBills = async () => {
    try {
      const res = await api.get("/orders");
      setPastBills(res.data);
      setShowPast(true);
    } catch (err) {
      alert("Error fetching past bills");
    }
  };

  return (
    <div className="app">
      <Sidebar onShowPastBills={showPastBills} />
      <div className="main-content">
        {!showPast ? (
          <>
            <h1>Student Bills</h1>
            <StudentGrid students={students} onConfirm={confirmOrder} />
          </>
        ) : (
          <>
            <h2>Past Bills</h2>
            <button onClick={() => setShowPast(false)}>⬅ Back</button>
            <div className="grid">
              {pastBills.map((order) => (
                <div key={order._id} className="student-card">
                  <p>
                    <strong>{order.studentName}</strong> — Room {order.roomNo}
                  </p>
                  <p>{order.item} × {order.quantity}</p>
                  <p>Status: {order.status}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <Chatbot />
    </div>
  );
};

export default Dashboard;
