const express = require("express");
const router = new express.Router();
const { authMiddleware } = require("../middleware/auth");
const goal = require("../controllers/goal");
const {body} = require("express-validator")


router.post("/add-goal",
    authMiddleware,
    body("email").isEmail(),
    body("goal").not().isEmpty().escape(),
    goal.setGoal
)


router.post("/get-goal",
    authMiddleware,
    body("email").isEmail(),
    goal.getGoal
)

module.exports = router;
