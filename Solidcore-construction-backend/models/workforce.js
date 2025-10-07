
import mongoose from "mongoose";

const workforceSchema = new mongoose.Schema({
  site: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "siteRegister",
    required: true
  },
  workforce: [
    {
      role: { type: String, required: true }, // e.g. Carpenter, Plumber
      workerAmount: { type: Number, required: true, min: 0 },
      durationWeeks: { type: Number, required: true, min: 0 },
      selected: { type: Boolean, default: false }
    }
  ],
  costPerWeek: {
    type: Number,
    required: true,
    min: 0
  },
  totalEstimatedCost: {
    type: Number,
    required: true,
    min: 0
  }
}, { timestamps: true });

const Workforce = mongoose.model("Workforce", workforceSchema);
export default Workforce;