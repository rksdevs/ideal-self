import nodemailer from "nodemailer";

// Create Transporter (Gmail)
// Requires App Password if 2FA is on (Recommended)
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // Must be false for port 587
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS, // App Password, not login password
  },
  connectionTimeout: 10000, // 10 seconds
  greetingTimeout: 10000,
  socketTimeout: 10000,
  debug: true, // Temporary debug logging
  logger: true, // Temporary logging to console
});

/**
 * Send OTP verification email via Gmail SMTP
 * @param {string} email - Recipient email
 * @param {string} otp - 6-digit OTP code
 * @returns {Promise<any>} SMTP response
 */
export const sendOTPEmail = async (email, otp) => {
  // ALWAYS Log OTP to console in Dev/Test env
  console.log(`\n================================`);
  console.log(`🔐 OTP for ${email}: ${otp}`);
  console.log(`================================\n`);

  if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
    console.warn(
      "⚠️ GMAIL_USER or GMAIL_PASS is not set. Using Console Log only.",
    );
    return;
  }

  try {
    console.log(`📧 Attempting to send email to ${email} via Gmail...`);

    // Custom Text as requested
    const customText = `This is your ideal-self account verification OTP - ${otp}`;

    const info = await transporter.sendMail({
      from: `"Ideal Self" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: "Your Verification Code",
      text: customText, // Plain text fallback
      html: `
        <div style="font-family: sans-serif; font-size: 16px; color: #333;">
          <p>${customText} <strong>${otp}</strong></p> 
          <p style="color: #666; font-size: 12px; margin-top: 20px;">(Code expires in 5 minutes)</p>
        </div>
      `,
    });

    console.log("✅ Email sent successfully! MessageID:", info.messageId);
    return info;
  } catch (error) {
    console.error("💥 Gmail SMTP Error:", error);
    // Don't throw, let the console OTP fallback work
  }
};
