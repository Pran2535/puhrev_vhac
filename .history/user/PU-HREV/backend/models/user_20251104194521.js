const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    rollNo: { type: String, required: true },
    hostelId: { type: String, required: true },
    role: {
      type: String,
      enum: ["student", "canteenAdmin", "messAdmin", "cashierAdmin"],
      required: true,
    },
    password: { type: String, required: true },
    profileImage: { type: String },
  },
  { timestamps: true }
);

const User = mongoose.model("User", UserSchema);

module.exports = User;
