const express = require("express");
const router = new express.Router();
const { authMiddleware } = require("../middleware/auth");
const survey = require("../controllers/survey");
const {body} = require("express-validator")


router.post("/add-survey", authMiddleware, survey.saveRecord)

router.get("/get-record", authMiddleware, survey.getRecord)

module.exports = router;
