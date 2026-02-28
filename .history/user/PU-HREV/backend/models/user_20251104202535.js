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

// ✅ Pre-save middleware — hash password before saving (only if modified)
UserSchema.pre("save", async function (next) {
  try {
    if (!this.isModified("password")) return next(); // skip if password not changed
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// ✅ Compare password method (used in login)
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", UserSchema);
module.exports = User;
