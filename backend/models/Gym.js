import mongoose from "mongoose";

const gymSchema = new mongoose.Schema(
  {
    partnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Partner",
      required: true,
    },

    placeId: {
      type: String,
      required: true,
      unique: true,
    },

    gymName: {
      type: String,
      required: true,
    },

    address: {
      type: String,
      default: "",
    },

    rating: {
      type: Number,
      default: 0,
    },

    passes: {
      daily: { type: Number, default: 0 },
      weekly: { type: Number, default: 0 },
      monthly: { type: Number, default: 0 },
      yearly: { type: Number, default: 0 },
    },

    photos: {
      type: [String],
      default: [],
    },

    cashfreeVendorId: {
      type: String,
      default: null,
      index: true,
    },

    payoutAccountStatus: {
      type: String,
      default: "NOT_CONNECTED",
    },

    razorpayAccountStatus: {
      type: String,
      default: "NOT_CONNECTED",
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Gym", gymSchema);
