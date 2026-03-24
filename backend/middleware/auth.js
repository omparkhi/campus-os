const jwt = require("jsonwebtoken");
const User = require("../models/User");

const auth = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ success: false, message: "No token" });

        const decoded = jwt.verify(token, process.env.JWT_SECRE);
        req.user = await User.findById(decoded.id).select("-passwordHash");
        if (!req.user) return res.status(401).json({ success: false, message: "User not found" });

        next();
    } catch (error) {
        res.status(401).json({ success: false, message: "Invalid token" });

    }
}

module.exports = auth;