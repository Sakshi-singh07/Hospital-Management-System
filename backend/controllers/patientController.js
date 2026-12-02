const User = require("../models/User");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const Bill = require("../models/Bill");
const MedicalRecord = require("../models/MedicalRecord");

// GET /api/patient/profile
const getPatientProfile = async (req, res) => {
  try {
    const profile = await Patient.findOne({ userId: req.user._id })
      .populate("userId", "name email phone");
    if (!profile) return res.status(404).json({ message: "Patient profile not found" });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/patient/profile
const updatePatientProfile = async (req, res) => {
  try {
    const patient = await Patient.findOneAndUpdate(
      { userId: req.user._id }, req.body, { new: true }
    );
    await User.findByIdAndUpdate(req.user._id, {
      ...(req.body.name && { name: req.body.name }),
      ...(req.body.phone && { phone: req.body.phone }),
    });
    res.json({ message: "Profile updated", patient });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/patient/doctors
const searchDoctors = async (req, res) => {
  try {
    const filter = { status: "active" };
    if (req.query.specialization) filter.specialization = new RegExp(req.query.specialization, "i");
    if (req.query.department) filter.department = req.query.department;
    const doctors = await Doctor.find(filter)
      .populate("userId", "name email phone")
      .populate("department", "name");
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/patient/appointments
const bookAppointment = async (req, res) => {
  try {
    const { doctor, department, date, time, reason, consultationFee } = req.body;
    const appointment = await Appointment.create({
      patient: req.user._id, doctor, department, date, time, reason, consultationFee,
    });
    res.status(201).json({ message: "Appointment booked", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/patient/appointments
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate("doctor", "name email")
      .populate("department", "name")
      .sort({ date: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/patient/appointments/pay  — book + pay in one step
const bookAndPayAppointment = async (req, res) => {
  try {
    const { doctor, department, date, time, reason, consultationFee, paymentMethod } = req.body;
    const appointment = await Appointment.create({
      patient: req.user._id, doctor, department, date, time, reason, consultationFee,
      status: "confirmed",
    });
    const Bill = require("../models/Bill");
    await Bill.create({
      patient: req.user._id,
      appointment: appointment._id,
      doctorFee: Number(consultationFee) || 0,
      totalAmount: Number(consultationFee) || 0,
      paymentMethod,
      paymentStatus: "paid",
    });
    res.status(201).json({ message: "Appointment booked & payment recorded", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/patient/appointments/:id/cancel
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, patient: req.user._id },
      { status: "cancelled" },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    res.json({ message: "Appointment cancelled", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/patient/prescriptions
const getMyPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.user._id })
      .populate("doctor", "name")
      .populate("appointment")
      .sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/patient/bills
const getMyBills = async (req, res) => {
  try {
    const bills = await Bill.find({ patient: req.user._id })
      .populate("appointment")
      .sort({ createdAt: -1 });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/patient/records
const getMyMedicalRecords = async (req, res) => {
  try {
    const records = await MedicalRecord.find({ patient: req.user._id })
      .populate("doctor", "name")
      .populate("appointment")
      .populate("prescription")
      .sort({ recordDate: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPatientProfile, updatePatientProfile, searchDoctors,
  bookAppointment, bookAndPayAppointment, getMyAppointments, cancelAppointment,
  getMyPrescriptions, getMyBills, getMyMedicalRecords,
};
