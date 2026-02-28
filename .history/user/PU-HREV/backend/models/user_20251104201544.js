const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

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
    profileImage: { type: String, default: "" },
  },
  { timestamps: true }
);

// ✅ Pre-save middleware — hash password before saving
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next(); // agar password change nahi hua, skip kar
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ✅ Method to compare password on login
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", UserSchema);
module.exports = User;
