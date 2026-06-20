import axios from "axios";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || "http://192.168.0.221:5000/api";

const BASE_URL = `${API_BASE_URL}/gyms`;

export const getNearbyGyms = async (latitude, longitude, radius) => {
  const response = await axios.get(`${BASE_URL}/nearby`, {
    params: {
      latitude,
      longitude,
      radius,
    },
  });

  return response.data;
};
