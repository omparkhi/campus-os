const express = require("express");
const router = express.Router();
const { submitRequest, getRequest, getAdminRequest, updateAdminStatus, deleteAdminRequest, getSingleRequest } = require("../controllers/requests.controllers");
const roleCheck = require("../middleware/roleCheck");
const auth = require("../middleware/auth");

// POST /api/requests — Student submits new request
router.post("/", auth, roleCheck("student"), submitRequest);
// GET /api/requests/my — Student gets their own requests
router.get("/my", auth, roleCheck("student"), getRequest);

// GET /api/requests — Admin gets ALL requests (filterable)
router.get("/", auth, roleCheck("admin"), getAdminRequest );

// PATCH /api/requests/:id/status — Admin updates status → triggers Socket.io
router.patch("/:id/status", auth, roleCheck("admin"), updateAdminStatus);

// DELETE /api/requests/:id — Admin deletes request
router.delete("/:id", auth, roleCheck("admin"), deleteAdminRequest);

// GET /api/requests/:id — Student OR Admin gets single request with full history
router.get("/:id", auth, getSingleRequest);

module.exports = router;
