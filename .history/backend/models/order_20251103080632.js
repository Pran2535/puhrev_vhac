import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  username: { type: String, required: true },
  roomNo: { type: Number, required: true }, // ✅ Room number added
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
  sentToCashier: { type: Boolean, default: false }, // ✅ new field
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Order", orderSchema);
