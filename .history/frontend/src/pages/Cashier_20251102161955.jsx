import React, { useEffect, useState } from "react";
// import idebar from "../components/Cashiersidebar";
import Chatbot from "../components/Chatbot";
import axios from "axios";
import jsPDF from "jspdf";
import "../dashboard.css";
import Cashiersidebar from "../components/Cashiersidebar";

const API = "http://localhost:5000/api/orders";

export default function Cashier() {
  const [bills, setBills] = useState([]);
  const [loadingText, setLoadingText] = useState("Fetching confirmed bills...");
  const [search, setSearch] = useState("");
  const [totalCollection, setTotalCollection] = useState(0);

  useEffect(() => {
    fetchConfirmedBills();
  }, []);

  const fetchConfirmedBills = async () => {
    try {
      setLoadingText("Loading confirmed orders...");
      const res = await axios.get(API);
      const confirmed = (res.data || []).filter(
        (order) => order.status === "Confirmed"
      );
      setBills(confirmed);
      setLoadingText(
        confirmed.length > 0
          ? "Showing confirmed bills"
          : "No confirmed bills yet."
      );
      const total = confirmed.reduce(
        (sum, order) => sum + (order.totalAmount || 0),
        0
      );
      setTotalCollection(total);
    } catch (err) {
      console.error(err);
      setLoadingText("Error loading bills");
      alert("Failed to fetch bills: " + (err?.message || err));
    }
  };

  // 🧾 Generate and Download PDF of All Bills
  const handlePrintBills = () => {
    if (bills.length === 0) {
      alert("No bills to print!");
      return;
    }

    const doc = new jsPDF();
    let y = 20;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Puhrev Mess / Canteen Bills Summary", 20, y);
    y += 10;

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Total Students: ${bills.length}`, 20, y);
    y += 8;
    doc.text(`Total Collection: ₹${totalCollection.toFixed(2)}`, 20, y);
    y += 10;

    bills.forEach((bill, index) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }

      doc.setFont("helvetica", "bold");
      doc.text(`${index + 1}. ${bill.username} (Room ${bill.roomNo})`, 20, y);
      y += 6;

      doc.setFont("helvetica", "normal");
      bill.items?.forEach((item) => {
        doc.text(
          `  - ${item.name} × ${item.quantity} = ₹${(
            item.price * item.quantity
          ).toFixed(2)}`,
          25,
          y
        );
        y += 6;
      });

      doc.setFont("helvetica", "bold");
      doc.text(`  Total: ₹${bill.totalAmount.toFixed(2)}`, 25, y);
      y += 10;
    });

    doc.save("Puhrev_Bills.pdf");
  };

  const filteredBills = bills.filter(
    (b) =>
      b.username.toLowerCase().includes(search.toLowerCase()) ||
      b.roomNo.toString().includes(search)
  );

  return (
    <div className="dashboard">
      <Cashiersidebar
        onShowPastBills={fetchConfirmedBills}
        onPrintBills={handlePrintBills}
      />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1>💰 Cashier Dashboard</h1>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
            placeholder="Search student..."
          />
        </div>

        <div className="summary-card">
          <h3>Total Confirmed Bills: {bills.length}</h3>
          <h3>Total Collection: ₹{totalCollection.toFixed(2)}</h3>
        </div>

        <div className="past-grid">
          {filteredBills.length > 0 ? (
            filteredBills.map((bill) => (
              <div className="past-card" key={bill._id}>
                <h3>
                  {bill.username} (Room {bill.roomNo})
                </h3>
                <div className="past-items">
                  {bill.items?.map((item, idx) => (
                    <div className="past-item" key={idx}>
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <span>₹{(item.quantity * item.price).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="past-total">
                  Total: ₹{bill.totalAmount.toFixed(2)}
                </div>
              </div>
            ))
          ) : (
            <p className="loading-text">{loadingText}</p>
          )}
        </div>
      </main>

      <Chatbot />
    </div>
  );
}
