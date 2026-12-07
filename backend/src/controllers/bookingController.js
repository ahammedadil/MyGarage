import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Vehicle from "../models/Vehicle.js";
import User from "../User.js";

export const getMyAssignedBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      assignedMechanic: req.user.id
    })
      .populate("vehicle")
      .populate("customer", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const createBooking = async (req, res) => {
  try {
    const {
      vehicle,
      serviceType,
      bookingDate,
      problemDescription
    } = req.body;

    if (!vehicle || !serviceType || !bookingDate) {
      return res.status(400).json({
        success: false,
        message: "Vehicle, service type, and booking date are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(vehicle)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID"
      });
    }

    const parsedDate = new Date(bookingDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking date"
      });
    }

    const selectedVehicle = await Vehicle.findOne({
      _id: vehicle,
      owner: req.user.id
    });

    if (!selectedVehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found or does not belong to you"
      });
    }

    const booking = await Booking.create({
      customer: req.user.id,
      vehicle,
      serviceType,
      bookingDate: parsedDate,
      problemDescription
    });

    res.status(201).json({
      success: true,
      message: "Service booked successfully",
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    let filter = { customer: req.user.id };

    if (req.user.role === "admin" || req.user.role === "receptionist") {
      filter = {};
    } else if (req.user.role === "mechanic") {
      filter = { assignedMechanic: req.user.id };
    }

    const bookings = await Booking.find(filter)
      .populate("vehicle")
      .populate("customer", "name email phone")
      .populate("assignedMechanic", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getBookingById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }

    const booking = await Booking.findById(req.params.id)
      .populate("vehicle")
      .populate("customer", "name email phone")
      .populate("assignedMechanic", "name email phone");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    if (
      req.user.role === "customer" &&
      booking.customer?._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this booking"
      });
    }

    if (
      req.user.role === "mechanic" &&
      booking.assignedMechanic?._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this booking"
      });
    }

    res.status(200).json({
      success: true,
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const assignMechanic = async (req, res) => {
  try {
    const { id } = req.params;
    const { mechanicId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }

    if (!mechanicId || !mongoose.Types.ObjectId.isValid(mechanicId)) {
      return res.status(400).json({
        success: false,
        message: "Valid mechanicId is required"
      });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    if (["completed", "cancelled"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot assign mechanic to a ${booking.status} booking`
      });
    }

    const mechanic = await User.findById(mechanicId).select("-password");
    if (!mechanic) {
      return res.status(404).json({
        success: false,
        message: "Mechanic not found"
      });
    }

    if (mechanic.role !== "mechanic") {
      return res.status(400).json({
        success: false,
        message: "Selected user is not a mechanic"
      });
    }

    if (!mechanic.isActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot assign an inactive mechanic"
      });
    }

    booking.assignedMechanic = mechanic._id;
    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate("vehicle")
      .populate("customer", "name email phone")
      .populate("assignedMechanic", "name email phone role");

    res.status(200).json({
      success: true,
      message: "Mechanic assigned successfully",
      booking: updatedBooking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }

    const allowedStatuses = [
      "confirmed",
      "in-progress",
      "completed",
      "cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status"
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    if (req.user.role === "mechanic") {
      if (
        !booking.assignedMechanic ||
        booking.assignedMechanic.toString() !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only update bookings assigned to you"
        });
      }

      if (!["in-progress", "completed"].includes(status)) {
        return res.status(403).json({
          success: false,
          message: "Mechanics can only update status to in-progress or completed"
        });
      }
    }

    booking.status = status;
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const cancelMyBooking = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }

    const booking = await Booking.findOne({
      _id: req.params.id,
      customer: req.user.id
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be cancelled"
      });
    }

    booking.status = "cancelled";
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const notifyCustomer = async (req, res) => {
  try {
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Notification message is required"
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    if (
      req.user.role === "mechanic" &&
      (!booking.assignedMechanic ||
        booking.assignedMechanic.toString() !== req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only notify customers for bookings assigned to you"
      });
    }

    booking.customerNotifications.push({
      message: message.trim(),
      sentBy: req.user.id,
      sentByRole: req.user.role,
      sentAt: new Date()
    });

    await booking.save();

    res.status(200).json({
      success: true,
      message: "Customer notified successfully",
      booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
