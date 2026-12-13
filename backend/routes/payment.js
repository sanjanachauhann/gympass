import express from "express";
import { randomBytes } from "node:crypto";

import authMiddleware from "../middleware/authMiddleware.js";
import Gym from "../models/Gym.js";
import Pass from "../models/Pass.js";
import PaymentOrder from "../models/PaymentOrder.js";
import User from "../models/User.js";

const router = express.Router();

const API_VERSION = "2025-01-01";

const CASHFREE_BASE_URL =
  process.env.CASHFREE_ENV?.toLowerCase() === "production"
    ? "https://api.cashfree.com/pg"
    : "https://sandbox.cashfree.com/pg";

const PASS_VALIDITY = {
  daily: 1,
  weekly: 7,
  monthly: 30,
  yearly: 365,
};

const getCashfreeHeaders = () => {
  const clientId = process.env.CASHFREE_CLIENT_ID;
  const clientSecret = process.env.CASHFREE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Cashfree credentials are missing");
  }

  return {
    "x-client-id": clientId,
    "x-client-secret": clientSecret,
    "x-api-version": API_VERSION,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
};

const cashfreeRequest = async (path, options = {}) => {
  const response = await fetch(`${CASHFREE_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...getCashfreeHeaders(),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error("Cashfree API error:", response.status, data);

    const error = new Error(
      data.message || data.type || "Cashfree request failed",
    );

    error.status = response.status;
    throw error;
  }

  return data;
};

const roundMoney = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

// CREATE CASHFREE ORDER
router.post("/create-order", authMiddleware, async (req, res) => {
  try {
    const { gymId, passType } = req.body;

    const normalizedPassType =
      typeof passType === "string" ? passType.trim().toLowerCase() : "";

    if (!gymId || !PASS_VALIDITY[normalizedPassType]) {
      return res.status(400).json({
        message: "Valid gym ID and pass type are required.",
      });
    }

    const gym = await Gym.findById(gymId);

    if (!gym) {
      return res.status(404).json({
        message: "Gym not found.",
      });
    }

    // Always get the price and vendor ID from MongoDB.
    const amount = roundMoney(gym.passes?.[normalizedPassType]);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        message: "This pass does not have a valid price.",
      });
    }

    if (!gym.cashfreeVendorId) {
      return res.status(400).json({
        message: "Cashfree vendor ID is not configured for this gym.",
      });
    }

    if (gym.payoutAccountStatus !== "ACTIVE") {
      return res.status(400).json({
        message: "This gym's Cashfree payout account is not active.",
      });
    }

    const member = await User.findById(req.user.id);

    if (!member) {
      return res.status(404).json({
        message: "Customer account not found.",
      });
    }

    const phone = String(member.phone || "").replace(/\D/g, "");

    if (phone.length < 10 || phone.length > 15) {
      return res.status(400).json({
        message:
          "Please add a valid phone number to your account before paying.",
      });
    }

    const commissionPercent = Number(process.env.GYMPASS_COMMISSION_PERCENT);

    if (
      !Number.isFinite(commissionPercent) ||
      commissionPercent < 0 ||
      commissionPercent >= 100
    ) {
      return res.status(500).json({
        message: "GymPass commission configuration is invalid.",
      });
    }

    const vendorAmount = roundMoney(amount * (1 - commissionPercent / 100));

    const commissionAmount = roundMoney(amount - vendorAmount);

    if (vendorAmount <= 0 || vendorAmount > amount) {
      return res.status(400).json({
        message: "Invalid vendor split amount.",
      });
    }

    const cashfreeOrderId = `gympass_${Date.now()}_${randomBytes(5).toString("hex")}`;

    // Static split: vendor receives 70%; remaining 30% stays with GymPass.
    const orderPayload = {
      order_id: cashfreeOrderId,
      order_amount: amount,
      order_currency: "INR",

      customer_details: {
        customer_id: String(member._id),
        customer_name: member.name || "GymPass Customer",
        customer_email: member.email || "customer@gympass.in",
        customer_phone: phone,
      },

      order_splits: [
        {
          vendor_id: gym.cashfreeVendorId,
          amount: vendorAmount,
        },
      ],
    };

    const cashfreeOrder = await cashfreeRequest("/orders", {
      method: "POST",
      body: JSON.stringify(orderPayload),
    });

    if (!cashfreeOrder.order_id || !cashfreeOrder.payment_session_id) {
      throw new Error("Cashfree did not return a valid payment session.");
    }

    const paymentOrder = await PaymentOrder.create({
      memberId: member._id,
      gymId: gym._id,
      vendorId: gym.cashfreeVendorId,
      gymName: gym.gymName,
      passType: normalizedPassType,
      amount,
      vendorAmount,
      commissionAmount,
      cashfreeOrderId: cashfreeOrder.order_id,
      paymentSessionId: cashfreeOrder.payment_session_id,
      status: "CREATED",
    });

    return res.status(201).json({
      success: true,
      orderId: cashfreeOrder.order_id,
      paymentSessionId: cashfreeOrder.payment_session_id,
      amount,
      gymName: gym.gymName,
      passType: normalizedPassType,
      paymentOrderId: paymentOrder._id,
    });
  } catch (error) {
    console.error("Create Cashfree order error:", error);

    return res.status(error.status || 500).json({
      message: error.message || "Could not create payment order.",
    });
  }
});

// VERIFY PAYMENT AND CREATE PASS
router.post("/verify", authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        message: "Cashfree order ID is required.",
      });
    }

    const paymentOrder = await PaymentOrder.findOne({
      cashfreeOrderId: orderId,
      memberId: req.user.id,
    });

    if (!paymentOrder) {
      return res.status(404).json({
        message: "Payment order not found.",
      });
    }

    // If already fulfilled, return the same pass.
    if (paymentOrder.status === "PAID" && paymentOrder.passId) {
      const existingPass = await Pass.findById(paymentOrder.passId);

      if (existingPass) {
        return res.json({
          success: true,
          paymentStatus: "SUCCESS",
          pass: existingPass,
        });
      }
    }

    // Verify order status directly with Cashfree.
    const cashfreeOrder = await cashfreeRequest(
      `/orders/${encodeURIComponent(orderId)}`,
      { method: "GET" },
    );

    if (Number(cashfreeOrder.order_amount) !== Number(paymentOrder.amount)) {
      return res.status(400).json({
        message: "Payment amount does not match the original order.",
      });
    }

    const payments = await cashfreeRequest(
      `/orders/${encodeURIComponent(orderId)}/payments`,
      { method: "GET" },
    );

    const successfulPayment = Array.isArray(payments)
      ? payments.find(
          (payment) =>
            payment.payment_status === "SUCCESS" &&
            Number(payment.payment_amount) === Number(paymentOrder.amount),
        )
      : null;

    if (cashfreeOrder.order_status !== "PAID" || !successfulPayment) {
      const hasPendingPayment =
        Array.isArray(payments) &&
        payments.some((payment) => payment.payment_status === "PENDING");

      paymentOrder.status = hasPendingPayment ? "PENDING" : "FAILED";
      await paymentOrder.save();

      return res.status(202).json({
        success: false,
        paymentStatus: hasPendingPayment ? "PENDING" : "FAILED",
        message: hasPendingPayment
          ? "Payment is still processing. Please check again shortly."
          : "Payment was not successful. No pass has been created.",
      });
    }

    // Re-check that the order's gym and pass details still exist.
    const gym = await Gym.findById(paymentOrder.gymId);

    if (!gym) {
      return res.status(404).json({
        message: "The gym associated with this payment no longer exists.",
      });
    }

    const validityDays = PASS_VALIDITY[paymentOrder.passType];

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + validityDays);

    // Unique paymentOrderId makes pass creation idempotent.
    const pass = await Pass.findOneAndUpdate(
      { paymentOrderId: paymentOrder._id },
      {
        $setOnInsert: {
          paymentOrderId: paymentOrder._id,
          memberId: paymentOrder.memberId,
          gymId: paymentOrder.gymId,
          gymName: paymentOrder.gymName,
          passType: paymentOrder.passType,
          validityDays,
          price: paymentOrder.amount,
          purchaseDate: new Date(),
          expiryDate,
          status: "ACTIVE",
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );

    paymentOrder.status = "PAID";
    paymentOrder.cfPaymentId = String(successfulPayment.cf_payment_id || "");
    paymentOrder.passId = pass._id;

    await paymentOrder.save();

    return res.json({
      success: true,
      paymentStatus: "SUCCESS",
      pass,
    });
  } catch (error) {
    console.error("Cashfree verification error:", error);

    return res.status(error.status || 500).json({
      message: error.message || "Payment verification failed.",
    });
  }
});

export default router;
