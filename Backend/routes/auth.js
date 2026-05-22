import express from "express";
import { register, login,updateProfile } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.put("/me", protect, updateProfile);

router.get("/test", (req, res) => {
  res.send("Auth Route Working");
});

export default router;