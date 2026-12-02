const express = require("express");
const router = express.Router();
const Medicine = require("../models/Medicine");
const { protect } = require("../middleware/authMiddleware");

// GET /api/medicines — search all or by name
router.get("/", protect, async (req, res) => {
  try {
    const filter = req.query.search
      ? { name: new RegExp(req.query.search, "i") }
      : {};
    const medicines = await Medicine.find(filter).sort({ name: 1 });
    res.json(medicines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/medicines/verify — verify medicines from prescription
router.post("/verify", protect, async (req, res) => {
  try {
    const { names } = req.body; // array of medicine names
    const results = await Promise.all(
      names.map(async (name) => {
        const med = await Medicine.findOne({ name: new RegExp(`^${name}$`, "i") });
        return { name, found: !!med, details: med || null };
      })
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
