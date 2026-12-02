import mongoose from "mongoose";

const planSchema = new mongoose.Schema(
  {
    partnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Partner",
      required: true,
      index: true,
    },

    planType: {
      type: String,
      enum: ["UNLIMITED", "VISIT_PACK"],
      required: true,
    },

    planName: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true,
    },

    validityDays: {
      type: Number,
      required: true,
    },

    totalVisits: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Plan", planSchema);
