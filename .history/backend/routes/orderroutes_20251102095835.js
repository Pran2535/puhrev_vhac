import express from "express";
import {
  placeOrder,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/ordercontroller.js";

const router = express.Router();

router.post("/", placeOrder);
router.get("/", getAllOrders);
router.patch("/:id", updateOrderStatus);

export default router;
