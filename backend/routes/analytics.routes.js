const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const { getAnalytics, getAnalyticsByType } = require("../controllers/analytics.controllers");

// GET /api/analytics/overview
router.get("/overview", auth, roleCheck("admin"), getAnalytics);

// GET /api/analytics/by-type
router.get("/by-type", auth, roleCheck("admin"), getAnalyticsByType);

module.exports = router;