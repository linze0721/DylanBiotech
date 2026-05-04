// src/components/auth/ForgotPasswordForm.tsx
"use client";

import type React from "react";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useOtpFlow } from '@/modules/auth/hooks/useOtpFlow';
import { useAuth } from '@/modules/auth/store/useAuthStore';
import { useAuthForm } from '@/modules/auth/hooks/useAuthForm';
import { useNavigate } from "react-router-dom";

// ✅ Reusable Components
import { OtpForm } from "./OtpForm";
import { AuthCardLayout } from "./AuthCardLayout";
import { AuthErrorAlert } from "./AuthErrorAlert";
import { PasswordField } from "./PasswordField";

// ✅ Icons only
import { ArrowBack, Email, Lock } from "@mui/icons-material";

// ✅ Zod Schema
const emailSchema = z.object({
  email: z.string().email("Please enter a valid email"),
});

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(
        /[^A-Za-z0-9]/,
        "Password must contain at least one special character"
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type EmailFormData = z.infer<typeof emailSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

interface ForgotPasswordFormProps {
  onBack: () => void;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  onBack,
}) => {
  useAuthForm(["/login", "/register"]);

  const navigate = useNavigate();
  const { setUser, setToken } = useAuth();
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  // ✅ Reuse OTP Flow
  const {
    sendOtp,
    isSendingOtp,
    sendOtpError,
    isVerifyingOtp,
    verifyOtpError,
  } = useOtpFlow(() => {
    console.log("OTP verified — handled manually");
  });

  // ✅ Step 1: Email Form
  const {
    control: emailControl,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors },
  } = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  // ✅ Step 3: Password Form
  const {
    control: passwordControl,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors, isSubmitting },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmitEmail = (data: EmailFormData) => {
    setEmail(data.email);
    sendOtp(data.email)
      .then(() => setStep("otp"))
      .catch(() => {});
  };

  const handleVerifyOtp = () => {
    console.log("✅ Setting step to password — OTP will be verified in reset-password");
    setStep("password");
  };

  const onSubmitPassword = async (data: PasswordFormData) => {
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword: data.password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to reset password");
      }

      const result = await response.json();

      const userData = result.user;
      const token = result.token;

      setUser(userData);
      setToken(token);
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userData));

      console.log("✅ Password reset — logged in");
      navigate("/");
    } catch (error: any) {
      console.error("Password reset error:", error);
    }
  };

  const errorMessage =
    emailErrors.email?.message ||
    passwordErrors.password?.message ||
    passwordErrors.confirmPassword?.message ||
    verifyOtpError?.message ||
    sendOtpError?.message ||
    "";

  return (
    <AuthCardLayout
      title={
        step === "email"
          ? "Reset Password"
          : step === "otp"
          ? "Verify OTP"
          : "Set New Password"
      }
      subtitle={
        step === "email"
          ? "Enter your email to receive a reset code"
          : step === "otp"
          ? "Enter the 6-digit code sent to your email"
          : "Create a new password for your account"
      }
      icon={step === "password" ? <Lock /> : <Email />}
    >
      {/* Back button */}
      <button
        onClick={
          step === "email"
            ? onBack
            : () => setStep(step === "otp" ? "email" : "otp")
        }
        className="absolute left-4 top-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
      >
        <ArrowBack className="text-gray-500" />
      </button>

      <AuthErrorAlert message={errorMessage} />

      {step === "email" && (
        <form onSubmit={handleEmailSubmit(onSubmitEmail)}>
          <Controller
            name="email"
            control={emailControl}
            render={({ field }) => (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Email fontSize="small" />
                  </div>
                  <input
                    {...field}
                    type="email"
                    autoComplete="email"
                    autoFocus
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-500 transition-all ${emailErrors.email ? "border-red-400" : "border-gray-300"}`}
                    placeholder="Email Address"
                  />
                </div>
                {emailErrors.email && (
                  <p className="text-xs text-red-500 mt-1">{emailErrors.email.message}</p>
                )}
              </div>
            )}
          />

          <button
            type="submit"
            disabled={isSendingOtp}
            className="w-full py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold rounded-lg hover:from-indigo-600 hover:to-indigo-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSendingOtp ? (
              <>
                Sending OTP...
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </>
            ) : (
              <>
                <Email fontSize="small" /> Send Reset Code
              </>
            )}
          </button>
        </form>
      )}

      {step === "otp" && (
        <OtpForm
          otp={otp}
          setOtp={setOtp}
          onVerify={handleVerifyOtp}
          isVerifying={isVerifyingOtp}
          onBack={() => setStep("email")}
          error={!!verifyOtpError}
        />
      )}

      {step === "password" && (
        <form onSubmit={handlePasswordSubmit(onSubmitPassword)}>
          <PasswordField
            name="password"
            label="New Password"
            control={passwordControl}
            error={!!passwordErrors.password}
            helperText={passwordErrors.password?.message}
            autoComplete="new-password"
          />

          <PasswordField
            name="confirmPassword"
            label="Confirm New Password"
            control={passwordControl}
            error={!!passwordErrors.confirmPassword}
            helperText={passwordErrors.confirmPassword?.message}
            autoComplete="new-password"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-4 py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold rounded-lg hover:from-indigo-600 hover:to-indigo-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Lock fontSize="small" />
            {isSubmitting ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      )}
    </AuthCardLayout>
  );
};
