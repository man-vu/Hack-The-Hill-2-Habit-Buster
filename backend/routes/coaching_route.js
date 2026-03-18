const express = require("express");
const router = new express.Router();
const { authMiddleware } = require("../middleware/auth");
const { rateLimit } = require("../middleware/rateLimit");
const coaching = require("../controllers/coaching");

// Rate limit AI coaching endpoints more strictly
const coachingLimit = rateLimit({ windowMs: 60000, max: 5, message: "Too many coaching requests. Please wait." });

router.get("/coaching/feedback", authMiddleware, coachingLimit, coaching.getCoachingFeedback);
router.get("/coaching/weekly-checkin", authMiddleware, coachingLimit, coaching.getWeeklyCheckIn);
router.post("/coaching/note", authMiddleware, coaching.saveCoachingNote);

module.exports = router;
