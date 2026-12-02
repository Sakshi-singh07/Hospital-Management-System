const express = require("express");
const router = express.Router();
const { chat } = require("../controllers/chatController");

// POST /api/chat  — no auth required so guests can use the chatbot too
router.post("/", chat);

module.exports = router;
