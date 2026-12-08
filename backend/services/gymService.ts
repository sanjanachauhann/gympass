import axios from "axios";

const BASE_URL = `${process.env.EXPO_PUBLIC_API_BASE_URL}:${process.env.EXPO_PUBLIC_PORT}/api`;

export const getGymByPlaceId = async (placeId: string) => {
  try {
    const response = await axios.get(
      `${BASE_URL}/gym/place/${encodeURIComponent(placeId)}`,
    );

    console.log("Gym API response:", response.data);

    return response.data;
  } catch (error) {
    console.error("getGymByPlaceId failed:", error);
    throw error;
  }
};
