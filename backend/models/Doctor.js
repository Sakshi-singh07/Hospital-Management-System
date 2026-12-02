const mongoose = require("mongoose");

// Doctor profile — linked to a User account
const doctorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    specialization: { type: String, required: true },
    qualification: { type: String, default: "" },
    department: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
    experience: { type: Number, default: 0 },
    consultationFee: { type: Number, default: 0 },
    gender: { type: String, enum: ["Male", "Female", "Other"], default: "Male" },
    age: { type: Number, default: 0 },
    address: { type: String, default: "" },
    image: { type: String, default: "" },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    availability: {
      days: { type: [String], default: [] },
      startTime: { type: String, default: "09:00" },
      endTime: { type: String, default: "17:00" },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);
