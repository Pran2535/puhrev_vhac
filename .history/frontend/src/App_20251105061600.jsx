import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import FrontPage from "./pages/Frontpage";
import Dashboard from "./pages/Dashboard";
import OrderPage from "./pages/orderpage"
import Cashier from "./pages/Cashier"; // agar bana rakha hai
import StudentFrontPage from "./pages/Studentfront";
import StudentDashboard from "./pages/StudentDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<FrontPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/cashier" element={<Cashier />} />
        <Route path="/order" element={<OrderPage/>} />
        <Route path ="/student" element={<StudentFrontPage/>} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
