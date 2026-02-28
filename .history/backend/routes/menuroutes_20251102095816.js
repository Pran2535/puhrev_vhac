import express from "express";
import {
  getMenu,
  addMenuItem,
  updateMenuItem,
} from "../controllers/menucontroller.js";

const router = express.Router();

router.get("/", getMenu);
router.post("/", addMenuItem);
router.patch("/:id", updateMenuItem);

export default router;
