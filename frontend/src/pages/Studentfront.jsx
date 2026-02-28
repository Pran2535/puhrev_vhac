import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FrontPage.css";

export default function StudentFrontPage() {
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const userid = formData.get("userid");
    const password = formData.get("password");

    if (!userid || !password) {
      alert("Please fill all fields!");
      return;
    }

    try {
      setLoading(true);
      
      // Check if userid is email or studentId
      const isEmail = userid.includes("@");
      const payload = isEmail 
        ? { email: userid, password } 
        : { studentId: userid, password };

      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      
      if (!res.ok) {
        alert(data.message || "Login failed");
        setLoading(false);
        return;
      }

      // Save tokens and user info
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("studentId", data.user.studentId);
      localStorage.setItem("user", JSON.stringify(data.user));

      alert("✅ Login successful!");
      navigate("/student/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      alert("❌ Server error during login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Signup
  const handleSignup = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const username = formData.get("username");
    const email = formData.get("email");
    const password = formData.get("password");
    const studentId = formData.get("studentId");
    const roomNo = formData.get("roomNo");
    const hostelNo = formData.get("hostelNo");
    const hostelId = formData.get("hostelId");

    // Validate required fields
    if (!studentId || !username || !email || !password) {
      alert("Please fill all required fields!");
      return;
    }

    const payload = {
      studentId,
      username,
      email,
      password,
      roomNo,
      hostelNo,
      hostelId,
    };

    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      
      if (!res.ok) {
        alert(result.message || "Signup failed");
        setLoading(false);
        return;
      }

      alert("✅ Signup successful! Please login.");
      setIsSignup(false);
    } catch (err) {
      console.error("Signup error:", err);
      alert("❌ Server error during signup. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="frontpage-container">
      <div className="glass-card">
        <h1 className="title">PUHREV STUDENT PORTAL</h1>
        <div className="content">
          <div className="notices">
            <h2>📢 Student Notices</h2>
            <div className="notice">
              <span className="date">
                Nov <b>05</b>
              </span>
              <span className="text">Meal schedule updated</span>
            </div>
            <div className="notice">
              <span className="date">
                Oct <b>28</b>
              </span>
              <span className="text">Hostel fee due reminder</span>
            </div>
            <a href="#" className="view-all">
              View all updates
            </a>
          </div>

          <div className="auth-box">
            {!isSignup ? (
              <div className="signin">
                <h2>Student Login</h2>
                <form onSubmit={handleLogin}>
                  <input
                    type="text"
                    name="userid"
                    placeholder="Student ID or Email"
                    required
                  />
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    required
                  />
                  <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                  </button>
                </form>
                <a href="#" className="forgot">
                  Forgot Password?
                </a>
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
                    name="studentId"
                    placeholder="Student ID (e.g., STU001)"
                    required
                  />
                  <input
                    type="text"
                    name="username"
                    placeholder="Full Name"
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
                    placeholder="Password (min 6 characters)"
                    minLength="6"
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
                  <button type="submit" disabled={loading}>
                    {loading ? "Signing up..." : "Sign Up"}
                  </button>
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