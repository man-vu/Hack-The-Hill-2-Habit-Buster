const express = require("express");
const router = new express.Router();
const { authMiddleware } = require("../middleware/auth");
const accountability = require("../controllers/accountability");

router.get("/partners/find", authMiddleware, accountability.findPartners);
router.post("/partners/register", authMiddleware, accountability.registerForPartnership);
router.post("/partners/encourage", authMiddleware, accountability.sendEncouragement);
router.get("/partners/messages", authMiddleware, accountability.getMessages);
router.post("/challenges/create", authMiddleware, accountability.createChallenge);
router.post("/challenges/join", authMiddleware, accountability.joinChallenge);
router.get("/challenges", authMiddleware, accountability.getChallenges);

module.exports = router;
