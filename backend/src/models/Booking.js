
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true
    },
    assignedMechanic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    

    serviceType: {
      type: String,
      required: true,
      trim: true
    },

    bookingDate: {
      type: Date,
      required: true
    },

    problemDescription: {
      type: String,
      trim: true,
      default: ""
    },

    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "in-progress",
        "completed",
        "cancelled"
      ],
      default: "pending"
    },

    customerNotifications: [
      {
        message: {
          type: String,
          required: true,
          trim: true
        },
        sentBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true
        },
        sentByRole: {
          type: String,
          required: true
        },
        sentAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  { timestamps: true }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
