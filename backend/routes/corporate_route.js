const express = require("express");
const router = new express.Router();
const { authMiddleware } = require("../middleware/auth");
const corporate = require("../controllers/corporate");

router.post("/corporate/register", authMiddleware, corporate.registerOrganization);
router.post("/corporate/add-employee", authMiddleware, corporate.addEmployee);
router.get("/corporate/dashboard", authMiddleware, corporate.getWellnessDashboard);
router.get("/corporate/organization", authMiddleware, corporate.getOrganization);

module.exports = router;
