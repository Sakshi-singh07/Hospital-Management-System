const Department = require("../models/Department");

// GET /api/departments
const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().populate("headDoctor", "name email");
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/departments
const createDepartment = async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json({ message: "Department created", dept });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/departments/:id
const updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!dept) return res.status(404).json({ message: "Department not found" });
    res.json({ message: "Department updated", dept });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/departments/:id
const deleteDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndDelete(req.params.id);
    if (!dept) return res.status(404).json({ message: "Department not found" });
    res.json({ message: "Department deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDepartments, createDepartment, updateDepartment, deleteDepartment };
