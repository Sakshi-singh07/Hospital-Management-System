const Prescription = require("../models/Prescription");

// POST /api/prescriptions
const createPrescription = async (req, res) => {
  try {
    const prescription = await Prescription.create({ ...req.body, doctor: req.user._id });
    res.status(201).json({ message: "Prescription created", prescription });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/prescriptions/patient/:patientId
const getByPatient = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.params.patientId })
      .populate("doctor", "name")
      .populate("appointment")
      .sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/prescriptions/doctor/:doctorId
const getByDoctor = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ doctor: req.params.doctorId })
      .populate("patient", "name email")
      .populate("appointment")
      .sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createPrescription, getByPatient, getByDoctor };
