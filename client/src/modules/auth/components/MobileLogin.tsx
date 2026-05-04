// src/components/auth/MobileLogin.tsx
import React, { useState, useEffect, useRef } from "react";
import { useAuth } from '@/modules/auth/store/useAuthStore';
import { auth } from "@/lib/firebaseClient";
import { signInWithPhoneNumber, RecaptchaVerifier } from "firebase/auth";
import { OtpForm } from "./OtpForm";
import { useNavigate } from "react-router-dom";

interface FirebasePhoneLoginResponse {
  _id: string;
  name: string;
  phone: string;
  email: string | null;
  role: "user" | "admin";
  token: string;
}

interface MobileLoginProps {
  onBack?: () => void;
}

export const MobileLogin: React.FC<MobileLoginProps> = ({ onBack }) => {
  const [phone, setPhone] = useState("+91");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const { setUser, setToken } = useAuth();
  const recaptchaInitialized = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    const initRecaptcha = () => {
      if (!recaptchaInitialized.current) {
        const container = document.getElementById("recaptcha-container");
        if (container) {
          if (window.recaptchaVerifier) {
            window.recaptchaVerifier.clear();
          }
          window.recaptchaVerifier = new RecaptchaVerifier(
            auth,
            "recaptcha-container",
            {
              size: "invisible",
              callback: (response: any) => {
                console.log("reCAPTCHA solved:", response);
              },
              "expired-callback": () => {
                console.log("reCAPTCHA expired");
              },
            }
          );
          recaptchaInitialized.current = true;
          console.log("✅ reCAPTCHA verifier initialized");
        }
      }
    };

    const timer = setTimeout(initRecaptcha, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleSendOtp = async () => {
    if (!phone || phone.length < 10) {
      setError("Please enter a valid phone number");
      return;
    }

    setIsSendingOtp(true);
    setError("");
    try {
      const container = document.getElementById("recaptcha-container");
      if (!container) throw new Error("reCAPTCHA container not found");

      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
      }

      window.recaptchaVerifier = new RecaptchaVerifier(
        auth,
        "recaptcha-container",
        { size: "invisible" }
      );

      const confirmation = await signInWithPhoneNumber(
        auth,
        phone,
        window.recaptchaVerifier
      );
      setConfirmationResult(confirmation);
    } catch (err: any) {
      console.error("Firebase OTP Error:", err);
      setError("Failed to send OTP. Please try again.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!confirmationResult || !otp) return;

    try {
      setError("");
      const credential = await confirmationResult.confirm(otp);
      const idToken = await credential.user.getIdToken();
      const firebasePhone = credential.user.phoneNumber;

      const res = await fetch("/api/v1/auth/firebase-phone-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, phone: firebasePhone }),
      });

      if (!res.ok) throw new Error("Authentication failed");

      const userData: FirebasePhoneLoginResponse = await res.json();

      setUser({
        _id: userData._id,
        name: userData.name,
        phone: userData.phone,
        email: userData.email || "",
        role: userData.role,
        addresses: [],
      });
      setToken(userData.token);
      localStorage.setItem("token", userData.token);
      localStorage.setItem("user", JSON.stringify({
        _id: userData._id,
        name: userData.name,
        phone: userData.phone,
        email: userData.email,
        role: userData.role,
      }));
      navigate("/");
    } catch (err: any) {
      setError("Verification failed. Please try again.");
    }
  };

  return (
    <div className="p-4">
      <div id="recaptcha-container" style={{ display: "none" }}></div>

      {!confirmationResult ? (
        <div>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+919876543210"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handleSendOtp}
            disabled={isSendingOtp}
            className="w-full mt-4 py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold rounded-lg hover:from-indigo-600 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSendingOtp ? (
              <span className="flex items-center justify-center gap-2">
                Sending OTP...
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </span>
            ) : (
              "Send OTP"
            )}
          </button>

          {onBack && (
            <button
              onClick={onBack}
              className="w-full mt-2 py-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
            >
              Back to Login
            </button>
          )}

          {error && (
            <p className="mt-2 text-center text-sm text-red-500">{error}</p>
          )}
        </div>
      ) : (
        <OtpForm
          otp={otp}
          setOtp={setOtp}
          onVerify={handleVerifyOtp}
          isVerifying={false}
          onBack={() => {
            setConfirmationResult(null);
            if (window.recaptchaVerifier) {
              window.recaptchaVerifier.clear();
              delete window.recaptchaVerifier;
            }
            recaptchaInitialized.current = false;
          }}
          error={!!error}
          onResend={handleSendOtp}
          expiryTime={600}
        />
      )}
    </div>
  );
};