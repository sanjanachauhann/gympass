import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import { webcrypto } from "node:crypto";

import authRoutes from "./routes/auth.js";
import gymRoutes from "./routes/gym.js";
import passRoutes from "./routes/pass.js";
// import paymentRoutes from "./routes/paymentRoutes.js";
import paymentRoutes from "./routes/payment.js";

dotenv.config();

console.log(gymRoutes);

if (!globalThis.crypto?.getRandomValues) {
  Object.defineProperty(globalThis, "crypto", {
    value: webcrypto,
    configurable: true,
  });
}

const app = express();
const HOST = process.env.HOST || "0.0.0.0";
const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    message: "GymPass API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/gym", gymRoutes);
app.use("/api/pass", passRoutes);
app.use("/api/payment", paymentRoutes);
// app.use("/api/payment", paymentRoutes);

if (!MONGO_URI) {
  console.error("MONGO_URI is missing in backend/.env");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");

    app.listen(PORT, HOST, () => {
      console.log(`Server running on http://${HOST}:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed", error);
    process.exit(1);
  });
