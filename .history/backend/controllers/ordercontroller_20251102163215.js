import Order from "../models/order.js";

export const placeOrder = async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Error placing order" });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(order);
  } catch (error) {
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
    });
    res.json(bills);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching cashier bills" });
  }
};
