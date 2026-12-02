const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  genericName: { type: String, default: "" },
  category: { type: String, default: "" },
  use: { type: String, default: "" },
  sideEffects: { type: String, default: "" },
  dosageInfo: { type: String, default: "" },
  precautions: { type: String, default: "" },
  availableAs: { type: String, default: "" }, // tablet, syrup, injection etc
}, { timestamps: true });

module.exports = mongoose.model("Medicine", medicineSchema);
