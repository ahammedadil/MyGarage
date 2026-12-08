import mongoose from "mongoose";
import User from "../User.js";
import Vehicle from "../models/Vehicle.js";
import Booking from "../models/Booking.js";
import ServiceItem from "../models/ServiceItem.js";
import { ensureDefaultServicesSeeded } from "./serviceController.js";
import {
  runServiceAdvisor,
  runMaintenanceRecommendations,
  runServiceChat,
  runAdminAssistant
} from "../services/aiService.js";

function getAiErrorResponse(error, fallback) {
  const msg = String(error?.message || "");
  if (error?.statusCode === 503 || error?.statusCode === 504) {
    return { status: error.statusCode, message: msg };
  }
  if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "AI rate limit reached. Please wait a moment and try again."
    };
  }
  if (msg.includes("API_KEY_INVALID") || msg.includes("401") || msg.includes("403")) {
    return {
      status: 503,
      message: "AI service API key is invalid or missing permissions."
    };
  }
  return { status: error?.statusCode || 500, message: fallback };
}

export const serviceAdvisor = async (req, res) => {
  try {
    const { vehicleId, problemDescription, followUpHistory } = req.body;

    if (!vehicleId || !mongoose.Types.ObjectId.isValid(vehicleId)) {
      return res.status(400).json({
        success: false,
        message: "Valid vehicleId is required"
      });
    }

    if (
      !problemDescription ||
      typeof problemDescription !== "string" ||
      !problemDescription.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please describe your vehicle problem"
      });
    }

    const sanitizedProblem = problemDescription.trim().slice(0, 1500);

    const vehicleFilter =
      req.user.role === "admin"
        ? { _id: vehicleId }
        : { _id: vehicleId, owner: req.user.id };

    const vehicle = await Vehicle.findOne(vehicleFilter);
    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found or does not belong to you"
      });
    }

    await ensureDefaultServicesSeeded();
    const activeServices = await ServiceItem.find({ isActive: true }).sort({
      category: 1,
      name: 1
    });

    if (activeServices.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No active workshop services are currently configured"
      });
    }

    const advice = await runServiceAdvisor({
      vehicle,
      problemDescription: sanitizedProblem,
      followUpHistory: Array.isArray(followUpHistory) ? followUpHistory : [],
      activeServices
    });

    const bookingDraft = {
      vehicle: vehicle._id,
      vehicleLabel: `${vehicle.make} ${vehicle.model} (${vehicle.registrationNumber})`,
      serviceType: advice.recommendedService,
      recommendedCategory: advice.recommendedCategory,
      reportedProblem: sanitizedProblem,
      aiSummary: advice.symptomSummary,
      suggestedBookingNotes: advice.suggestedBookingNotes
    };

    res.status(200).json({
      success: true,
      advice,
      bookingDraft
    });
  } catch (error) {
    console.error("AI Service Advisor error:", error.message);
    const errRes = getAiErrorResponse(
      error,
      "Unable to analyze vehicle problem right now. Please try again."
    );
    res.status(errRes.status).json({
      success: false,
      message: errRes.message
    });
  }
};

export const maintenanceRecommendations = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ owner: req.user.id }).sort({
      createdAt: -1
    });

    if (vehicles.length === 0) {
      return res.status(200).json({
        success: true,
        recommendations: {
          summary: "Add a vehicle to receive tailored maintenance reminders.",
          missingInfo: ["Registered vehicle details"],
          recommendations: []
        }
      });
    }

    const bookings = await Booking.find({ customer: req.user.id })
      .sort({ bookingDate: -1 })
      .limit(10);

    await ensureDefaultServicesSeeded();
    const activeServices = await ServiceItem.find({ isActive: true }).sort({
      category: 1,
      name: 1
    });

    const mileage = req.query.mileage ? String(req.query.mileage).slice(0, 20) : "";
    const lastServiceDate = req.query.lastServiceDate
      ? String(req.query.lastServiceDate).slice(0, 30)
      : "";

    const recommendations = await runMaintenanceRecommendations({
      vehicles,
      bookings,
      activeServices,
      mileage,
      lastServiceDate
    });

    res.status(200).json({
      success: true,
      recommendations
    });
  } catch (error) {
    console.error("Maintenance AI error:", error.message);
    const errRes = getAiErrorResponse(
      error,
      "Unable to generate maintenance recommendations right now."
    );
    res.status(errRes.status).json({
      success: false,
      message: errRes.message
    });
  }
};

export const serviceChat = async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required"
      });
    }

    await ensureDefaultServicesSeeded();
    const activeServices = await ServiceItem.find({ isActive: true }).sort({
      category: 1,
      name: 1
    });

    const userBookings =
      req.user.role === "customer"
        ? await Booking.find({ customer: req.user.id })
            .populate("vehicle", "make model registrationNumber")
            .sort({ createdAt: -1 })
            .limit(6)
        : [];

    const reply = await runServiceChat({
      message: message.trim().slice(0, 1000),
      history: Array.isArray(history) ? history : [],
      activeServices,
      userBookings,
      userRole: req.user.role
    });

    res.status(200).json({
      success: true,
      reply
    });
  } catch (error) {
    console.error("AI Chat error:", error.message);
    const errRes = getAiErrorResponse(
      error,
      "Unable to answer right now. Please try again."
    );
    res.status(errRes.status).json({
      success: false,
      message: errRes.message
    });
  }
};

export const adminAssistant = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question is required"
      });
    }

    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    const [allBookings, mechanics] = await Promise.all([
      Booking.find({})
        .populate("customer", "name email")
        .populate("vehicle", "make model registrationNumber")
        .populate("assignedMechanic", "name email")
        .sort({ createdAt: -1 }),
      User.find({ role: "mechanic" }).select("name email isActive")
    ]);

    const todaysBookings = allBookings.filter(
      (b) => b.bookingDate >= startOfToday && b.bookingDate < endOfToday
    );
    const pendingToday = todaysBookings.filter((b) => b.status === "pending");
    const allPending = allBookings.filter((b) => b.status === "pending");
    const inProgress = allBookings.filter((b) => b.status === "in-progress");
    const unassignedActive = allBookings.filter(
      (b) =>
        !b.assignedMechanic &&
        !["completed", "cancelled"].includes(b.status)
    );
    const completedThisWeek = allBookings.filter(
      (b) => b.status === "completed" && b.updatedAt >= startOfWeek
    );

    const workloadMap = {};
    mechanics.forEach((m) => {
      workloadMap[m._id.toString()] = {
        name: m.name,
        email: m.email,
        isActive: m.isActive,
        totalAssigned: 0,
        activeAssigned: 0
      };
    });
    allBookings.forEach((b) => {
      const mId = b.assignedMechanic?._id?.toString();
      if (mId && workloadMap[mId]) {
        workloadMap[mId].totalAssigned += 1;
        if (!["completed", "cancelled"].includes(b.status)) {
          workloadMap[mId].activeAssigned += 1;
        }
      }
    });

    const summarize = (b) => ({
      id: b._id,
      serviceType: b.serviceType,
      status: b.status,
      bookingDate: b.bookingDate,
      customer: b.customer?.name || "Customer",
      vehicle: b.vehicle
        ? `${b.vehicle.make} ${b.vehicle.model} (${b.vehicle.registrationNumber})`
        : "Vehicle",
      assignedMechanic: b.assignedMechanic?.name || "Unassigned"
    });

    const metrics = {
      generatedAt: now.toISOString(),
      totals: {
        allBookings: allBookings.length,
        pendingTotal: allPending.length,
        pendingToday: pendingToday.length,
        todaysBookings: todaysBookings.length,
        inProgress: inProgress.length,
        unassignedActive: unassignedActive.length,
        completedThisWeek: completedThisWeek.length
      },
      todaysBookingsList: todaysBookings.slice(0, 15).map(summarize),
      inProgressList: inProgress.slice(0, 15).map(summarize),
      unassignedActiveList: unassignedActive.slice(0, 15).map(summarize),
      completedThisWeekList: completedThisWeek.slice(0, 15).map(summarize),
      mechanicWorkload: Object.values(workloadMap)
    };

    const answer = await runAdminAssistant({
      question: question.trim().slice(0, 1000),
      metrics
    });

    res.status(200).json({
      success: true,
      answer,
      metricsSummary: metrics.totals
    });
  } catch (error) {
    console.error("Admin AI error:", error.message);
    const errRes = getAiErrorResponse(
      error,
      "Unable to query workshop assistant right now."
    );
    res.status(errRes.status).json({
      success: false,
      message: errRes.message
    });
  }
};
