import {
  generateOTP,
  getOTPExpiry,
  verifyOTP,
} from "../services/otpService.js";
import { sendOTPEmail } from "../services/emailService.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";

// Classic Signup: Create User (Unverified) -> Send OTP
export const signup = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ error: "Email already in use" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const otp = generateOTP();
    const otpExpiry = getOTPExpiry();

    // Create user but mark as unverified
    // Note: We might need to store `name` if schema supports it or handle it later.
    // Assuming schema support or ignoring name for MVP if not present.
    // But better to save name if passed.

    const user = await prisma.user.create({
      data: {
        email,
        password: passwordHash, // Storing password now
        otpCode: otp,
        otpExpiry: otpExpiry,
        otpAttempts: 0,
        emailVerified: false,
        // name: name // Add this if User model has name, otherwise skip or update schema
      },
    });

    // Send email in background (non-blocking) to prevent timeouts
    sendOTPEmail(email, otp);

    res.status(201).json({
      message: "Account created. Please verify OTP.",
      email: user.email,
      requiresVerification: true,
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Classic Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Check if verified
    if (!user.emailVerified) {
      // Option: Resend OTP here if needed?
      // For now, just block.
      return res
        .status(403)
        .json({ error: "Account not verified. Please verify your email." });
    }

    const isMatch = await bcrypt.compare(password, user.password || "");
    // Handle case where passwordHash might be null (if migrated from OTP-only)

    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    res.json({
      user: { id: user.id, email: user.email, role: user.role },
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Verify OTP (Activation)
export const verifyOTPCode = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (user.otpAttempts >= 3) {
      return res.status(429).json({ error: "Too many failed attempts." });
    }

    const isValid = verifyOTP(otp, user.otpCode, user.otpExpiry);

    if (!isValid) {
      await prisma.user.update({
        where: { email },
        data: { otpAttempts: { increment: 1 } },
      });
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    // Activate Account
    const updatedUser = await prisma.user.update({
      where: { email },
      data: {
        otpCode: null,
        otpExpiry: null,
        otpAttempts: 0,
        emailVerified: true,
      },
    });

    // Return Token (Auto-login after verify)
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "30d" },
    );

    res.status(200).json({
      message: "Verified successfully",
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        emailVerified: true,
      },
    });
  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({ error: "Verification failed" });
  }
};

// Remove requestOTP or keep for "resend" functionality?
// Let's keep requestOTP but only for existing users or resend flow.
export const requestOTP = async (req, res) => {
  // Logic for resend OTP (if user manages to ask for it again)
  // ...
  // For simplicity, just reusing the logic:
  const { email } = req.body;
  const otp = generateOTP();
  const otpExpiry = getOTPExpiry();

  // Only update if user exists
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(404).json({ error: "User not found" });

  await prisma.user.update({
    where: { email },
    data: { otpCode: otp, otpExpiry: otpExpiry, otpAttempts: 0 },
  });

  await sendOTPEmail(email, otp);
  res.json({ message: "OTP resent" });
};
