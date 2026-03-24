
const Notification = require("../models/Notification");

// GET /api/notifications — Student gets their notifications
// router.get("/", auth, roleCheck("student"), 
const getStudentNotification = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .populate("request", "type status")
      .sort({ createdAt: -1 })
      .limit(20);

    const unreadCount = notifications.filter(n => !n.isRead).length;
    res.json({ success: true, notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/notifications/:id/read
// router.patch("/:id/read", auth, roleCheck("student"), 
const updateStudentNotificationById = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success: true, message: "Marked as read" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/notifications/read-all
// router.patch("/read-all", auth, roleCheck("student"), 
const updateStudentNotification = async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
    res.json({ success: true, message: "All marked as read" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getStudentNotification, updateStudentNotificationById, updateStudentNotification };