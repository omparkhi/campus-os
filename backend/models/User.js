const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    passwordHash: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ["student", "admin"],
        required: true,
    },
    department: {
      type: String,
      required: true,
    },
    year: {
        type: Number,
        required: function () {
            return this.role === "student";
        },
    },
    rollNo: {
        type: Number,
        required: function () {
            return this.role === "student";
        },
        sparse: true, // allows null for admins
    },
    phone: {
        type: Number,
        required: true
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model("User", userSchema);