import express from "express";
import {
  placeOrder,
  getStudentOrders,
  getAllOrders,
  updateOrderStatus,
  sendBillsToCashier,
  getCashierBills,
} from "../controllers/ordercontroller.js";

const router = express.Router();

// ✅ Place a new order (with studentId mandatory)
router.post("/", placeOrder); // Changed from "/orders" to "/"

// ✅ Get orders for a specific student (by studentId)
router.get("/student", getStudentOrders); // Changed from "/orders/student" to "/student"

// ✅ Send confirmed bills to cashier (BEFORE the main GET route)
router.post("/send-to-cashier", sendBillsToCashier);

// ✅ Get bills sent to cashier (BEFORE the main GET route)
router.get("/cashier-bills", getCashierBills);

// ✅ Get all orders (for cashier/admin)
router.get("/", getAllOrders); // Changed from "/orders" to "/"

// ✅ Update order status
router.put("/:id", updateOrderStatus); // Changed from "/orders/:id" to "/:id"

export default router;
