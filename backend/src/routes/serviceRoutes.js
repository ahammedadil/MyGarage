import express from "express";
import protect from "../middleware/authMiddleware.js";
import allowRoles from "../middleware/roleMiddleware.js";
import {
  getServices,
  createService,
  updateService,
  deleteService
} from "../controllers/serviceController.js";

const router = express.Router();

router.get("/", getServices);
router.post("/", protect, allowRoles("admin"), createService);
router.patch("/:id", protect, allowRoles("admin"), updateService);
router.delete("/:id", protect, allowRoles("admin"), deleteService);

export default router;
