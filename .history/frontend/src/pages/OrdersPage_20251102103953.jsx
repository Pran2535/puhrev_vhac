import { useState } from "react";
import axios from "axios";

const OrdersPage = () => {
  const [order, setOrder] = useState({
    user: "",
    items: "",
    totalAmount: ""
  });

  const handleChange = (e) => {
    setOrder({ ...order, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post("http://localhost:5000/api/order", order);
    alert("✅ Order placed successfully!");
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg w-96">
        <h1 className="text-xl font-bold mb-4 text-center">Place Your Order</h1>
        <input
          type="text"
          name="user"
          placeholder="Your Name"
          onChange={handleChange}
          className="w-full border p-2 rounded mb-3"
        />
        <input
          type="text"
          name="items"
          placeholder="Item Names (comma separated)"
          onChange={handleChange}
          className="w-full border p-2 rounded mb-3"
        />
        <input
          type="number"
          name="totalAmount"
          placeholder="Total Amount"
          onChange={handleChange}
          className="w-full border p-2 rounded mb-3"
        />
        <button className="bg-green-500 hover:bg-green-600 text-white w-full py-2 rounded">
          Submit
        </button>
      </form>
    </div>
  );
};

export default OrdersPage;
