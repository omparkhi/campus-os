
const Request = require("../models/Request");

// GET /api/analytics/overview
// router.get("/overview", auth, roleCheck("admin"), 
const getAnalytics = async (req, res) => {
  try {
    const total = await Request.countDocuments();
    const pending = await Request.countDocuments({ status: "submitted" });
    const underReview = await Request.countDocuments({ status: "under_review" });
    const completed = await Request.countDocuments({ status: "collected" });
    const rejected = await Request.countDocuments({ status: "rejected" });

    // Avg processing time (collected requests only)
    const collectedRequests = await Request.find({ status: "collected" });
    let avgProcessingTime = 0;
    if (collectedRequests.length > 0) {
      const totalMs = collectedRequests.reduce((acc, r) => {
        return acc + (new Date(r.updatedAt) - new Date(r.createdAt));
      }, 0);
      avgProcessingTime = Math.round(totalMs / collectedRequests.length / (1000 * 60 * 60)); // in hours
    }

    res.json({
      success: true,
      overview: { total, pending, underReview, completed, rejected, avgProcessingTime },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/analytics/by-type
// router.get("/by-type", auth, roleCheck("admin"), 
const getAnalyticsByType = async (req, res) => {
  try {
    const byType = await Request.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.json({ success: true, byType });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAnalytics, getAnalyticsByType };