const express = require("express");
const router = new express.Router();
const { authMiddleware } = require("../middleware/auth");
const tracking = require("../controllers/tracking");

router.post("/tracking/daily", authMiddleware, tracking.saveDailyEntry);
router.get("/tracking/entries", authMiddleware, tracking.getTrackingEntries);
router.post("/tracking/reflection", authMiddleware, tracking.saveReflection);
router.get("/tracking/reflections", authMiddleware, tracking.getReflections);

module.exports = router;
