import mongoose from "mongoose";

const cropSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Crop name is required"],
    },
    type: {
      type: String,
      required: [true, "Crop type is required"],
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    plantingDate: {
      type: Date,
      required: [true, "Planting date is required"],
    },
    expectedHarvestDate: {
      type: Date,
      required: [true, "Expected harvest date is required"],
    },
    quantity: {
      type: Number,
      required: [true, "Crop quantity is required"],
    },
    pricePerUnit: {
      type: Number,
      required: [true, "Price per unit is required"],
    },
    diseaseStatus: {
      type: String,
      enum: ["Healthy", "Infected", "Diagnosed"],
      default: "Healthy",
    },
    imageUrl: {
      type: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const Crop = mongoose.model("Crop", cropSchema);
export default Crop;
