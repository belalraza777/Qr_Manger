import mongoose from "mongoose";

const QRSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      trim: true,
      default: "",
      required: false,
    },
    originalUrl: {
      type: String,
      required: true,
      trim: true,
    },
    shortId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    scanCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    customization: {
      width: {
        type: Number,
        default: 220,
      },
      margin: {
        type: Number,
        default: 3,
      },
      scale: {
        type: Number,
        default: 4,
      },
      errorCorrectionLevel: {
        type: String,
        default: "M",
      },
      darkColor: {
        type: String,
        default: "#010599",
      },
      lightColor: {
        type: String,
        default: "#ffbf60",
      },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.QR || mongoose.model("QR", QRSchema);
