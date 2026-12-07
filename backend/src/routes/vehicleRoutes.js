import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  addVehicle,
  getMyVehicles,
  updateVehicle,
  deleteVehicle
} from "../controllers/vehicleController.js";

const router = express.Router();

router.post("/", protect, addVehicle);
router.get("/", protect, getMyVehicles);
router.put("/:id", protect, updateVehicle);
router.delete("/:id", protect, deleteVehicle);

export default router;