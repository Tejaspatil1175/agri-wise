import MarketTrend from "../models/MarketTrend.js";

// Get all market trends
export const getMarketTrends = async (req, res) => {
  try {
    const trends = await MarketTrend.find();
    res.status(200).json(trends);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Get market trend by ID
export const getMarketTrendById = async (req, res) => {
  try {
    const trend = await MarketTrend.findById(req.params.id);
    if (!trend) return res.status(404).json({ message: "Market trend not found" });

    res.status(200).json(trend);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Add a new market trend
export const addMarketTrend = async (req, res) => {
  try {
    const { crop, price, demand, supply, region } = req.body;

    const newTrend = new MarketTrend({
      crop,
      price,
      demand,
      supply,
      region,
    });

    await newTrend.save();
    res.status(201).json({ message: "Market trend added successfully", trend: newTrend });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Update market trend
export const updateMarketTrend = async (req, res) => {
  try {
    const updatedTrend = await MarketTrend.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedTrend) return res.status(404).json({ message: "Market trend not found" });

    res.status(200).json({ message: "Market trend updated successfully", trend: updatedTrend });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Delete market trend
export const deleteMarketTrend = async (req, res) => {
  try {
    const trend = await MarketTrend.findByIdAndDelete(req.params.id);
    if (!trend) return res.status(404).json({ message: "Market trend not found" });

    res.status(200).json({ message: "Market trend deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};
