const mongoose = require("mongoose");

const campusConfigSchema = new mongoose.Schema({
  processingTimes: {
    type: Object,
    default: {
      bonafide: "2-3 days",
      id_card: "3-5 days",
      tc: "5-7 days",
      noc: "1-2 days",
      migration: "7-10 days",
      character: "2-3 days",
    },
  },
  requiredDocuments: {
    type: Object,
    default: {
      bonafide: ["Student ID", "Fee receipt"],
      id_card: ["Passport photo", "Fee receipt"],
      tc: ["Fee receipt", "Library NOC", "Hostel NOC"],
      noc: ["Application letter"],
      migration: ["Fee receipt", "TC", "Marksheets"],
      character: ["Student ID"],
    },
  },
  officeHours: {
    type: String,
    default: "Mon–Sat: 10:00 AM – 5:00 PM | Lunch: 1–2 PM",
  },
  importantNotes: {
    type: [String],
    default: ["Carry original ID when collecting documents"],
  },
  contactInfo: {
    type: Object,
    default: {
      phone: "0712-XXXXXXX",
      email: "admin@pbce.ac.in",
      location: "Admin Block, Ground Floor",
    },
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
}, { timestamps: true });

module.exports = mongoose.model("CampusConfig", campusConfigSchema);