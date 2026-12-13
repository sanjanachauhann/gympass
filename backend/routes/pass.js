import express from "express";

import Gym from "../models/Gym.js";
import Pass from "../models/Pass.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const passDurations = {
  day: 1,
  week: 7,
  month: 30,
  quarterly: 90,
  yearly: 365,
};

const normalizePassType = (value) => {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toLowerCase();

  return passDurations[normalized] ? normalized : null;
};

const toInteger = (value) => {
  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

const buildExpiryDate = (duration) => {
  const expiry = new Date();

  expiry.setDate(expiry.getDate() + duration);

  return expiry;
};

// const markExpiredPasses = async (memberId) => {
//   await Pass.updateMany(
//     {
//       memberId,
//       expiryDate: { $lt: new Date() },
//       $or: [{ active: true }, { isActive: true }],
//     },
//     {
//       active: false,
//       isActive: false,
//     },
//   );
// };

const markExpiredPasses = async (memberId) => {
  await Pass.updateMany(
    {
      memberId,
      status: "ACTIVE",
      expiryDate: { $lt: new Date() },
    },
    {
      $set: { status: "EXPIRED" },
    },
  );
};

const resolveGym = async ({ gymId, gymName }) => {
  if (gymId) {
    const gym = await Gym.findById(gymId);

    if (gym) {
      return gym;
    }
  }

  if (typeof gymName !== "string" || !gymName.trim()) {
    return null;
  }

  const trimmedGymName = gymName.trim();
  const existingGym = await Gym.findOne({
    gymName: new RegExp(
      `^${trimmedGymName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i",
    ),
  });

  if (existingGym) {
    return existingGym;
  }

  return Gym.create({
    googlePlaceId: `manual-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    gymName: trimmedGymName,
  });
};

// // BUY PASS
// router.post("/buy", authMiddleware, async (req, res) => {
//   try {
//     console.log("/buy...");
//     const { gymId, gymName, passType } = req.body;
//     const price = toInteger(req.body.price);
//     const normalizedPassType = normalizePassType(passType);
//     const duration = normalizedPassType
//       ? passDurations[normalizedPassType]
//       : null;

//     if (!price || !duration) {
//       return res.status(400).json({
//         message: "Valid price and pass duration are required",
//       });
//     }

//     const gym = await resolveGym({ gymId, gymName });

//     if (!gym) {
//       return res.status(404).json({
//         message: "Gym not found",
//       });
//     }

//     const expiry = buildExpiryDate(duration);

//     const pass = await Pass.create({
//       memberId: req.user.id,

//       gymId: gym._id,

//       gymName: gym.gymName,

//       price,

//       duration,

//       passType: normalizedPassType,

//       expiryDate: expiry,

//       active: true,

//       isActive: true,
//     });

//     res.json(pass);
//   } catch (error) {
//     console.log(error);

//     res.status(500).json({
//       message: "Server error",
//     });
//   }
// });

// router.post("/buy", authMiddleware, async (req, res) => {
//   try {
//     const { gymId, planId } = req.body;

//     const gym = await Gym.findById(gymId);
//     console.log("gym", gym);

//     if (!gym) {
//       return res.status(404).json({
//         message: "Gym not found",
//       });
//     }

//     const plan = gym.plans.id(planId);

//     if (!plan) {
//       return res.status(404).json({
//         message: "Plan not found",
//       });
//     }

//     let expiryDate = null;
//     let remainingVisits = null;

//     if (plan.validityDays) {
//       expiryDate = buildExpiryDate(plan.validityDays);
//     }

//     if (plan.planType === "VISIT_PACK") {
//       remainingVisits = plan.totalVisits;
//     }

//     const pass = await Pass.create({
//       memberId: req.user.id,

//       gymId: gym._id,

//       gymName: gym.gymName,

//       planType: plan.planType,

//       planName: plan.planName,

//       validityDays: plan.validityDays,

//       price: plan.price,

//       totalVisits: plan.totalVisits,

//       remainingVisits,

//       expiryDate,
//     });

//     res.json(pass);
//   } catch (error) {
//     console.log(error);

//     res.status(500).json({
//       message: "Server error",
//     });
//   }
// });

// router.post("/buy", authMiddleware, async (req, res) => {
//   try {
//     const { gymId, passType } = req.body;

//     const gym = await Gym.findById(gymId);

//     if (!gym) {
//       return res.status(404).json({
//         message: "Gym not found",
//       });
//     }

//     const price = gym.passes?.[passType];

//     if (price == null) {
//       return res.status(400).json({
//         message: "Invalid pass type",
//       });
//     }

//     const validityMap = {
//       daily: 1,
//       weekly: 7,
//       monthly: 30,
//       yearly: 365,
//     };

//     const validityDays = validityMap[passType];

//     const pass = await Pass.create({
//       memberId: req.user.id,
//       gymId: gym._id,
//       gymName: gym.gymName,
//       passType,
//       validityDays,
//       price,
//       expiryDate: buildExpiryDate(validityDays),
//     });

//     res.json(pass);
//   } catch (error) {
//     console.log(error);

//     res.status(500).json({
//       message: "Server error",
//     });
//   }
// });
router.post("/buy", authMiddleware, async (req, res) => {
  return res.status(410).json({
    message: "Direct pass creation is disabled. Complete payment first.",
  });
});

// GET ACTIVE PASSES
router.get("/active", authMiddleware, async (req, res) => {
  try {
    await markExpiredPasses(req.user.id);

    const passes = await Pass.find({
      memberId: req.user.id,

      // active: true,
      status: "ACTIVE",
      expiryDate: { $gte: new Date() },
    }).sort({
      createdAt: -1,
    });

    res.json(passes);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

// GET ALL PASSES
router.get("/", authMiddleware, async (req, res) => {
  try {
    await markExpiredPasses(req.user.id);

    const passes = await Pass.find({
      memberId: req.user.id,
    }).sort({
      createdAt: -1,
    });

    res.json(passes);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

export default router;
