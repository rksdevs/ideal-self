import crypto from "crypto";

/**
 * Generate a 6-digit numeric OTP
 * @returns {string} 6-digit OTP
 */
export const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Calculate OTP expiry time
 * @param {number} minutes - Duration in minutes (default: 5)
 * @returns {Date} Expiry date
 */
export const getOTPExpiry = (minutes = 5) => {
  const expiry = new Date();
  expiry.setMinutes(expiry.getMinutes() + minutes);
  return expiry;
};

/**
 * Verify OTP
 * @param {string} inputOtp - OTP provided by user
 * @param {string} storedOtp - OTP stored in database
 * @param {Date} expiry - OTP expiry time
 * @returns {boolean} True if valid and not expired
 */
export const verifyOTP = (inputOtp, storedOtp, expiry) => {
  if (!inputOtp || !storedOtp || !expiry) return false;

  const now = new Date();
  if (now > new Date(expiry)) return false;

  return inputOtp === storedOtp;
};
