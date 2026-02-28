// controllers/authController.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const signAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, studentId: user.studentId, email: user.email },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "15m" }
  );
};

const signRefreshToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d",
  });
};

export const signup = async (req, res) => {
  try {
    const { studentId, username, email, password, roomNo, hostelNo, hostelId } =
      req.body;

    // Validate required fields
    if (!studentId || !username || !email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Check existing user
    const existing = await User.findOne({ $or: [{ studentId }, { email }] });
    if (existing) {
      return res.status(409).json({
        message: "User already exists with this Student ID or Email",
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      studentId,
      username,
      email,
      password: hashed,
      roomNo: roomNo || "",
      hostelNo: hostelNo || "",
      hostelId: hostelId || "",
    });

    res.status(201).json({
      message: "Signup successful",
      userId: user._id,
      studentId: user.studentId,
    });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error during signup" });
  }
};

export const login = async (req, res) => {
  try {
    const { studentId, email, password } = req.body;

    // Validate input
    if ((!studentId && !email) || !password) {
      return res.status(400).json({
        message: "Please provide Student ID/Email and Password",
      });
    }

    // Find user by studentId or email
    const user = await User.findOne({
      $or: [{ studentId: studentId || "" }, { email: email || "" }],
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials. User not found.",
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid credentials. Wrong password.",
      });
    }

    // Generate tokens
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    // Store refresh token
    user.refreshTokens.push(refreshToken);
    await user.save();

    // Send response
    res.json({
      message: "Login successful",
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        studentId: user.studentId,
        username: user.username,
        email: user.email,
        roomNo: user.roomNo,
        hostelNo: user.hostelNo,
        hostelId: user.hostelId,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error during login" });
  }
};

export const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: "No refresh token provided" });
    }

    // Find user and remove refresh token
    const user = await User.findOne({ refreshTokens: refreshToken });

    if (!user) {
      return res.status(200).json({ message: "Already logged out" });
    }

    user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
    await user.save();

    return res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error("Logout error:", err);
    res.status(500).json({ message: "Server error during logout" });
  }
};

export const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ message: "No refresh token provided" });
    }

    // Verify refresh token
    jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET,
      async (err, payload) => {
        if (err) {
          return res.status(403).json({ message: "Invalid refresh token" });
        }

        const userId = payload.id;
        const user = await User.findById(userId);

        if (!user) {
          return res.status(403).json({ message: "User not found" });
        }

        // Check if token is still stored
        if (!user.refreshTokens.includes(refreshToken)) {
          return res.status(403).json({ message: "Refresh token revoked" });
        }

        const accessToken = signAccessToken(user);
        res.json({ accessToken });
      }
    );
  } catch (err) {
    console.error("Refresh token error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMe = async (req, res) => {
  try {
    // auth middleware sets req.user
    const uid = req.user.id;
    const user = await User.findById(uid).select(
      "-password -refreshTokens -__v"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user });
  } catch (err) {
    console.error("Get me error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
