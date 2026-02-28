// index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import menuRoutes from "./routes/menuroutes.js";
import orderRoutes from "./routes/orderroutes.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Connect to DB
connectDB();

// API routes
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
// ✅ Changed from "/api/orders" to "/api"
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Mess & Canteen Backend Running ✅");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
