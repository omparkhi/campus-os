const express = require("express");
const router = express.Router();


const Request = require("../models/Request");
const Notification = require("../models/Notification");

// POST /api/requests — Student submits new request
// router.post("/", auth, roleCheck("student"), 
const submitRequest = async (req, res) => {
  try {
    const { type, description } = req.body;

    const request = await Request.create({
      student: req.user._id,
      type,
      description,
      status: "submitted",
      statusHistory: [{
        status: "submitted",
        updatedBy: req.user._id,
        remark: "Request submitted by student",
        timestamp: new Date(),
      }],
    });

    // Notify student themselves (for notification bell history)
    await Notification.create({
      user: req.user._id,
      request: request._id,
      message: `Your ${type} request has been submitted successfully.`,
    });

    // Emit to student's own room so dashboard updates live
    req.io.to(`student:${req.user._id}`).emit("request:created", {
      requestId: request._id,
      type,
      status: "submitted",
      createdAt: request.createdAt,
    });

    res.status(201).json({ success: true, message: "Request submitted", request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// GET /api/requests/my — Student gets their own requests
// router.get("/my", auth, roleCheck("student"),
const getRequest = async (req, res) => {
  try {
    const requests = await Request.find({ student: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ success: true, count: requests.length, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/requests — Admin gets ALL requests (filterable)
// router.get("/", auth, roleCheck("admin"), 
const getAdminRequest = async (req, res) => {
  try {
    const { status, type, department } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;

    let requests = await Request.find(filter)
      .populate("student", "name email rollNo department year phone")
      .populate("processedBy", "name")
      .sort({ createdAt: -1 });

    // filter by department if provided
    if (department) {
      requests = requests.filter(r => r.student?.department === department);
    }

    res.json({ success: true, count: requests.length, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/requests/:id/status — Admin updates status → triggers Socket.io
// router.patch("/:id/status", auth, roleCheck("admin"), 
const updateAdminStatus = async (req, res) => {
  try {
    const { status, remark } = req.body;

    const validStatuses = ["submitted", "under_review", "approved", "ready", "collected", "rejected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const request = await Request.findById(req.params.id).populate("student", "name");
    if (!request) return res.status(404).json({ success: false, message: "Request not found" });

    // Update status
    request.status = status;
    request.adminRemarks = remark || "";
    request.processedBy = req.user._id;

    // Push to statusHistory
    request.statusHistory.push({
      status,
      updatedBy: req.user._id,
      remark: remark || "",
      timestamp: new Date(),
    });

    await request.save();

    // Create notification for student
    const messages = {
      under_review: `Your ${request.type} request is now Under Review.`,
      approved: `Your ${request.type} request has been Approved.`,
      ready: `Your ${request.type} is Ready to Collect. ${remark || ""}`,
      collected: `Your ${request.type} request is marked as Collected.`,
      rejected: `Your ${request.type} request was Rejected. Reason: ${remark || "No reason provided"}`,
    };

    if (messages[status]) {
      await Notification.create({
        user: request.student._id,
        request: request._id,
        message: messages[status],
      });
    }

    // Emit Socket.io event to student's room
    const eventName = status === "rejected" ? "request:rejected" 
                    : status === "collected" ? "request:completed" 
                    : "request:updated";

    req.io.to(`student:${request.student._id}`).emit(eventName, {
      requestId: request._id,
      status,
      remark: remark || "",
      message: messages[status] || "",
      updatedAt: new Date(),
    });

    res.json({ success: true, message: "Status updated", request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/requests/:id — Admin deletes request
// router.delete("/:id", auth, roleCheck("admin"), 
const deleteAdminRequest = async (req, res) => {
  try {
    const request = await Request.findByIdAndDelete(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found" });
    res.json({ success: true, message: "Request deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/requests/:id — Student OR Admin gets single request with full history
// router.get("/:id", auth, 
const getSingleRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate("student", "name email rollNo department year")
      .populate("processedBy", "name")
      .populate("statusHistory.updatedBy", "name");

    if (!request) return res.status(404).json({ success: false, message: "Request not found" });

    // Student can only view their own request
    if (req.user.role === "student" && request.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { submitRequest, getRequest, getAdminRequest, updateAdminStatus, deleteAdminRequest, getSingleRequest }