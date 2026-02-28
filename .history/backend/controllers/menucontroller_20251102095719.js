import Menu from "../models/Menu.js";

export const getMenu = async (req, res) => {
  try {
    const menu = await Menu.find();
    res.json(menu);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch menu" });
  }
};

export const addMenuItem = async (req, res) => {
  try {
    const newItem = new Menu(req.body);
    await newItem.save();
    res.json(newItem);
  } catch (error) {
    res.status(500).json({ message: "Error adding menu item" });
  }
};

export const updateMenuItem = async (req, res) => {
  try {
    const updated = await Menu.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating menu item" });
  }
};
