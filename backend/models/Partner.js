import mongoose from "mongoose";

const gymPartnerSchema = new mongoose.Schema(
  {
    name: String,
    email: {
      type: String,
      unique: true,
    },
    password: String,

    gymId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
    },

    googlePlaceId: String,

    status: {
      type: String,
      default: "pending", // pending, approved, rejected
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Partners", gymPartnerSchema);
