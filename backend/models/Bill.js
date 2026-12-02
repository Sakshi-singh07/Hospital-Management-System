const mongoose = require("mongoose");

const billSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    doctorFee: { type: Number, default: 0 },
    medicineCharge: { type: Number, default: 0 },
    testCharge: { type: Number, default: 0 },
    roomCharge: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ["paid", "unpaid", "pending"], default: "pending" },
    paymentMethod: { type: String, default: "" },
    billDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bill", billSchema);
