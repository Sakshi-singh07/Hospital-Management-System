const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { createRecord, getPatientRecords } = require("../controllers/medicalRecordController");

router.post("/", protect, createRecord);
router.get("/patient/:patientId", protect, getPatientRecords);

module.exports = router;
