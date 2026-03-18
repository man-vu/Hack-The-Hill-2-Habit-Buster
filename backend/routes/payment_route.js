const express = require("express");
const router = new express.Router();
const { authMiddleware } = require("../middleware/auth");
const payment = require("../controllers/payment");

router.post("/payment/subscribe", authMiddleware, payment.createSubscription);
router.post("/payment/purchase-plan", authMiddleware, payment.purchasePlan);
router.post("/payment/upgrade", authMiddleware, payment.upgradeToPremium);
router.get("/payment/status", authMiddleware, payment.getSubscriptionStatus);
router.post("/payment/webhook", payment.handleWebhook); // No auth - Stripe sends this

module.exports = router;
