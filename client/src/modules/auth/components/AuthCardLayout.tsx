// src/components/auth/AuthCardLayout.tsx
"use client";

import type React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowBack } from "@mui/icons-material";

// Workaround for framer-motion v12 type issues
const MotionDiv = motion.div as any;

interface AuthCardLayoutProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const containerVariants: any = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const cardVariants: any = {
  hidden: { scale: 0.8, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { duration: 0.5, ease: "easeOut", delay: 0.2 },
  },
};

export const AuthCardLayout: React.FC<AuthCardLayoutProps> = ({
  title,
  subtitle,
  icon,
  children,
}) => {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex items-center justify-center py-8 px-4 relative"
      style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
    >
      {/* Back to Home Button */}
      <button
        onClick={() => navigate("/")}
        title="Back to Home"
        className="absolute top-6 left-6 p-2.5 rounded-full text-white bg-white/10 backdrop-blur-lg hover:bg-white/20 transition-all"
      >
        <ArrowBack />
      </button>

      <div className="w-full max-w-md">
        <MotionDiv variants={containerVariants} initial="hidden" animate="visible">
          <MotionDiv variants={cardVariants}>
            <div className="rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl bg-white/95">
              <div className="p-8 sm:p-10">
                {/* Icon + Title */}
                <div className="flex flex-col items-center mb-8">
                  <MotionDiv
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                  >
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white mb-4">
                      {icon}
                    </div>
                  </MotionDiv>

                  <MotionDiv
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                  >
                    <h1
                      className="text-2xl sm:text-3xl font-bold text-center mb-1"
                      style={{
                        background: "linear-gradient(45deg, #667eea, #764ba2)",
                        backgroundClip: "text",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      {title}
                    </h1>
                  </MotionDiv>

                  <MotionDiv
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                  >
                    <p className="text-gray-500 text-center">{subtitle}</p>
                  </MotionDiv>
                </div>

                {children}
              </div>
            </div>
          </MotionDiv>
        </MotionDiv>
      </div>
    </div>
  );
};
