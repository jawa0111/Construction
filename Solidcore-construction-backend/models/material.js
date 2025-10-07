import mongoose from "mongoose";

const materialManagementSchema = new mongoose.Schema({
  site: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "siteRegister",
    required: true
  },
  requiredMaterials: [
    {
      name: { type: String, required: true }, // e.g. Cement, Sand
      unit: { type: String, default: "U" },   // measurement unit
      quantity: { type: Number, required: true, min: 0 },
      selected: { type: Boolean, default: false }
    }
  ],
  additionalMaterials: [
    {
      name: { type: String, required: true }, // e.g. Paint, Tiles
      unit: { type: String, default: "U" },
      quantity: { type: Number, required: true, min: 0 },
      selected: { type: Boolean, default: false }
    }
  ],
  estimatedAverageCost: {
    type: Number,
    required: true,
    min: 0
  },
  notifications: {
    type: String,
    default: ""
  }
}, { timestamps: true });

const MaterialManagement = mongoose.model("MaterialManagement", materialManagementSchema);
export default MaterialManagement;
