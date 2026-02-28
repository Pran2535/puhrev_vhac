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
    if (!studentId || !username || !email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // check existing
    const existing = await User.findOne({ $or: [{ studentId }, { email }] });
    if (existing)
      return res
        .status(409)
        .json({ message: "User already exists (studentId or email)" });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({
      studentId,
      username,
      email,
      password: hashed,
      roomNo,
      hostelNo,
      hostelId,
    });

    res.status(201).json({ message: "Signup successful", userId: user._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const login = async (req, res) => {
  try {
    const { studentId, password } = req.body;
    if (!studentId || !password)
      return res
        .status(400)
        .json({ message: "Provide studentId and password" });

    const user = await User.findOne({ studentId });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    // store refresh token
    user.refreshTokens.push(refreshToken);
    await user.save();

    // Send tokens (access token short-lived; refresh token long-lived)
    // Access token sent in body; refresh token set as httpOnly cookie is better.
    // Here we return both in JSON, but in production consider httpOnly cookie for refresh token.
    res.json({
      accessToken,
      refreshToken,
      user: {
        studentId: user.studentId,
        username: user.username,
        email: user.email,
        roomNo: user.roomNo,
        hostelNo: user.hostelNo,
        hostelId: user.hostelId,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const logout = async (req, res) => {
  try {
    // Expect refreshToken in body (or cookie)
    const { refreshToken } = req.body;
    if (!refreshToken)
      return res.status(400).json({ message: "No refresh token provided" });

    // Find user that has this refresh token and remove it
    const user = await User.findOne({ refreshTokens: refreshToken });
    if (!user) return res.status(200).json({ message: "Logged out" }); // already invalid

    user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
    await user.save();
    return res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken)
      return res.status(401).json({ message: "No refresh token" });

    // verify refresh token
    jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET,
      async (err, payload) => {
        if (err)
          return res.status(403).json({ message: "Invalid refresh token" });

        const userId = payload.id;
        const user = await User.findById(userId);
        if (!user) return res.status(403).json({ message: "User not found" });

        // ensure token is still stored (not logged out)
        if (!user.refreshTokens.includes(refreshToken)) {
          return res.status(403).json({ message: "Refresh token revoked" });
        }

        const accessToken = signAccessToken(user);
        res.json({ accessToken });
      }
    );
  } catch (err) {
    console.error(err);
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
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
