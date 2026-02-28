// routes/authRoutes.js
import express from "express";
import {
  signup,
  login,
  logout,
  refreshAccessToken,
  getMe,
} from "../controllers/authcontroller.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout); // expects { refreshToken }
router.post("/refresh", refreshAccessToken); // expects { refreshToken }
router.get("/me", protect, getMe);

export default router;
