import express from "express";
import * as authController from "../controllers/auth.js";

const router = express.Router();

// Register/Signup
router.post("/signup", authController.signup);

// Login
router.post("/login", authController.login);

// OTP Routes
router.post("/request-otp", authController.requestOTP);
router.post("/verify-otp", authController.verifyOTPCode);

export default router;
