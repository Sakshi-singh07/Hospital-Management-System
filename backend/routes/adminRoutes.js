const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getDashboard, addDoctor, getAllDoctors, updateDoctor, deleteDoctor,
  getAllPatients, deletePatient, getAllAppointments, updateAppointmentStatus,
  getAllBills, createBill, updateBill, getAllPrescriptions, getAllRecords,
} = require("../controllers/adminController");

router.use(protect, authorizeRoles("admin"));

router.get("/dashboard", getDashboard);

router.post("/doctors", addDoctor);
router.get("/doctors", getAllDoctors);
router.put("/doctors/:id", updateDoctor);
router.delete("/doctors/:id", deleteDoctor);

router.get("/patients", getAllPatients);
router.delete("/patients/:id", deletePatient);

router.get("/appointments", getAllAppointments);
router.put("/appointments/:id/status", updateAppointmentStatus);

router.get("/bills", getAllBills);
router.post("/bills", createBill);
router.put("/bills/:id", updateBill);

router.get("/prescriptions", getAllPrescriptions);
router.get("/records", getAllRecords);

module.exports = router;
