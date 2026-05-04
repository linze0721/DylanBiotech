// src/components/auth/OtpForm.tsx
"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { ArrowBack, Refresh, Timer } from "@mui/icons-material";

interface OtpFormProps {
  otp: string;
  setOtp: (otp: string) => void;
  onVerify: () => void;
  isVerifying: boolean;
  onBack: () => void;
  error?: boolean;
  onResend?: () => void;
  expiryTime?: number;
}

export const OtpForm: React.FC<OtpFormProps> = ({
  otp,
  setOtp,
  onVerify,
  isVerifying,
  onBack,
  error,
  onResend,
  expiryTime = 600,
}) => {
  const [localOtp, setLocalOtp] = useState(otp);
  const [timeLeft, setTimeLeft] = useState(expiryTime);

  useEffect(() => {
    setLocalOtp(otp);
  }, [otp]);

  useEffect(() => {
    if (error && localOtp) {
      setLocalOtp("");
      setOtp("");
    }
  }, [error, localOtp, setOtp]);

  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d{0,6}$/.test(value)) {
      setLocalOtp(value);
      setOtp(value);
    }
  };

  const handleVerify = () => {
    if (localOtp.length === 6 && timeLeft > 0) {
      onVerify();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isExpired = timeLeft <= 0;
  const isTimerWarning = timeLeft < 60;

  return (
    <div className="text-center relative">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="absolute left-4 top-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
        type="button"
      >
        <ArrowBack className="text-gray-500" />
      </button>

      <h6 className="text-lg font-semibold text-gray-800 mb-1">Enter 6-digit code</h6>
      <p className="text-sm text-gray-500 mb-2">We sent a code to your email</p>

      {/* Timer */}
      <div className="mb-4 flex items-center justify-center gap-1.5">
        <Timer fontSize="small" className={isTimerWarning ? "text-red-500" : "text-gray-400"} />
        <span className={`text-sm ${isTimerWarning ? "text-red-500 font-bold" : "text-gray-500"}`}>
          Expires in: {formatTime(timeLeft)}
        </span>
      </div>

      {/* OTP Input */}
      <input
        type="text"
        value={localOtp}
        onChange={handleChange}
        placeholder="000000"
        maxLength={6}
        disabled={isExpired || isVerifying}
        className={`w-full max-w-[200px] mx-auto block text-center text-2xl tracking-[8px] px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all
          ${error ? "border-red-400 focus:ring-red-300" : "border-gray-300 focus:ring-indigo-400 focus:border-indigo-500"}
          ${(isExpired || isVerifying) ? "opacity-50 cursor-not-allowed bg-gray-50" : "bg-white"}
        `}
      />
      {(isExpired || error) && (
        <p className={`text-xs mt-1 ${isExpired ? "text-gray-500" : "text-red-500"}`}>
          {isExpired ? "Code expired. Please request a new one." : error ? "Invalid code. Try again." : ""}
        </p>
      )}

      {/* Verify Button */}
      <button
        onClick={handleVerify}
        disabled={localOtp.length !== 6 || isExpired || isVerifying}
        className="w-full mt-6 py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold rounded-lg hover:from-indigo-600 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isVerifying ? (
          <span className="flex items-center justify-center gap-2">
            Verifying...
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </span>
        ) : (
          "Verify Code"
        )}
      </button>

      {/* Resend Button */}
      {(isTimerWarning || error) && onResend && (
        <button
          onClick={onResend}
          disabled={isVerifying}
          className="mt-4 inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors disabled:opacity-50"
        >
          <Refresh fontSize="small" />
          {isExpired ? "Request New Code" : "Resend Code"}
        </button>
      )}
    </div>
  );
};