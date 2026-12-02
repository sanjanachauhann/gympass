import axios from "axios";

const API_BASE_URL = `${process.env.EXPO_PUBLIC_BASE_URL}/api`;

export const createPaymentOrder = async (amount: number) => {
  const response = await axios.post(`${API_BASE_URL}/payment/create-order`, {
    amount,
  });

  return response.data;
};

export const verifyPayment = async (paymentData: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) => {
  const response = await axios.post(
    `${API_BASE_URL}/payment/verify`,
    paymentData,
  );

  return response.data;
};
