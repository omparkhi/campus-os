const mongoose = require("mongoose");

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ["submitted", "under_review", "approved", "ready", "collected", "rejected",],
    required: true,
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  remark: {
    type: String,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const requestSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // student who submitted the request
    },
    type: {
        type: String,
        enum: ["bonafide", "id_card", "tc", "noc", "migration", "character", "other"],
        required: true,
    },
    description: {
        type: String,
    },
    status: {
        type: String,
        enum: ["submitted", "under_review", "approved", "ready", "collected", "rejected"],
        default: "submitted"
    },
    adminRemarks: {
        type: String,
    },
    processedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // admin who lat updated request
    },
    statusHistory: [statusHistorySchema],
}, {
    timestamps: true,
});

module.exports = mongoose.model("Request", requestSchema);