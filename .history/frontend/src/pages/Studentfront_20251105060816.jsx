import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FrontPage.css"; // same CSS use kar sakte ho

export default function StudentFrontPage() {
  const [isSignup, setIsSignup] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const userId = formData.get("userid");
    const password = formData.get("password");

    if (userId && password) {
      // Normally you’d call your backend login API here
      console.log("Logging in:", { userId, password });
      navigate("/student/dashboard");
    } else {
      alert("Please fill all fields!");
    }
  };

  const handleSignup = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    // Normally you'd call signup API
    console.log("Student Signup Data:", data);
    alert("Signup successful!");
    setIsSignup(false);
  };

  return (
    <div className="frontpage-container">
      <div className="glass-card">
        <h1 className="title">PUHREV STUDENT PORTAL</h1>
        <div className="content">
          <div className="notices">
            <h2>📢 Student Notices</h2>
            <div className="notice">
              <span className="date">Nov <b>05</b></span>
              <span className="text">Meal schedule updated</span>
            </div>
            <div className="notice">
              <span className="date">Oct <b>28</b></span>
              <span className="text">Hostel fee due reminder</span>
            </div>
            <a href="#" className="view-all">View all updates</a>
          </div>

          <div className="auth-box">
            {!isSignup ? (
              <div className="signin">
                <h2>Student Login</h2>
                <form onSubmit={handleLogin}>
                  <input
                    type="text"
                    name="userid"
                    placeholder="User ID"
                    required
                  />
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    required
                  />
                  <button type="submit">Login</button>
                </form>
                <a href="#" className="forgot">Forgot Password?</a>
                <button className="toggle" onClick={() => setIsSignup(true)}>
                  Create an account
                </button>
              </div>
            ) : (
              <div className="signup">
                <h2>Student Signup</h2>
                <form onSubmit={handleSignup}>
                  <input
                    type="text"
                    name="username"
                    placeholder="Username"
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    required
                  />
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    required
                  />
                  <input
                    type="text"
                    name="roomNo"
                    placeholder="Room Number"
                    required
                  />
                  <input
                    type="text"
                    name="hostelNo"
                    placeholder="Hostel Number"
                    required
                  />
                  <input
                    type="text"
                    name="hostelId"
                    placeholder="Hostel ID"
                    required
                  />
                  <button type="submit">Sign Up</button>
                </form>
                <button className="toggle" onClick={() => setIsSignup(false)}>
                  Already have an account? Login
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
