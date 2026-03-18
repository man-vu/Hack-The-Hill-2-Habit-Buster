const express = require("express");
const router = new express.Router();
const { authMiddleware } = require("../middleware/auth");
const { rateLimit } = require("../middleware/rateLimit");
const plan = require("../controllers/plan")
const {query, body} = require("express-validator")

// Rate limit plan generation - expensive OpenAI call
const planGenerationLimit = rateLimit({
    windowMs: 3600000, // 1 hour
    max: 3,
    message: "Plan generation limit reached. Upgrade to premium for unlimited plans."
});

router.get("/get-plans",
    authMiddleware,
    planGenerationLimit,
    query("email").isEmail(),
    plan.getPlans
)

router.post("/chosen-plan",
    authMiddleware,
    body('email').isEmail(),
    plan.chosenPlan
)

module.exports = router;
