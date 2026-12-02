const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getPatientProfile, updatePatientProfile, searchDoctors,
  bookAppointment, bookAndPayAppointment, getMyAppointments, cancelAppointment,
  getMyPrescriptions, getMyBills, getMyMedicalRecords,
} = require("../controllers/patientController");

router.use(protect, authorizeRoles("patient", "admin"));

router.get("/profile", getPatientProfile);
router.put("/profile", updatePatientProfile);
router.get("/doctors", searchDoctors);
router.post("/appointments", bookAppointment);
router.post("/appointments/pay", bookAndPayAppointment);
router.get("/appointments", getMyAppointments);
router.put("/appointments/:id/cancel", cancelAppointment);
router.get("/prescriptions", getMyPrescriptions);
router.get("/bills", getMyBills);
router.get("/records", getMyMedicalRecords);

module.exports = router;
