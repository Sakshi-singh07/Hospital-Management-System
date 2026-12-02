const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const MedicalRecord = require("../models/MedicalRecord");

// GET /api/doctor/profile
const getDoctorProfile = async (req, res) => {
  try {
    const profile = await Doctor.findOne({ userId: req.user._id })
      .populate("userId", "name email phone")
      .populate("department", "name");
    if (!profile) return res.status(404).json({ message: "Doctor profile not found" });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/doctor/profile
const updateDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOneAndUpdate(
      { userId: req.user._id }, req.body, { new: true }
    );
    await User.findByIdAndUpdate(req.user._id, {
      ...(req.body.name && { name: req.body.name }),
      ...(req.body.phone && { phone: req.body.phone }),
    });
    res.json({ message: "Profile updated", doctor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/doctor/appointments
const getDoctorAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctor: req.user._id })
      .populate("patient", "name email phone")
      .populate("department", "name")
      .sort({ date: 1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/doctor/appointments/:id/status
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, doctor: req.user._id },
      { status, ...(notes && { notes }) },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    res.json({ message: "Updated", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/doctor/prescriptions
const createPrescription = async (req, res) => {
  try {
    const prescription = await Prescription.create({ ...req.body, doctor: req.user._id });
    res.status(201).json({ message: "Prescription created", prescription });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/doctor/prescriptions
const getDoctorPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ doctor: req.user._id })
      .populate("patient", "name email")
      .populate("appointment")
      .sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/doctor/availability
const updateAvailability = async (req, res) => {
  try {
    const doctor = await Doctor.findOneAndUpdate(
      { userId: req.user._id },
      { availability: req.body.availability },
      { new: true }
    );
    res.json({ message: "Availability updated", doctor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/doctor/records
const createMedicalRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.create({ ...req.body, doctor: req.user._id });
    res.status(201).json({ message: "Record created", record });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/doctor/patients
const getDoctorPatients = async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctor: req.user._id })
      .populate("patient", "name email phone")
      .distinct("patient");
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDoctorProfile, updateDoctorProfile, getDoctorAppointments,
  updateAppointmentStatus, createPrescription, getDoctorPrescriptions,
  updateAvailability, createMedicalRecord, getDoctorPatients,
};
