const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const { getDepartments, createDepartment, updateDepartment, deleteDepartment } = require("../controllers/departmentController");

// Anyone logged in can view departments; only admin can modify
router.get("/", protect, getDepartments);
router.post("/", protect, authorizeRoles("admin"), createDepartment);
router.put("/:id", protect, authorizeRoles("admin"), updateDepartment);
router.delete("/:id", protect, authorizeRoles("admin"), deleteDepartment);

module.exports = router;
