import React, { useEffect, useState, useRef } from "react";
import Sidebar from "../components/Sidebar";
import StudentCard from "../components/StudentCard";
import Chatbot from "../components/Chatbot";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "/api";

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

  const refreshGrid = () => {
    setStudents(s => [...s]);
  };

  const confirmOrder = async (studentId) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;
    try {
      // send each item as separate order (matches your HTML logic)
      const ordersPayload = student.items.map(it => ({
        item: it.name,
        quantity: it.quantity,
        status: "Confirmed",
        studentName: student.name,
        roomNo: student.room
      }));

      // show temporary processing text
      setLoadingText(`Processing ${ordersPayload.length} items for ${student.name}...`);

      await Promise.all(ordersPayload.map(o => axios.post(`${API}/orders`, o)));

      // remove student from grid
      setStudents(prev => prev.filter(s => s.id !== studentId));
      setLoadingText("Orders are being received. Confirm orders as they appear.");
      // show a quick toast-like alert (simple)
      alert(`Order confirmed for ${student.name} (Room ${student.room})`);
    } catch (err) {
      console.error(err);
      alert("Error confirming order: " + (err?.response?.data?.message || err.message));
      setLoadingText("Error processing order.");
    }
  };

  const fetchPastBills = async () => {
    try {
      const res = await axios.get(`${API}/orders`);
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
    <div className="min-h-screen flex">
      <Sidebar onShowPastBills={fetchPastBills} onSendBill={() => alert("Bill sent to cashier successfully!")} onNotify={() => alert("Notification to students sent successfully!")} />
      <main className="flex-1 p-8 bg-gray-100 overflow-auto">
        <div className="flex justify-between items-center mb-6" id="live-orders-header">
          <h1 className="text-3xl font-semibold text-slate-800">Student Bills</h1>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="px-3 py-2 rounded border w-72"
            placeholder="Search student..."
          />
        </div>

        {!showPast ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6" id="student-grid">
              {filtered.map(student => (
                <StudentCard key={student.id} student={student} onConfirm={() => confirmOrder(student.id)} />
              ))}
            </div>

            <div id="bill-section" className="bg-white rounded shadow p-6 mt-8">
              <p id="loading" className="text-sm text-slate-600">{loadingText}</p>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <button onClick={() => setShowPast(false)} className="px-4 py-2 bg-red-500 text-white rounded">⬅ Back to Live Orders</button>
              <h2 className="text-2xl font-semibold">Past Bills</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(groupByStudent(pastBills)).map(([key, orders]) => {
                const o = orders[0];
                const total = orders.reduce((sum, it) => sum + (it.quantity * getPrice(it.item)), 0);
                return (
                  <div className="bg-white p-4 rounded shadow" key={key}>
                    <h3 className="font-semibold">{o.studentName} (Room {o.roomNo})</h3>
                    <div className="mt-2 space-y-1">
                      {orders.map(ord => (
                        <div className="flex justify-between text-sm" key={ord._id}>
                          <span>{ord.item} x {ord.quantity}</span>
                          <span>₹{(ord.quantity * getPrice(ord.item)).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="text-right font-bold mt-3">Total: ₹{total.toFixed(2)}</div>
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
    const key = `${o.studentName}-${o.roomNo}`;
    (acc[key] = acc[key] || []).push(o);
    return acc;
  }, {});
}

function getPrice(name) {
  const priceList = {
    'Aloo Paratha': 50,
    'Tea': 20,
    'Coffee': 30,
    'Roti': 10,
    'Dal Makhani': 120,
    'Paneer Butter Masala': 180,
    'Lemon Soda': 40,
    'Butter Naan': 35
  };
  return priceList[name] || 0;
}
