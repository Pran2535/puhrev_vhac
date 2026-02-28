import express from "express";
import {
  placeOrder,
  getAllOrders,
  updateOrderStatus,
  sendBillsToCashier, // ✅ new
  getCashierBills, // ✅ new
} from "../controllers/ordercontroller.js";

const router = express.Router();

router.post("/", placeOrder);
router.get("/", getAllOrders);
router.patch("/:id", updateOrderStatus);

// 👇 Add these new routes
router.post("/sendToCashier", sendBillsToCashier);
router.get("/cashierBills", getCashierBills);

export default router;
