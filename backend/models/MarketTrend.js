import mongoose from "mongoose";

const marketTrendSchema = new mongoose.Schema(
  {
    cropName: {
      type: String,
      required: [true, "Crop name is required"],
    },
    averagePrice: {
      type: Number,
      required: [true, "Average price is required"],
    },
    demandLevel: {
      type: String,
      enum: ["Low", "Moderate", "High"],
      required: [true, "Demand level is required"],
    },
    region: {
      type: String,
      required: [true, "Region is required"],
    },
    trendAnalysis: {
      type: String,
      required: [true, "Trend analysis data is required"],
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const MarketTrend = mongoose.model("MarketTrend", marketTrendSchema);
export default MarketTrend;
