const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const { getStudentNotification, updateStudentNotification, updateStudentNotificationById } = require("../controllers/notifications.controllers");

// GET /api/notifications — Student gets their notifications
router.get("/", auth, roleCheck("student"), getStudentNotification);

// PATCH /api/notifications/:id/read
router.patch("/:id/read", auth, roleCheck("student"), updateStudentNotificationById);


// PATCH /api/notifications/read-all
router.patch("/read-all", auth, roleCheck("student"), updateStudentNotification);

module.exports = router;