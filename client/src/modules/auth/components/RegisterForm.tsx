// src/components/auth/RegisterForm.tsx
"use client";
import type React from "react";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
// ✅ Reusable Hooks
import { useGoogleAuthHandler } from '@/modules/auth/hooks/useGoogleAuthHandler';
import { useOtpFlow } from '@/modules/auth/hooks/useOtpFlow';
import { useAuth } from '@/modules/auth/store/useAuthStore';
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
import { GradientButton } from '@dylan/ui';
import { StyledInput } from '@dylan/ui';

// ✅ Icons only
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
    if (data.password) {
      return data.password === data.confirmPassword;
    }
    return true;
  }, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => {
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

  const {
    sendOtp: sendEmailOtp,
    isSendingOtp: isSendingEmailOtp,
    sendOtpError: sendEmailOtpError,
    verifyOtpAsync: verifyEmailOtpAsync,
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
    if (strength < 25) return "bg-red-500";
    if (strength < 50) return "bg-orange-500";
    if (strength < 75) return "bg-blue-500";
    return "bg-green-500";
  };
  const getStrengthLabel = (strength: number) => {
    if (strength < 25) return "Weak";
    if (strength < 50) return "Fair";
    if (strength < 75) return "Good";
    return "Strong";
  };

  const handleContinue = async () => {
    const isNameValid = await trigger("name");
    if (isNameValid) {
      setStep(2);
    }
  };

  const onSubmit = async (data: RegisterFormData) => {
    setSubmitError("");
    try {
      if (inputType === "email") {
        await sendEmailOtp(data.identifier);
        setFormData(data);
        setIsOtpMode(true);
      } else {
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
      try {
        const userData = await verifyEmailOtpAsync({
          email: formData.identifier,
          otp,
          password: formData.password || "",
        });
        handleAuthSuccess(userData);
      } catch (error: any) {
        const msg = error.message || "Failed to create account";
        setSubmitError(msg);
      }
    } else {
      const credential = await verifyPhoneOtp(otp);
      if (credential) {
        try {
          const idToken = await credential.user.getIdToken();
          const firebasePhone = credential.user.phoneNumber;
          const userData = await authAPI.firebasePhoneLogin(idToken, firebasePhone || "", formData.name);
          handleAuthSuccess(userData);
        } catch (error: any) {
          setSubmitError(error.message || "Failed to create account");
        }
      }
    }
  };

  const handleAuthSuccess = (userData: any) => {
    const userObj = userData;
    setUser({
      _id: userObj._id,
      name: userObj.name,
      email: userObj.email || null,
      phone: userObj.phone,
      role: userObj.role,
      addresses: userObj.addresses
    });
    setToken(userObj.token);
    localStorage.setItem("token", userObj.token);
    localStorage.setItem("user", JSON.stringify(userObj));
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
        title="Join roguethread"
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
              InputProps={{
                startAdornment: (
                  <div className="flex items-center pl-3 text-gray-400">
                    <Person fontSize="small" />
                  </div>
                ),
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
        <div className="mt-6">
          <AuthRedirectLink
            text="Already have an account?"
            href="/login"
            linkText="Sign in here"
          />
        </div>
      </AuthCardLayout>
    );
  }

  // ✅ Render Step 2: OTP mode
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

        {/* Password Fields - Only if Email */}
        {inputType === "email" && (
          <div className="transition-all duration-300">
            <PasswordField
              name="password"
              label="Password"
              control={control}
              error={!!errors.password}
              helperText={errors.password?.message}
              autoComplete="new-password"
            />
            {password && (
              <div className="mb-4">
                <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden mb-1">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${getStrengthColor(passwordStrength)}`}
                    style={{ width: `${passwordStrength}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500">
                  Password strength: {getStrengthLabel(passwordStrength)}
                </p>
              </div>
            )}
            <PasswordField
              name="confirmPassword"
              label="Confirm Password"
              control={control}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword?.message}
              autoComplete="new-password"
            />
          </div>
        )}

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