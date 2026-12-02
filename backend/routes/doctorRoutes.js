const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getDoctorProfile, updateDoctorProfile, getDoctorAppointments,
  updateAppointmentStatus, createPrescription, getDoctorPrescriptions,
  updateAvailability, createMedicalRecord, getDoctorPatients,
} = require("../controllers/doctorController");

router.use(protect, authorizeRoles("doctor", "admin"));

router.get("/profile", getDoctorProfile);
router.put("/profile", updateDoctorProfile);
router.get("/appointments", getDoctorAppointments);
router.put("/appointments/:id/status", updateAppointmentStatus);
router.post("/prescriptions", createPrescription);
router.get("/prescriptions", getDoctorPrescriptions);
router.put("/availability", updateAvailability);
router.post("/records", createMedicalRecord);
router.get("/patients", getDoctorPatients);

module.exports = router;
