import mongoose from "mongoose";

const paymentOrderSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    gymId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gym",
      required: true,
    },

    vendorId: {
      type: String,
      required: true,
    },

    gymName: {
      type: String,
      required: true,
    },

    passType: {
      type: String,
      enum: ["daily", "weekly", "monthly", "yearly"],
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    vendorAmount: {
      type: Number,
      required: true,
    },

    commissionAmount: {
      type: Number,
      required: true,
    },

    cashfreeOrderId: {
      type: String,
      required: true,
      unique: true,
    },

    paymentSessionId: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["CREATED", "PAID", "FAILED", "PENDING"],
      default: "CREATED",
    },

    cfPaymentId: {
      type: String,
      default: null,
    },

    passId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pass",
      default: null,
    },
  },
  { timestamps: true },
);

export default mongoose.model("PaymentOrder", paymentOrderSchema);
