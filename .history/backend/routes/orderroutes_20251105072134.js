import express from "express";
import {
  placeOrder,
  getStudentOrders,
  getAllOrders,
  updateOrderStatus,
  sendBillsToCashier,
  getCashierBills,
} from "../controllers/orderController.js";

const router = express.Router();

// ✅ Place a new order (with studentId mandatory)
router.post("/orders", placeOrder);

// ✅ Get orders for a specific student (by studentId)
router.get("/orders/student", getStudentOrders);

// ✅ Get all orders (for cashier/admin)
router.get("/orders", getAllOrders);

// ✅ Update order status
router.put("/orders/:id", updateOrderStatus);

// ✅ Send confirmed bills to cashier
router.post("/orders/send-to-cashier", sendBillsToCashier);

// ✅ Get bills sent to cashier
router.get("/orders/cashier-bills", getCashierBills);

export default router;
