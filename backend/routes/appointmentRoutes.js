const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const { getAllAppointments, getAppointmentById, deleteAppointment } = require("../controllers/appointmentController");

router.get("/", protect, authorizeRoles("admin"), getAllAppointments);
router.get("/:id", protect, getAppointmentById);
router.delete("/:id", protect, authorizeRoles("admin"), deleteAppointment);

module.exports = router;
