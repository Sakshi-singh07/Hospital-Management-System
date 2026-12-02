const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const { createBill, getAllBills, getPatientBills, updatePaymentStatus } = require("../controllers/billController");

router.post("/", protect, authorizeRoles("admin"), createBill);
router.get("/", protect, authorizeRoles("admin"), getAllBills);
router.get("/patient/:patientId", protect, getPatientBills);
router.put("/:id", protect, authorizeRoles("admin"), updatePaymentStatus);

module.exports = router;
