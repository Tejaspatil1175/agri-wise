import Crop from "../models/Crop.js";

// Get all crops
export const getCrops = async (req, res) => {
  try {
    const crops = await Crop.find();
    res.status(200).json({ success: true, data: crops });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get crop by ID
export const getCropById = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) {
      return res.status(404).json({ success: false, message: "Crop not found" });
    }
    res.status(200).json({ success: true, data: crop });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create new crop
export const createCrop = async (req, res) => {
  try {
    const crop = await Crop.create(req.body);
    res.status(201).json({ success: true, data: crop });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update crop details
export const updateCrop = async (req, res) => {
  try {
    const updatedCrop = await Crop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedCrop) return res.status(404).json({ message: "Crop not found" });

    res.status(200).json({ message: "Crop updated successfully", crop: updatedCrop });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Delete crop
export const deleteCrop = async (req, res) => {
  try {
    const crop = await Crop.findByIdAndDelete(req.params.id);
    if (!crop) return res.status(404).json({ message: "Crop not found" });

    res.status(200).json({ message: "Crop deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};
