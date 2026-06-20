import express from "express";

import Gym from "../models/Gym.js";

const router = express.Router();

const toNumber = (value) => {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
};

const getDistanceKm = (fromLatitude, fromLongitude, toLatitude, toLongitude) => {
  const earthRadiusKm = 6371;
  const latitudeDelta = ((toLatitude - fromLatitude) * Math.PI) / 180;
  const longitudeDelta = ((toLongitude - fromLongitude) * Math.PI) / 180;
  const startLatitude = (fromLatitude * Math.PI) / 180;
  const endLatitude = (toLatitude * Math.PI) / 180;

  const a =
    Math.sin(latitudeDelta / 2) * Math.sin(latitudeDelta / 2) +
    Math.cos(startLatitude) *
      Math.cos(endLatitude) *
      Math.sin(longitudeDelta / 2) *
      Math.sin(longitudeDelta / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
};

router.get("/nearby", async (req, res) => {
  try {
    const latitude = toNumber(req.query.latitude);
    const longitude = toNumber(req.query.longitude);
    const radius = toNumber(req.query.radius) || 5;

    if (latitude === null || longitude === null) {
      return res.status(400).json({
        message: "Latitude and longitude are required",
      });
    }

    const gyms = await Gym.find({
      latitude: { $type: "number" },
      longitude: { $type: "number" },
    }).lean();

    const nearbyGyms = gyms
      .map((gym) => ({
        ...gym,
        distanceKm: getDistanceKm(
          latitude,
          longitude,
          gym.latitude,
          gym.longitude
        ),
      }))
      .filter((gym) => gym.distanceKm <= radius)
      .sort((firstGym, secondGym) => firstGym.distanceKm - secondGym.distanceKm);

    res.json(nearbyGyms);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

export default router;
