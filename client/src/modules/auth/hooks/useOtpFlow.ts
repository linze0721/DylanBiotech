// src/hooks/auth/useOtpFlow.ts
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { authAPI } from '@/api/authAPI';

export const useOtpFlow = (onSuccess?: () => void) => {
  const navigate = useNavigate();

  const sendOtp = useMutation({
    mutationFn: async (email: string) => {
      return authAPI.sendOtp(email);
    },
  });

  const verifyOtp = useMutation({
    mutationFn: async ({ email, otp, password }: { email: string; otp: string; password?: string }) => {
      return authAPI.verifyOtp(email, otp, password);
    },
    onSuccess: () => {
      if (onSuccess) onSuccess();
      else navigate("/");
    },
  });

  return {
    sendOtp: sendOtp.mutateAsync,
    resendOtp: sendOtp.mutateAsync,
    isSendingOtp: sendOtp.isPending,
    sendOtpError: sendOtp.error,

    // ✅ EXPOSE THE ASYNC VERSION THAT RETURNS DATA
    verifyOtpAsync: verifyOtp.mutateAsync, // ← ADD THIS
    verifyOtp: verifyOtp.mutate, // keep for side-effect usage if needed
    isVerifyingOtp: verifyOtp.isPending,
    verifyOtpError: verifyOtp.error,
  };
};