import mongoose from "mongoose";
import ServiceItem from "../models/ServiceItem.js";
import { DEFAULT_SERVICES } from "../data/defaultServices.js";

export const ensureDefaultServicesSeeded = async () => {
  const count = await ServiceItem.countDocuments();
  if (count === 0) {
    await ServiceItem.insertMany(
      DEFAULT_SERVICES.map((s) => ({
        name: s.name,
        category: s.category,
        description: "",
        isActive: true
      }))
    );
  }
};

export const getServices = async (req, res) => {
  try {
    await ensureDefaultServicesSeeded();
    const includeInactive = req.query.all === "true";
    const filter = includeInactive ? {} : { isActive: true };

    const services = await ServiceItem.find(filter).sort({
      category: 1,
      name: 1
    });

    res.status(200).json({
      success: true,
      count: services.length,
      services
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const createService = async (req, res) => {
  try {
    const { name, category, description, isActive } = req.body;

    if (!name || !category) {
      return res.status(400).json({
        success: false,
        message: "Service name and category are required"
      });
    }

    const service = await ServiceItem.create({
      name: name.trim(),
      category: category.trim(),
      description: description?.trim() || "",
      isActive: typeof isActive === "boolean" ? isActive : true
    });

    res.status(201).json({
      success: true,
      message: "Service added to catalog",
      service
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A service with this name already exists"
      });
    }
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const updateService = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID"
      });
    }

    const { name, category, description, isActive } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (category !== undefined) updates.category = category.trim();
    if (description !== undefined) updates.description = description.trim();
    if (typeof isActive === "boolean") updates.isActive = isActive;

    const service = await ServiceItem.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Service updated",
      service
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A service with this name already exists"
      });
    }
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const deleteService = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID"
      });
    }

    const service = await ServiceItem.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Service deleted"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
