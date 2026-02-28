import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FrontPage.css";

export default function FrontPage() {
  const [isSignup, setIsSignup] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const role = formData.get("role");

    if (role === "MESS" || role === "CANTEEN") {
      navigate("/Dashboard");
    } else if (role === "CASHIER") {
      navigate("/cashier");
    } else {
      alert("Please select a valid role!");
    }
  };

  return (
    <div className="frontpage-container">
      {/* 🔥 Background image blur */}
      <div className="background"></div>

      <div className="glass-card">
        <h1 className="title">PUHREV MESS</h1>

        <div className="content">
          {/* 📢 Notices */}
          <div className="notices">
            <h2>📢 Notices & Updates</h2>
            <div className="notice">
              <span className="date">Jul <b>14</b></span>
              <span className="text">MESS FOOD</span>
            </div>
            <div className="notice">
              <span className="date">Jun <b>12</b></span>
              <span className="text">PUHREV is the innovation for PU</span>
            </div>
            <a href="#" className="view-all">View all updates</a>
          </div>

          {/* 🔐 Auth Box */}
          <div className="auth-box">
            {!isSignup ? (
              <div className="signin">
                <h2>Sign In</h2>
                <form onSubmit={handleSubmit}>
                  <input type="text" name="username" placeholder="Username" required />
                  <input type="password" name="password" placeholder="Password" required />
                  <select name="role" required>
                    <option value="">Select Role</option>
                    <option value="MESS">MESS</option>
                    <option value="CANTEEN">CANTEEN</option>
                    <option value="CASHIER">CASHIER</option>
                  </select>
                  <button type="submit">Sign In</button>
                </form>
                <a href="#" className="forgot">Forgot Password?</a>
                <button className="toggle" onClick={() => setIsSignup(true)}>
                  Create an account
                </button>
              </div>
            ) : (
              <div className="signup">
                <h2>Sign Up</h2>
                <form action="/Register" method="POST">
                  <input type="text" name="fullname" placeholder="Full Name" required />
                  <input type="text" name="username" placeholder="Username" required />
                  <input type="password" name="password" placeholder="Password" required />
                  <input type="password" name="confirm_password" placeholder="Confirm Password" required />
                  <select name="role" required>
                    <option value="">Select Role</option>
                    <option value="MESS">MESS</option>
                    <option value="CANTEEN">CANTEEN</option>
                    <option value="CASHIER">CASHIER</option>
                  </select>
                  <button type="submit">Sign Up</button>
                </form>
                <button className="toggle" onClick={() => setIsSignup(false)}>
                  Already have an account? Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
