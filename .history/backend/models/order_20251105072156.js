import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  studentId: { type: String, required: true }, // ✅ Student ID mandatory
  username: { type: String, required: true },
  roomNo: { type: Number, required: true },
  items: [
    {
      name: String,
      quantity: Number,
      price: Number,
    },
  ],
  totalAmount: Number,
  status: {
    type: String,
    enum: ["Pending", "Confirmed", "Ready", "Delivered"],
    default: "Pending",
  },
  sentToCashier: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Order", orderSchema);
