import axios from "axios";

const API_BASE_URL = `${process.env.EXPO_PUBLIC_API_BASE_URL}:${process.env.EXPO_PUBLIC_PORT}/api`;
// process.env.EXPO_PUBLIC_API_BASE_URL || "http://192.168.0.221:5001/api";
// "http://0.0.0.0:5001/api";
// const BASE_URL = `${"http://192.168.0.221:5001/api"}`;

const BASE_URL = `${"http://0.0.0.0:5001/api"}`;

export const getGymByPlaceId = async (placeId: string) => {
  console.log(BASE_URL, "reaching here");
  const response = await axios.get(`${BASE_URL}/gym/place/${placeId}`);

  return response.data;
};
