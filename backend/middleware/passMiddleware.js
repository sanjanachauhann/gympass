import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// const API_BASE_URL = `${process.env.EXPO_PUBLIC_API_BASE_URL}:5001/api`;
// process.env.EXPO_PUBLIC_API_BASE_URL || "http://192.168.0.221:5001/api";
// const API_BASE_URL = "http://0.0.0.0:5001/api";
const API_BASE_URL = `${process.env.EXPO_PUBLIC_API_BASE_URL}:${process.env.EXPO_PUBLIC_PORT}/api`;
const BASE_URL = `${API_BASE_URL}/pass`;

export const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem("token");

  if (!token) {
    return null;
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

// CREATE PASS AFTER SUCCESSFUL PAYMENT

// export const createPass = async ({ gymId, gymName, passType, price }) => {
//   const headers = await getAuthHeaders();
//   if (!headers) {
//     throw new Error("Please log in before creating a pass.");
//   }
//   console.log("Creating pass...");
//   console.log(API_BASE_URL);
//   const response = await axios.post(
//     `${BASE_URL}/buy`,
//     {
//       gymId,
//       gymName,
//       passType,
//       price,
//     },
//     {
//       headers,
//     },
//   );

//   return response.data;
// };

// export const createPass = async ({ gymId, planId }) => {
//   const headers = await getAuthHeaders();

//   if (!headers) {
//     throw new Error("Please log in before creating a pass.");
//   }

//   const response = await axios.post(
//     `${BASE_URL}/buy`,
//     {
//       gymId,
//       planId,
//     },
//     {
//       headers,
//     },
//   );

//   return response.data;
// };
export const createPass = async ({ gymId, passType }) => {
  const headers = await getAuthHeaders();

  const response = await axios.post(
    `${BASE_URL}/buy`,
    {
      gymId,
      passType,
    },
    {
      headers,
    },
  );

  return response.data;
};

// GET ACTIVE PASSES
export const getActivePasses = async () => {
  console.log("your base", API_BASE_URL);

  const headers = await getAuthHeaders();

  if (!headers) {
    return [];
  }

  const response = await axios.get(`${BASE_URL}/active`, {
    headers,
  });

  return response.data;
};

// GET ACTIVE AND EXPIRED PASSES
export const getPasses = async () => {
  const headers = await getAuthHeaders();

  if (!headers) {
    return [];
  }

  const response = await axios.get(BASE_URL, {
    headers,
  });

  return response.data;
};

// export const getGymByPlaceId = async (placeId) => {
//   const response = await axios.get(`${API_BASE_URL}/gyms/place/${placeId}`);

//   return response.data;
// };
