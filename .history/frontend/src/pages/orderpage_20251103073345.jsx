import React, { useState } from "react";
import axios from "axios";
import "../orderPage.css";

const API = "http://localhost:5000/api/orders";

export default function OrderPage() {
  const [username, setUsername] = useState("");
  const [roomNo, setRoomNo] = useState("");
  const [items, setItems] = useState([{ name: "", quantity: 1, price: 0 }]);
  const [loading, setLoading] = useState(false);

  const handleAddItem = () => {
    setItems([...items, { name: "", quantity: 1, price: 0 }]);
  };

  const handleChange = (index, key, value) => {
    const newItems = [...items];
    newItems[index][key] = value;
    setItems(newItems);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const totalAmount = items.reduce(
      (sum, i) => sum + i.quantity * i.price,
      0
    );
    const payload = {
      username,
      roomNo,
      items,
      totalAmount,
      status: "Pending",
    };

    try {
      setLoading(true);
      await axios.post(API, payload);
      alert("✅ Order sent successfully! It’s now pending confirmation.");
      setUsername("");
      setRoomNo("");
      setItems([{ name: "", quantity: 1, price: 0 }]);
    } catch (err) {
      alert("Failed to send order: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="order-container">
      <h1>🍱 Create New Order</h1>
      <form onSubmit={handleSubmit} className="order-form">
        <input
          type="text"
          placeholder="Student Name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Room Number"
          value={roomNo}
          onChange={(e) => setRoomNo(e.target.value)}
          required
        />

        <h3>Items</h3>
        {items.map((item, i) => (
          <div key={i} className="item-row">
            <input
              type="text"
              placeholder="Item Name"
              value={item.name}
              onChange={(e) => handleChange(i, "name", e.target.value)}
              required
            />
            <input
              type="number"
              placeholder="Qty"
              value={item.quantity}
              onChange={(e) =>
                handleChange(i, "quantity", parseInt(e.target.value))
              }
              min="1"
              required
            />
            <input
              type="number"
              placeholder="Price"
              value={item.price}
              onChange={(e) =>
                handleChange(i, "price", parseFloat(e.target.value))
              }
              min="1"
              required
            />
          </div>
        ))}

        <button type="button" onClick={handleAddItem}>
          ➕ Add Another Item
        </button>

        <button type="submit" disabled={loading}>
          {loading ? "Sending..." : "Submit Order"}
        </button>
      </form>
    </div>
  );
}
