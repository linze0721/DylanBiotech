// src/components/auth/LoginForm.tsx
"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useAuth } from '@/modules/auth/store/useAuthStore';
import { useForm, Controller, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDebounce } from "use-debounce";

// ✅ Reusable Hooks
import { useFirebaseAuthRedirect } from '@/modules/auth/hooks/useFirebaseAuthRedirect';
import { useGoogleAuthHandler } from '@/modules/auth/hooks/useGoogleAuthHandler';
import { useOtpFlow } from '@/modules/auth/hooks/useOtpFlow';
import { useAuthForm } from '@/modules/auth/hooks/useAuthForm';
import { useFirebasePhoneAuth } from '@/modules/auth/hooks/useFirebasePhoneAuth';
import { authAPI } from "@/api/authAPI";

// ✅ Reusable Components
import { AuthCardLayout } from "./AuthCardLayout";
import { OtpForm } from "./OtpForm";
import { GoogleButton } from "./GoogleButton";
import { AuthErrorAlert } from "./AuthErrorAlert";
import { PasswordField } from "./PasswordField";
import { AuthMethodDivider } from "./AuthMethodDivider";
import { AuthRedirectLink } from "./AuthRedirectLink";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { GradientButton } from '@dylan/ui';
import { StyledInput } from '@dylan/ui';

// ✅ Icons only
import { Email, Login as LoginIcon, PhoneAndroid } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

// ✅ Zod Schema
const loginSchema = z.object({
  identifier: z.string().min(1, { message: "Email or Mobile Number is required" }),
  password: z.string().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

// ✅ Main Component
const LoginForm: React.FC = () => {
  useAuthForm();

  const { user, token, login, loginWithOtp, setUser, setToken } = useAuth();
  const navigate = useNavigate();

  const [rememberMe, setRememberMe] = useState(false);
  const [isForgotPasswordMode, setIsForgotPasswordMode] = useState(false);
  const [isOtpMode, setIsOtpMode] = useState(false);
  const [otp, setOtp] = useState("");
  const [inputType, setInputType] = useState<"email" | "phone">("email");

  useFirebaseAuthRedirect();

  const { handleGoogleAuth, isPending: isGooglePending } = useGoogleAuthHandler();

  const {
    sendOtp: sendEmailOtp,
    isSendingOtp: isSendingEmailOtp,
    sendOtpError: sendEmailOtpError,
    isVerifyingOtp: isVerifyingEmailOtp,
    verifyOtpError: verifyEmailOtpError,
  } = useOtpFlow();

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
    formState: { errors },
    setError,
    clearErrors,
    getValues,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const identifierValue = useWatch({ control, name: "identifier" });
  const [debouncedIdentifier] = useDebounce(identifierValue, 500);

  useEffect(() => {
    if (!identifierValue) return;
    const isPhone = /^[\d\s\+\-]+$/.test(identifierValue);
    setInputType(isPhone ? "phone" : "email");
  }, [identifierValue]);

  useEffect(() => {
    if (!debouncedIdentifier || inputType === "phone") return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(debouncedIdentifier)) {
      clearErrors("identifier");
      return;
    }

    const controller = new AbortController();

    const validateEmailAvailability = async () => {
      try {
        const data = await authAPI.checkEmailAvailability(debouncedIdentifier);

        if (controller.signal.aborted) return;

        if (!data.exists) {
          setError("identifier", {
            type: "manual",
            message: "This email is not registered",
          });
        } else {
          clearErrors("identifier");
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== "AbortError") {
          console.error("Failed to validate email:", err);
        }
      }
    };

    validateEmailAvailability();

    return () => {
      controller.abort();
    };
  }, [debouncedIdentifier, inputType, setError, clearErrors]);

  const onSubmit = async (data: LoginFormData) => {
    try {
      if (inputType === "email") {
        if (!data.password) {
          setError("password", { message: "Password is required" });
          return;
        }
        await login(data.identifier, data.password, rememberMe);
      } else {
        const formattedPhone = data.identifier.startsWith("+") ? data.identifier : `+91${data.identifier}`;
        const success = await sendPhoneOtp(formattedPhone);
        if (success) {
          setIsOtpMode(true);
        }
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error("Login error:", error.message);
      }
    }
  };

  const handleVerifyOtp = async () => {
    if (inputType === "email") {
      try {
        await loginWithOtp(getValues("identifier"), otp);
      } catch (error) {
        console.error("Email OTP Error", error);
      }
    } else {
      const credential = await verifyPhoneOtp(otp);
      if (credential) {
        try {
          const idToken = await credential.user.getIdToken();
          const firebasePhone = credential.user.phoneNumber;

          const userData = await authAPI.firebasePhoneLogin(idToken, firebasePhone || "");

          const userObj = userData;
          setUser({
            _id: userObj._id,
            name: userObj.name,
            phone: userObj.phone,
            email: userObj.email || null,
            role: userObj.role,
            addresses: userObj.addresses
          });
          setToken(userObj.token);
          localStorage.setItem("token", userObj.token);
          localStorage.setItem("user", JSON.stringify(userObj));
          navigate("/");

        } catch (err) {
          console.error("Backend Phone Login Error", err);
        }
      }
    }
  };

  const handleSendEmailOtp = async () => {
    try {
      await sendEmailOtp(getValues("identifier"));
      setIsOtpMode(true);
    } catch (err) {
      // Error handled by hook
    }
  };

  useEffect(() => {
    if (user && token) {
      const redirectPath = sessionStorage.getItem('redirectAfterLogin');
      if (redirectPath) {
        sessionStorage.removeItem('redirectAfterLogin');
        navigate(redirectPath);
      } else {
        navigate("/");
      }
    }
  }, [user, token, navigate]);

  const errorMessage =
    errors.identifier?.message ||
    errors.password?.message ||
    verifyEmailOtpError?.message ||
    sendEmailOtpError?.message ||
    phoneAuthError ||
    "";

  if (isForgotPasswordMode) {
    return <ForgotPasswordForm onBack={() => setIsForgotPasswordMode(false)} />;
  }

  return (
    <AuthCardLayout
      title="Welcome Back"
      subtitle="Sign in to your roguethread account"
      icon={<LoginIcon />}
    >
      <div id="recaptcha-container"></div>

      {isOtpMode ? (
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
          onResend={() => inputType === "email" ? sendEmailOtp(getValues("identifier")) : sendPhoneOtp(getValues("identifier"))}
          expiryTime={600}
        />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="identifier"
            control={control}
            render={({ field, fieldState }) => (
              <StyledInput
                {...field}
                label="Email or Mobile Number"
                autoComplete="username"
                autoFocus
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                InputProps={{
                  startAdornment: (
                    <div className="flex items-center pl-3 text-gray-400">
                      {inputType === "email" ? <Email fontSize="small" /> : <PhoneAndroid fontSize="small" />}
                    </div>
                  ),
                }}
              />
            )}
          />

          {/* Password Field - Only show if input looks like email */}
          {inputType === "email" && (
            <div className="transition-all duration-300">
              <PasswordField
                name="password"
                label="Password"
                control={control}
                error={!!errors.password}
                helperText={errors.password?.message}
              />

              <div className="flex justify-between items-center mb-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-600">Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsForgotPasswordMode(true)}
                  className="text-sm font-semibold text-indigo-600 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            </div>
          )}

          <AuthErrorAlert message={errorMessage} />

          <GradientButton
            type="submit"
            fullWidth
            loading={isSendingPhoneOtp}
            startIcon={inputType === "email" ? <LoginIcon /> : <PhoneAndroid />}
          >
            {inputType === "email" ? "Sign In" : "Send OTP"}
          </GradientButton>

          {inputType === "email" && (
            <button
              type="button"
              onClick={handleSendEmailOtp}
              disabled={isSendingEmailOtp}
              className="w-full mt-2 py-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors disabled:opacity-50"
            >
              {isSendingEmailOtp ? "Sending..." : "Login with Email OTP instead"}
            </button>
          )}

          <AuthMethodDivider />

          <GoogleButton
            onClick={handleGoogleAuth}
            isPending={isGooglePending}
            label="Sign in with Google"
          />

          <AuthRedirectLink
            text="Don't have an account?"
            href="/register"
            linkText="Sign up here"
          />
        </form>
      )}
    </AuthCardLayout>
  );
};

export default LoginForm;