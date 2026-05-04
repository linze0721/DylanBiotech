// src/components/auth/AuthErrorAlert.tsx
import { motion } from "framer-motion";

const MotionDiv = motion.div as any;

export const AuthErrorAlert: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;

  return (
    <MotionDiv
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
        {message}
      </div>
    </MotionDiv>
  );
};
