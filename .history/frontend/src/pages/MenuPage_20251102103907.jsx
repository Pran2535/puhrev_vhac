import { useEffect, useState } from "react";
import axios from "axios";

const MenuPage = () => {
  const [menu, setMenu] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/api/menu")
      .then(res => setMenu(res.data))
      .catch(err => console.log(err));
  }, []);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-6">🍴 Today's Mess Menu</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {menu.map(item => (
          <div key={item._id} className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition">
            <h2 className="text-lg font-semibold">{item.name}</h2>
            <p className="text-gray-600">{item.category}</p>
            <p className="text-green-600 font-bold mt-2">₹{item.price}</p>
            <button className="mt-3 w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600">
              Add to Order
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MenuPage;
