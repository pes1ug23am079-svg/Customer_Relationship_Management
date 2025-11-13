const mongoose = require("mongoose");

const OpportunitySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  issue: { type: String, required: true },
  contact: { type: String, required: true },
  history: [{ type: String }],
  stage: {
    type: String,
    enum: ["new", "inProgress", "escalated", "resolved"],
    default: "new",
  },
  order: { type: Number, default: 0 },

  // Assigned sales representative (mirrors lead assignment at conversion time)
  assignedTo: { type: String },
  assignedToName: { type: String },

  // Forecasting fields
  value: { type: Number, default: 0 }, // potential revenue (USD) - default 0, set on conversion
  probability: { type: Number, default: 0 },
  expectedCloseDate: { type: Date },

  // Revenue tracking
  status: {
    type: String,
    enum: ["open", "won", "lost"],
    default: "open",
  },
  closeDate: { type: Date },
  lostReason: { type: String },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Auto-set probability and handle closing
OpportunitySchema.pre("save", function (next) {
  this.updatedAt = Date.now();

  // Set default probabilities based on stage
  if (!this.isModified("probability")) {
    const stageProbabilities = {
      new: 10,
      inProgress: 40,
      escalated: 60,
      resolved: 90,
    };
    this.probability = stageProbabilities[this.stage] || 0;
  }

  // If moved to resolved and no status set, mark as won
  if (this.stage === "resolved" && this.status === "open" && !this.closeDate) {
    this.status = "won";
    this.closeDate = new Date();
    this.probability = 100;
  }

  next();
});

module.exports = mongoose.model("Opportunity", OpportunitySchema);
