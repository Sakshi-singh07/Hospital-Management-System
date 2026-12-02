const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Department = require("../models/Department");
const Bill = require("../models/Bill");
const Prescription = require("../models/Prescription");
const MedicalRecord = require("../models/MedicalRecord");

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const [doctors, patients, appointments, departments, bills] = await Promise.all([
      User.countDocuments({ role: "doctor" }),
      User.countDocuments({ role: "patient" }),
      Appointment.countDocuments(),
      Department.countDocuments(),
      Bill.find({ paymentStatus: "paid" }),
    ]);
    const revenue = bills.reduce((sum, b) => sum + b.totalAmount, 0);
    const pending = await Appointment.countDocuments({ status: "pending" });
    const completed = await Appointment.countDocuments({ status: "completed" });
    res.json({ doctors, patients, appointments, departments, revenue, pending, completed });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/admin/doctors
const addDoctor = async (req, res) => {
  try {
    const { name, email, password, phone, specialization, qualification,
      department, experience, consultationFee, gender, age, address, availability } = req.body;

    if (!name || !email || !password || !specialization)
      return res.status(400).json({ message: "name, email, password, specialization required" });

    if (await User.findOne({ email }))
      return res.status(400).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: "doctor", phone });
    const doctor = await Doctor.create({
      userId: user._id, specialization, qualification, department,
      experience, consultationFee, gender, age, address, availability,
    });
    res.status(201).json({ message: "Doctor added", user, doctor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/doctors
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate("userId", "name email phone")
      .populate("department", "name");
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/admin/doctors/:id
const updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    if (req.body.name || req.body.phone) {
      await User.findByIdAndUpdate(doctor.userId, {
        ...(req.body.name && { name: req.body.name }),
        ...(req.body.phone && { phone: req.body.phone }),
      });
    }
    res.json({ message: "Doctor updated", doctor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/admin/doctors/:id
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    await User.findByIdAndDelete(doctor.userId);
    res.json({ message: "Doctor deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/patients
const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find().populate("userId", "name email phone");
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/admin/patients/:id
const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) return res.status(404).json({ message: "Patient not found" });
    await User.findByIdAndDelete(patient.userId);
    res.json({ message: "Patient deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/appointments
const getAllAppointments = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const appointments = await Appointment.find(filter)
      .populate("patient", "name email")
      .populate("doctor", "name email")
      .populate("department", "name")
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/admin/appointments/:id/status
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    );
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    res.json({ message: "Status updated", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/bills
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

// POST /api/admin/bills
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

// PUT /api/admin/bills/:id
const updateBill = async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    res.json({ message: "Bill updated", bill });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/prescriptions
const getAllPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find()
      .populate("patient", "name email")
      .populate("doctor", "name")
      .sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/records
const getAllRecords = async (req, res) => {
  try {
    const records = await MedicalRecord.find()
      .populate("patient", "name email")
      .populate("doctor", "name")
      .sort({ recordDate: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboard, addDoctor, getAllDoctors, updateDoctor, deleteDoctor,
  getAllPatients, deletePatient, getAllAppointments, updateAppointmentStatus,
  getAllBills, createBill, updateBill, getAllPrescriptions, getAllRecords,
};
