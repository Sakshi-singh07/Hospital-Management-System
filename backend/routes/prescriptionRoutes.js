const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { createPrescription, getByPatient, getByDoctor } = require("../controllers/prescriptionController");

router.post("/", protect, createPrescription);
router.get("/patient/:patientId", protect, getByPatient);
router.get("/doctor/:doctorId", protect, getByDoctor);

module.exports = router;
