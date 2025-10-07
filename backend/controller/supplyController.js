import SupplyChain from "../models/SupplyChain.js";

// Get all supply chain records
export const getSupplyChains = async (req, res) => {
  try {
    const supplyChains = await SupplyChain.find();
    res.status(200).json(supplyChains);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Get a specific supply chain record by ID
export const getSupplyChainById = async (req, res) => {
  try {
    const supplyChain = await SupplyChain.findById(req.params.id);
    if (!supplyChain) return res.status(404).json({ message: "Supply chain record not found" });

    res.status(200).json(supplyChain);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Add a new supply chain record
export const addSupplyChain = async (req, res) => {
  try {
    const { crop, farmer, distributor, retailer, status, location } = req.body;

    const newSupplyChain = new SupplyChain({
      crop,
      farmer,
      distributor,
      retailer,
      status,
      location,
    });

    await newSupplyChain.save();
    res.status(201).json({ message: "Supply chain record added successfully", record: newSupplyChain });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Update supply chain record
export const updateSupplyChain = async (req, res) => {
  try {
    const updatedSupplyChain = await SupplyChain.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedSupplyChain) return res.status(404).json({ message: "Supply chain record not found" });

    res.status(200).json({ message: "Supply chain record updated successfully", record: updatedSupplyChain });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Delete supply chain record
export const deleteSupplyChain = async (req, res) => {
  try {
    const supplyChain = await SupplyChain.findByIdAndDelete(req.params.id);
    if (!supplyChain) return res.status(404).json({ message: "Supply chain record not found" });

    res.status(200).json({ message: "Supply chain record deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};
