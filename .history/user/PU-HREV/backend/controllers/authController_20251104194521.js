const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.js");
const sendEmail = require("../utils/sendEmail");

// User Signup
const signup = async (req, res) => {
  const { name, email, phone, rollNo, hostelId, password, role } = req.body;

  if (!name || !email || !phone || !rollNo || !hostelId || !password || !role) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const userExists = await User.findOne({ email });
    if (userExists)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email,
      phone,
      rollNo,
      hostelId,
      role,
      password: hashedPassword,
    });

    await user.save();

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    // Optional email sending
    try {
      await sendEmail(
        email,
        "Welcome to the Hostel Management System",
        "You have successfully signed up!"
      );
    } catch (err) {
      console.error("Error sending email:", err.message);
    }

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// User Login
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Logout
const logoutUser = async (req, res) => {
  try {
    return res.status(200).json({
      message: "Logout successful. Clear the token on the client side.",
    });
  } catch (error) {
    res.status(500).json({ message: "Logout failed. Try again later.", error });
  }
};

module.exports = {
  signup,
  login,
  logoutUser,
};
