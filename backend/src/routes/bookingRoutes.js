
import express from "express";
import protect from "../middleware/authMiddleware.js";
import allowRoles from "../middleware/roleMiddleware.js";

import {
  createBooking,
  getMyBookings,
  getBookingById,
  getMyAssignedBookings,
  assignMechanic,
  updateBookingStatus,
  cancelMyBooking,
  notifyCustomer
} from "../controllers/bookingController.js";

const router = express.Router();

// Customer: create a booking
router.post("/", protect, createBooking);

// Customer: view own bookings; Admin/Receptionist: view all bookings; Mechanic: view assigned bookings
router.get("/", protect, getMyBookings);

// Mechanic: view bookings assigned to them
router.get(
  "/my-assigned",
  protect,
  allowRoles("mechanic"),
  getMyAssignedBookings
);

// View single booking details (customer own, mechanic assigned, admin/receptionist any)
router.get("/:id", protect, getBookingById);

// Admin: assign booking to a mechanic
router.patch(
  "/:id/assign",
  protect,
  allowRoles("admin"),
  assignMechanic
);

// Admin, receptionist, mechanic: update booking status
router.patch(
  "/:id/status",
  protect,
  allowRoles("admin", "receptionist", "mechanic"),
  updateBookingStatus
);

// Admin, receptionist, mechanic: send custom notification message to customer
router.post(
  "/:id/notify",
  protect,
  allowRoles("admin", "receptionist", "mechanic"),
  notifyCustomer
);

// Customer: cancel their own booking
router.patch("/:id/cancel", protect, cancelMyBooking);

export default router;
