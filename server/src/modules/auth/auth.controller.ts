// src/controllers/authController.ts
import { CookieOptions, Request, Response } from "express";
import { AuthService } from "./auth.service";
import { UserService } from "../users/user.service";
import { catchAsync } from "../core/utils/catchAsync";
import { ApiResponse } from "../core/utils/response.util";
import { AppError } from "../core/errors/AppError";

const userService = new UserService();
const authService = new AuthService(userService);

// ✅ Centralized Cookie Options
// - Development: Safe for HTTP (Secure: false)
// - Production: Secure for HTTPS (Secure: true, SameSite: None for cross-origin)
const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  path: "/",
};

// 🔐 Email/Password Register
export const register = catchAsync(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  const { user, rawRefreshToken } = await authService.registerWithEmail({
    name,
    email,
    password,
  });

  res.cookie("refreshToken", rawRefreshToken, COOKIE_OPTIONS);
  res.status(201).json(ApiResponse.created("User registered successfully", user));
});

// 🔐 Email/Password Login
export const login = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const { user, rawRefreshToken } = await authService.loginWithEmail(
    email,
    password
  );

  res.cookie("refreshToken", rawRefreshToken, COOKIE_OPTIONS);
  res.json(ApiResponse.success("Login successful", user));
});

// 🔐 Google OAuth
export const googleAuth = catchAsync(async (req: Request, res: Response) => {
  const { idToken, email, name, avatar } = req.body;
  const { user, rawRefreshToken } = await authService.loginWithGoogle(
    idToken, { email, name, avatar }
  );

  res.cookie("refreshToken", rawRefreshToken, COOKIE_OPTIONS);
  res.json(ApiResponse.success("Google login successful", user));
});

// 🔐 Send OTP
export const sendOtp = catchAsync(async (req: Request, res: Response) => {
  await authService.sendOtp(req.body.email);
  res.json(ApiResponse.success("OTP sent to your email"));
});

// 🔐 Verify OTP
export const verifyOtp = catchAsync(async (req: Request, res: Response) => {
  const { user, rawRefreshToken } = await authService.loginWithOtp(
    req.body.email,
    req.body.otp,
    req.body.password
  );

  res.cookie("refreshToken", rawRefreshToken, COOKIE_OPTIONS);
  res.json(ApiResponse.success("OTP verification successful", user));
});

// 🔍 Check Email
export const checkEmail = catchAsync(async (req: Request, res: Response) => {
  const exists = await authService.checkEmailExists((req.query.email as string));
  res.json(ApiResponse.success("Email check completed", { exists }));
});

// 🔁 Refresh Access Token (reads cookie automatically)
export const refreshAccessToken = catchAsync(async (req: Request, res: Response) => {
  const rawRefreshToken = req.cookies.refreshToken;

  if (!rawRefreshToken) {
    throw new AppError("No refresh token provided", 401);
  }

  const { accessToken, rawRefreshToken: newRawRefreshToken } =
    await authService.refreshTokens(rawRefreshToken);

  res.cookie("refreshToken", newRawRefreshToken, COOKIE_OPTIONS);
  res.json(ApiResponse.success("Token refreshed successfully", { token: accessToken }));
});

// 🔐 Reset Password
export const resetPassword = catchAsync(async (req: Request, res: Response) => {
  const { user, rawRefreshToken } = await authService.resetPassword(
    req.body.email,
    req.body.otp,
    req.body.newPassword
  );

  res.cookie("refreshToken", rawRefreshToken, COOKIE_OPTIONS);
  res.json(ApiResponse.success("Password reset successfully", user));
});

// 📱 Firebase Phone Login
export const firebasePhoneLogin = catchAsync(async (req: Request, res: Response) => {
  const { user, rawRefreshToken } = await authService.loginWithPhone(
    req.body.idToken,
    req.body.phone
  );

  res.cookie("refreshToken", rawRefreshToken, COOKIE_OPTIONS);
  res.json(ApiResponse.success("Phone login successful", user));
});

// 🚪 Logout
export const logout = catchAsync(async (req: Request, res: Response) => {
  const rawRefreshToken = req.cookies.refreshToken;
  await authService.logout(rawRefreshToken);

  res.clearCookie("refreshToken", { path: "/" });
  res.json(ApiResponse.success("Logged out successfully"));
});
