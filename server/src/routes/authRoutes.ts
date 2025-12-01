import { Router } from "express";
import {
  googleAuth,
  sendOtp,
  verifyOtp,
  checkEmail,
  refreshAccessToken,
  resetPassword,
  firebasePhoneLogin,
  login,
  logout,
  register, // ✅ Imported register
} from "../controllers/authController";
import { validate } from "../middleware/validationMiddleware";
import {
  loginSchema,
  registerSchema, // ✅ Imported registerSchema
  googleAuthSchema,
  sendOtpSchema,
  verifyOtpSchema,
  checkEmailSchema,
  resetPasswordSchema,
  firebasePhoneLoginSchema,
} from "../validations/authValidations";
import { authLimiter, registerLimiter } from "../middleware/rateLimiter"; // ✅ Imported rate limiters

const router = Router();

// 🔐 Apply rate limiting to sensitive routes
router.post("/register", registerLimiter, validate(registerSchema), register);
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/logout", logout);
router.post("/google", authLimiter, validate(googleAuthSchema), googleAuth);
router.post("/send-otp", authLimiter, validate(sendOtpSchema), sendOtp);
router.post("/verify-otp", authLimiter, validate(verifyOtpSchema), verifyOtp);
router.get("/check-email", validate(checkEmailSchema), checkEmail);
router.post("/refresh-token", refreshAccessToken); // No validation needed (uses cookie)
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), resetPassword);
router.post("/firebase-phone-login", authLimiter, validate(firebasePhoneLoginSchema), firebasePhoneLogin);

export default router;
