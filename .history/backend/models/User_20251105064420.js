// models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, unique: true }, // your "User ID"
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // hashed
    roomNo: { type: String },
    hostelNo: { type: String },
    hostelId: { type: String },
    refreshTokens: { type: [String], default: [] }, // to manage refresh tokens (logout)
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
