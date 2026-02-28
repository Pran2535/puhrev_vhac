import mongoose from "mongoose";

const menuSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: {
    type: String,
    enum: ["breakfast", "lunch", "dinner", "snacks"],
    required: true,
  },
  available: { type: Boolean, default: true },
});

export default mongoose.model("Menu", menuSchema);
