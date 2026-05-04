import { useGoogleAuth } from "./useGoogleAuth";
import { useNavigate } from "react-router-dom";

export const useGoogleAuthHandler = (onSuccess?: () => void) => {
  const googleAuth = useGoogleAuth();
  const navigate = useNavigate();

  const handleGoogleAuth = () => {
    googleAuth.mutate(undefined, {
      onSuccess: () => {
        if (onSuccess) onSuccess();
        else navigate("/"); // ← Navigate only when popup securely resolves
      },
    });
  };

  return {
    handleGoogleAuth,
    isPending: googleAuth.isPending,
    error: googleAuth.error,
  };
};