
import mongoose from "mongoose";
import Vehicle from "../models/Vehicle.js";

export const addVehicle = async (req, res) => {
  try {
    const {
      make,
      model,
      year,
      registrationNumber,
      fuelType
    } = req.body;

    if (
      !make ||
      !model ||
      !year ||
      !registrationNumber ||
      !fuelType
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all vehicle details"
      });
    }

    const vehicle = await Vehicle.create({
      owner: req.user.id,
      make,
      model,
      year,
      registrationNumber,
      fuelType
    });

    res.status(201).json({
      success: true,
      message: "Vehicle added successfully",
      vehicle
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This registration number is already registered"
      });
    }

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getMyVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({
      owner: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: vehicles.length,
      vehicles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const updateVehicle = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID"
      });
    }

    const { make, model, year, registrationNumber, fuelType } = req.body;
    const updates = {};
    if (make !== undefined) updates.make = make;
    if (model !== undefined) updates.model = model;
    if (year !== undefined) updates.year = year;
    if (registrationNumber !== undefined) updates.registrationNumber = registrationNumber;
    if (fuelType !== undefined) updates.fuelType = fuelType;

    const vehicle = await Vehicle.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Vehicle updated successfully",
      vehicle
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This registration number is already registered"
      });
    }

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const deleteVehicle = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid vehicle ID"
      });
    }

    const vehicle = await Vehicle.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Vehicle deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};