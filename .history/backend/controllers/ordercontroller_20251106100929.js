import Order from "../models/order.js";

// ✅ Place order - now supports orderType (mess / canteen)
export const placeOrder = async (req, res) => {
  try {
    const { studentId, username, roomNo, items, totalAmount, orderType } =
      req.body;

    // Validation
    if (!studentId) {
      return res.status(400).json({ message: "Student ID is required" });
    }
    if (!username || !roomNo || !items || !totalAmount || !orderType) {
      return res
        .status(400)
        .json({ message: "All fields are required (including orderType)" });
    }

    const order = new Order(req.body);
    await order.save();
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error placing order" });
  }
};

// ✅ Get orders by studentId (with optional type filter)
export const getStudentOrders = async (req, res) => {
  try {
    const { studentId, orderType } = req.query;

    if (!studentId) {
      return res.status(400).json({ message: "Student ID is required" });
    }

    const filter = { studentId };
    if (orderType) filter.orderType = orderType;

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching student orders" });
  }
};

// ✅ Generic fetch for admin/cashier/mess/canteen dashboard
export const getAllOrders = async (req, res) => {
  try {
    const { status, orderType } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (orderType) filter.orderType = orderType;

    const orders = await Order.find(filter).sort({ createdAt: -1 });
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
    const { orderType } = req.body; // ✅ send from frontend (mess/canteen)
    if (!orderType) {
      return res.status(400).json({ message: "orderType is required" });
    }

    const result = await Order.updateMany(
      { status: "Confirmed", sentToCashier: false, orderType },
      { $set: { sentToCashier: true } }
    );

    res.json({
      success: true,
      message: `${result.modifiedCount} ${orderType} bills sent to cashier.`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error sending bills to cashier" });
  }
};

// ✅ Fetch only those bills that are sent to cashier (by type)
export const getCashierBills = async (req, res) => {
  try {
    const { orderType } = req.query;
    if (!orderType) {
      return res.status(400).json({ message: "orderType is required" });
    }

    const bills = await Order.find({
      status: "Confirmed",
      sentToCashier: true,
      orderType,
    }).sort({ createdAt: -1 });

    res.json(bills);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching cashier bills" });
  }
};
