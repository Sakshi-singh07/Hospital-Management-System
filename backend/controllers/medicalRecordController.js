const MedicalRecord = require("../models/MedicalRecord");

// POST /api/records
const createRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.create({ ...req.body, doctor: req.user._id });
    res.status(201).json({ message: "Record created", record });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/records/patient/:patientId
const getPatientRecords = async (req, res) => {
  try {
    const records = await MedicalRecord.find({ patient: req.params.patientId })
      .populate("doctor", "name")
      .populate("appointment")
      .populate("prescription")
      .sort({ recordDate: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createRecord, getPatientRecords };
