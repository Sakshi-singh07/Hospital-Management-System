const mongoose = require("mongoose");

// Patient profile — linked to a User account
const patientSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    gender: { type: String, enum: ["Male", "Female", "Other"], default: "Male" },
    age: { type: Number, default: 0 },
    bloodGroup: { type: String, default: "" },
    address: { type: String, default: "" },
    emergencyContact: { type: String, default: "" },
    allergies: { type: String, default: "" },
    medicalHistory: { type: String, default: "" },
    image: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Patient", patientSchema);
