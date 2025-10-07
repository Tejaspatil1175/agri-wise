import mongoose from "mongoose";

const supplyChainSchema = new mongoose.Schema(
  {
    crop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Crop",
      required: [true, "Crop reference is required"],
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Farmer reference is required"],
    },
    distributor: {
      type: String,
      required: [true, "Distributor details are required"],
    },
    retailer: {
      type: String,
      required: [true, "Retailer details are required"],
    },
    status: {
      type: String,
      enum: ["Harvested", "In Transit", "Delivered"],
      default: "Harvested",
    },
    estimatedDeliveryDate: {
      type: Date,
      required: [true, "Estimated delivery date is required"],
    },
    location: {
      type: String,
      required: [true, "Current location is required"],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const SupplyChain = mongoose.model("SupplyChain", supplyChainSchema);
export default SupplyChain;
