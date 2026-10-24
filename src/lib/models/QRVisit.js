
import mongoose from "mongoose";

const QRVisitSchema = new mongoose.Schema(
  {
    // QR Code
    qrId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "QR",
      required: true,
      index: true,
    },

    // Visitor IP
    ip: {
      type: String,
      default: "",
    },

    // Geolocation
    geo: {
      country: {
        type: String,
        default: "",
      },

      countryCode: {
        type: String,
        default: "",
      },

      region: {
        type: String,
        default: "",
      },

      city: {
        type: String,
        default: "",
      },

      timezone: {
        type: String,
        default: "",
      },

      latitude: {
        type: Number,
        default: null,
      },

      longitude: {
        type: Number,
        default: null,
      },

      isp: {
        type: String,
        default: "",
      },
    },

    // Device Information
    device: {
      browser: {
        type: String,
        default: "",
      },

      browserVersion: {
        type: String,
        default: "",
      },

      os: {
        type: String,
        default: "",
      },

      osVersion: {
        type: String,
        default: "",
      },

      type: {
        type: String,
        enum: [
          "mobile",
          "desktop",
          "tablet",
          "smarttv",
          "wearable",
          "embedded",
          "console",
          "unknown",
          "bot",
        ],
        default: "unknown",
      },

      vendor: {
        type: String,
        default: "",
      },

      model: {
        type: String,
        default: "",
      },

      userAgent: {
        type: String,
        default: "",
      },

      language: {
        type: String,
        default: "",
      },

      isBot: {
        type: Boolean,
        default: false,
      },
    },

    // Request Information
    referer: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
QRVisitSchema.index({ qrId: 1, createdAt: -1 });
QRVisitSchema.index({ "geo.country": 1 });
QRVisitSchema.index({ "geo.city": 1 });
QRVisitSchema.index({ "device.type": 1 });
QRVisitSchema.index({ createdAt: -1 });

export default mongoose.models.QRVisit ||
  mongoose.model("QRVisit", QRVisitSchema);