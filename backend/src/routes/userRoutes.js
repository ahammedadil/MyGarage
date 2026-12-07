
import express from "express";
import protect from "../middleware/authMiddleware.js";
import allowRoles from "../middleware/roleMiddleware.js";

import {
  getMyProfile,
  createStaff,
  getAllStaff,
  updateStaffStatus
} from "../controllers/userController.js";

const router = express.Router();

// Logged-in user's profile
router.get("/me", protect, getMyProfile);

// Admin-only staff management
router.post("/staff", protect, allowRoles("admin"), createStaff);
router.get("/staff", protect, allowRoles("admin"), getAllStaff);
router.patch(
  "/staff/:id/status",
  protect,
  allowRoles("admin"),
  updateStaffStatus
);

export default router;
