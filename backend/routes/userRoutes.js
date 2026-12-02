const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const User = require("../models/User");

// GET /api/user/profile  — generic profile for any logged-in user
router.get("/profile", protect, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
