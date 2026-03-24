const express = require("express");
const router = express.Router();
const { signup, login, getMe } = require("../controllers/auth.controllers");
const auth = require("../middleware/auth");

router.post("/register", signup);
router.post("/login", login);
router.get("/me", getMe);

module.exports = router;