import express from "express";
import rateLimit from "express-rate-limit";
import protect from "../middleware/authMiddleware.js";
import allowRoles from "../middleware/roleMiddleware.js";
import {
  serviceAdvisor,
  maintenanceRecommendations,
  serviceChat,
  adminAssistant
} from "../controllers/aiController.js";

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many AI requests. Please wait a few minutes and try again."
  }
});

const router = express.Router();

router.use(aiLimiter);

router.post(
  "/service-advisor",
  protect,
  allowRoles("customer", "admin"),
  serviceAdvisor
);

router.get(
  "/maintenance-recommendations",
  protect,
  allowRoles("customer", "admin"),
  maintenanceRecommendations
);

router.post("/chat", protect, serviceChat);

router.post(
  "/admin-assistant",
  protect,
  allowRoles("admin"),
  adminAssistant
);

export default router;
