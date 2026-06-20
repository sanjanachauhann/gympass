import mongoose from "mongoose";

const gymSchema = new mongoose.Schema(
  {
    googlePlaceId: {
      type: String,
      required: true,
    },

    gymName: {
      type: String,
      required: true,
    },

    address: String,

    latitude: Number,

    longitude: Number,

    photos: [String],

    rating: Number,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Gym", gymSchema);
