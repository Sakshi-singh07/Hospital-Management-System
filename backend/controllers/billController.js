const Bill = require("../models/Bill");

// POST /api/bills
const createBill = async (req, res) => {
  try {
    const { patient, appointment, doctorFee, medicineCharge, testCharge, roomCharge, paymentMethod } = req.body;
    const total = (Number(doctorFee) || 0) + (Number(medicineCharge) || 0) + (Number(testCharge) || 0) + (Number(roomCharge) || 0);
    const bill = await Bill.create({
      patient, appointment, doctorFee, medicineCharge, testCharge, roomCharge,
      totalAmount: total, paymentMethod,
    });
    res.status(201).json({ message: "Bill created", bill });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/bills
const getAllBills = async (req, res) => {
  try {
    const bills = await Bill.find()
      .populate("patient", "name email")
      .populate("appointment")
      .sort({ createdAt: -1 });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/bills/patient/:patientId
const getPatientBills = async (req, res) => {
  try {
    const bills = await Bill.find({ patient: req.params.patientId })
      .populate("appointment")
      .sort({ createdAt: -1 });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/bills/:id
const updatePaymentStatus = async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    res.json({ message: "Bill updated", bill });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createBill, getAllBills, getPatientBills, updatePaymentStatus };
