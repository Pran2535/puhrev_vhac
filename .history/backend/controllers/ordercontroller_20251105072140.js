import Order from "../models/order.js";

// ✅ Place order - studentId mandatory
export const placeOrder = async (req, res) => {
  try {
    const { studentId, username, roomNo, items, totalAmount } = req.body;

    // Validation
    if (!studentId) {
      return res.status(400).json({ message: "Student ID is required" });
    }
    if (!username || !roomNo || !items || !totalAmount) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const order = new Order(req.body);
    await order.save();
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error placing order" });
  }
};

// ✅ Get orders by studentId (for students to view their own orders)
export const getStudentOrders = async (req, res) => {
  try {
    const { studentId } = req.query;

    if (!studentId) {
      return res.status(400).json({ message: "Student ID is required" });
    }

    const orders = await Order.find({ studentId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching student orders" });
  }
};

// ✅ Get all orders (for mess cashier/admin to view all bills)
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching orders" });
  }
};

// ✅ Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating order status" });
  }
};

// ✅ Send confirmed bills to cashier
export const sendBillsToCashier = async (req, res) => {
  try {
    const result = await Order.updateMany(
      { status: "Confirmed", sentToCashier: false },
      { $set: { sentToCashier: true } }
    );
    res.json({
      success: true,
      message: `${result.modifiedCount} bills sent to cashier.`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error sending bills to cashier" });
  }
};

// ✅ Fetch only those bills that are sent to cashier
export const getCashierBills = async (req, res) => {
  try {
    const bills = await Order.find({
      status: "Confirmed",
      sentToCashier: true,
    }).sort({ createdAt: -1 });
    res.json(bills);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching cashier bills" });
  }
};
