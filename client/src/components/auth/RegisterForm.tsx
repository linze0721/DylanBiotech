// src/components/auth/RegisterForm.tsx
"use client";
import type React from "react";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
// ✅ Reusable Hooks
import { useGoogleAuthHandler } from "@/hooks/useGoogleAuthHandler";
import { useOtpFlow } from "@/hooks/useOtpFlow";
import { useAuth } from "@/context/AuthContext";
import { useAuthForm } from "@/hooks/useAuthForm";
import { useFirebasePhoneAuth } from "@/hooks/useFirebasePhoneAuth"; // ✅ New Hook

// ✅ Reusable Components
import { AuthCardLayout } from "./AuthCardLayout";
import { OtpForm } from "./OtpForm";
import { GoogleButton } from "./GoogleButton";
import { AuthErrorAlert } from "./AuthErrorAlert";
import { PasswordField } from "./PasswordField";
import { AuthMethodDivider } from "./AuthMethodDivider";
import { AuthRedirectLink } from "./AuthRedirectLink";
import { GradientButton } from "../common/GradientButton";
import { StyledInput } from "../common/StyledInput";
// ✅ MUI
import {
  Box,
  Typography,
  InputAdornment,
  LinearProgress,
  Fade,
} from "@mui/material";
import { Person, Email, PersonAdd, PhoneAndroid } from "@mui/icons-material";

// ✅ Zod Schema
const registerSchema = z
  .object({
    name: z.string().min(1, "Full name is required"),
    identifier: z.string().min(1, "Email or Mobile Number is required"),
    password: z.string().optional(),
    confirmPassword: z.string().optional(),
  })
  .refine((data) => {
    // If password is provided, confirm password must match
    if (data.password) {
      return data.password === data.confirmPassword;
    }
    return true;
  }, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => {
    // If identifier is email, password is required
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.identifier);
    if (isEmail && !data.password) {
      return false;
    }
    return true;
  }, {
    message: "Password is required for email registration",
    path: ["password"]
  });

type RegisterFormData = z.infer<typeof registerSchema>;

const RegisterForm: React.FC = () => {
  useAuthForm();
  const [step, setStep] = useState<1 | 2>(1);
  const [isOtpMode, setIsOtpMode] = useState(false);
  const [otp, setOtp] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [formData, setFormData] = useState<RegisterFormData | null>(null);
  const [inputType, setInputType] = useState<"email" | "phone">("email");

  const navigate = useNavigate();
  const isMounted = useRef(true);

  const { user, token, setUser, setToken } = useAuth();
  const { handleGoogleAuth, isPending: isGooglePending } = useGoogleAuthHandler();

  // Email OTP Flow
  const {
    sendOtp: sendEmailOtp,
    isSendingOtp: isSendingEmailOtp,
    sendOtpError: sendEmailOtpError,
    verifyOtpAsync: verifyEmailOtpAsync,
    isVerifyingOtp: isVerifyingEmailOtp,
    verifyOtpError: verifyEmailOtpError,
  } = useOtpFlow();

  // Phone Auth Flow
  const {
    sendPhoneOtp,
    verifyPhoneOtp,
    isSendingOtp: isSendingPhoneOtp,
    confirmationResult,
    error: phoneAuthError,
    resetPhoneAuth
  } = useFirebasePhoneAuth();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    trigger,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      identifier: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const identifierValue = watch("identifier");
  const password = watch("password") || "";

  // ✅ Detect Input Type
  useEffect(() => {
    if (!identifierValue) return;
    const isPhone = /^[\d\s\+\-]+$/.test(identifierValue);
    setInputType(isPhone ? "phone" : "email");
  }, [identifierValue]);


  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    return strength;
  };
  const passwordStrength = getPasswordStrength(password);
  const getStrengthColor = (strength: number) => {
    if (strength < 25) return "error";
    if (strength < 50) return "warning";
    if (strength < 75) return "info";
    return "success";
  };

  // ✅ STEP 1: On "Continue" → Validate name & go to Step 2
  const handleContinue = async () => {
    const isNameValid = await trigger("name");
    if (isNameValid) {
      setStep(2);
    }
  };

  // ✅ STEP 2: On Submit → Send OTP
  const onSubmit = async (data: RegisterFormData) => {
    setSubmitError("");
    try {
      if (inputType === "email") {
        // Email Registration
        await sendEmailOtp(data.identifier);
        setFormData(data);
        setIsOtpMode(true);
      } else {
        // Phone Registration
        const formattedPhone = data.identifier.startsWith("+") ? data.identifier : `+91${data.identifier}`;
        const success = await sendPhoneOtp(formattedPhone);
        if (success) {
          setFormData(data);
          setIsOtpMode(true);
        }
      }
    } catch (err: any) {
      setSubmitError("Failed to send OTP. Please try again.");
      console.error("OTP Send Error:", err);
    }
  };

  const handleVerifyOtp = async () => {
    if (!formData) return;

    if (inputType === "email") {
      // Verify Email OTP
      try {
        const userData = await verifyEmailOtpAsync({
          email: formData.identifier,
          otp,
          password: formData.password || "", // Should be present for email
        });
        handleAuthSuccess(userData);
      } catch (error: any) {
        const msg = error.message || "Failed to create account";
        setSubmitError(msg);
      }
    } else {
      // Verify Phone OTP
      const credential = await verifyPhoneOtp(otp);
      if (credential) {
        try {
          const idToken = await credential.user.getIdToken();
          const firebasePhone = credential.user.phoneNumber;

          // Call backend to register/login with phone
          const res = await fetch("/api/auth/firebase-phone-login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              idToken,
              phone: firebasePhone,
              name: formData.name // Pass name for registration
            }),
          });

          if (!res.ok) throw new Error("Registration failed");
          const userData = await res.json();
          handleAuthSuccess(userData);

        } catch (error: any) {
          setSubmitError(error.message || "Failed to create account");
        }
      }
    }
  };

  const handleAuthSuccess = (userData: any) => {
    setUser({
      _id: userData._id,
      name: userData.name,
      email: userData.email || null,
      phone: userData.phone,
      role: userData.role,
      addresses: userData.addresses
    });
    setToken(userData.token);
    localStorage.setItem("token", userData.token);
    localStorage.setItem("user", JSON.stringify(userData));
    navigate("/");
  };

  useEffect(() => {
    if (user && token && isMounted.current) {
      navigate("/");
    }
  }, [user, token, navigate]);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const errorMessage =
    submitError || verifyEmailOtpError?.message || sendEmailOtpError?.message || phoneAuthError || "";

  // ✅ Render Step 1: Only Full Name
  if (step === 1) {
    return (
      <AuthCardLayout
        title="Join RogueThread"
        subtitle="Let's get started"
        icon={<PersonAdd />}
      >
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <StyledInput
              {...field}
              label="Full Name"
              autoComplete="name"
              autoFocus
              error={!!errors.name}
              helperText={errors.name?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />
        <GradientButton
          fullWidth
          onClick={handleContinue}
          disabled={isSubmitting}
        >
          Continue
        </GradientButton>
        <Box sx={{ mt: 3 }}>
          <AuthRedirectLink
            text="Already have an account?"
            href="/login"
            linkText="Sign in here"
          />
        </Box>
      </AuthCardLayout>
    );
  }

  // ✅ Render Step 2: Email/Phone, Password, etc.
  if (isOtpMode) {
    return (
      <AuthCardLayout
        title="Verify Your Account"
        subtitle={`Enter the OTP sent to your ${inputType}`}
        icon={inputType === "email" ? <Email /> : <PhoneAndroid />}
      >
        <OtpForm
          otp={otp}
          setOtp={setOtp}
          onVerify={handleVerifyOtp}
          isVerifying={isVerifyingEmailOtp || (inputType === "phone" && !confirmationResult)}
          onBack={() => {
            setIsOtpMode(false);
            resetPhoneAuth();
          }}
          error={!!verifyEmailOtpError || !!phoneAuthError}
          onResend={() => inputType === "email" ? sendEmailOtp(formData?.identifier || "") : sendPhoneOtp(formData?.identifier || "")}
          expiryTime={600}
        />
      </AuthCardLayout>
    );
  }

  return (
    <AuthCardLayout
      title="Create Your Account"
      subtitle="Complete your registration"
      icon={<PersonAdd />}
    >
      <div id="recaptcha-container"></div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Controller
          name="identifier"
          control={control}
          render={({ field }) => (
            <StyledInput
              {...field}
              label="Email or Mobile Number"
              autoComplete="username"
              error={!!errors.identifier}
              helperText={errors.identifier?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      {inputType === "email" ? <Email color="action" /> : <PhoneAndroid color="action" />}
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />

        {/* Password Fields - Only if Email */}
        <Fade in={inputType === "email"} unmountOnExit>
          <Box>
            <PasswordField
              name="password"
              label="Password"
              control={control}
              error={!!errors.password}
              helperText={errors.password?.message}
              autoComplete="new-password"
            />
            {password && (
              <Box sx={{ mb: 2 }}>
                <LinearProgress
                  variant="determinate"
                  value={passwordStrength}
                  color={getStrengthColor(passwordStrength)}
                  sx={{ borderRadius: 1, height: 6, mb: 1 }}
                />
                <Typography variant="caption" color="text.secondary">
                  Password strength:{" "}
                  {passwordStrength < 25
                    ? "Weak"
                    : passwordStrength < 50
                      ? "Fair"
                      : passwordStrength < 75
                        ? "Good"
                        : "Strong"}
                </Typography>
              </Box>
            )}
            <PasswordField
              name="confirmPassword"
              label="Confirm Password"
              control={control}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword?.message}
              autoComplete="new-password"
            />
          </Box>
        </Fade>

        <AuthErrorAlert message={errorMessage} />

        <GradientButton
          type="submit"
          fullWidth
          loading={isSendingEmailOtp || isSendingPhoneOtp}
          startIcon={<PersonAdd />}
        >
          Create Account
        </GradientButton>

        <AuthMethodDivider text="Or sign up with" />

        <GoogleButton
          onClick={handleGoogleAuth}
          isPending={isGooglePending}
          label="Sign up with Google"
        />

        <AuthRedirectLink
          text="Already have an account?"
          href="/login"
          linkText="Sign in here"
        />
      </form>
    </AuthCardLayout>
  );
};

export default RegisterForm;