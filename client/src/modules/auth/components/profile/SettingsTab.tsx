import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axiosClient from "@/api/axiosClient";
import { authAPI } from "@/api/authAPI";
import { useAuth } from "@/modules/auth/store/useAuthStore";
import { useNavigate } from "react-router-dom";
import { SectionCard } from "@dylan/ui";
import { toast } from "react-hot-toast";
import { 
  FiLock, FiEye, FiEyeOff, FiAlertTriangle, FiTrash2, FiX
} from "react-icons/fi";

// ✅ Zod Schema for password change
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain an uppercase letter")
      .regex(/[0-9]/, "Must contain a number")
      .regex(/[^A-Za-z0-9]/, "Must contain a special character"),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords do not match",
    path: ["confirmNewPassword"],
  });

const setPasswordSchema = z
  .object({
    otp: z.string().length(6, "OTP must be exactly 6 digits"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain an uppercase letter")
      .regex(/[0-9]/, "Must contain a number")
      .regex(/[^A-Za-z0-9]/, "Must contain a special character"),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords do not match",
    path: ["confirmNewPassword"],
  });

type PasswordFormData = z.infer<typeof passwordSchema>;
type SetPasswordFormData = z.infer<typeof setPasswordSchema>;

// Shared Password Input Component
const TailwindPasswordInput = ({ 
    label, 
    error, 
    ...props 
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) => {
    const [showPassword, setShowPassword] = useState(false);
    
    return (
        <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiLock className="text-gray-400" />
                </div>
                <input
                    type={showPassword ? "text" : "password"}
                    className={`w-full pl-10 pr-10 py-2.5 rounded-xl border ${error ? 'border-rose-300 focus:ring-rose-600/20 focus:border-rose-600' : 'border-gray-300 focus:ring-indigo-600/20 focus:border-indigo-600'} transition-colors`}
                    {...props}
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-indigo-600 transition-colors"
                >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
            </div>
            {error && <p className="mt-1.5 text-sm text-rose-600 font-medium">{error}</p>}
        </div>
    );
};

export const SettingsTab = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [deleting, setDeleting] = useState<boolean>(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState<boolean>(false);
  const [deletePassword, setDeletePassword] = useState<string>("");
  const [deletePasswordError, setDeletePasswordError] = useState<string>("");

  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [sendingOtp, setSendingOtp] = useState<boolean>(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const onSubmitPassword = async (data: PasswordFormData) => {
    try {
      await axiosClient.post("/users/change-password", {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      reset();
      toast.success("Password updated successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || "Password change failed");
    }
  };

  const {
    control: setControl,
    handleSubmit: handleSetSubmit,
    reset: resetSetForm,
    formState: { errors: setErrors, isSubmitting: isSetSubmitting },
  } = useForm<SetPasswordFormData>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: {
      otp: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const handleSendOtp = async () => {
    if (!user?.email || user.email.endsWith('@google-oauth.com')) {
       toast.error("Please add a real email address to your profile first.");
       return;
    }
    setSendingOtp(true);
    try {
      await authAPI.sendOtp(user.email);
      setOtpSent(true);
      toast.success("Verification code sent to your email.");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to send code.");
    } finally {
      setSendingOtp(false);
    }
  };

  const onSubmitSetPassword = async (data: SetPasswordFormData) => {
    if (!user?.email) return;
    try {
      await authAPI.setInitialPassword(user.email, data.otp, data.newPassword);
      resetSetForm();
      setOtpSent(false);
      toast.success("Password set successfully!");
      setTimeout(() => window.location.reload(), 1500);
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || "Failed to set password");
    }
  };

  const handleDeleteAccount = () => {
    setDeletePassword("");
    setDeletePasswordError("");
    setOpenDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletePassword.trim()) {
      setDeletePasswordError("Password is required to confirm deletion");
      return;
    }

    setDeleting(true);
    try {
      await axiosClient.delete("/users/delete-account", {
        data: { password: deletePassword },
      } as any);

      toast.success("Account deleted successfully.");
      logout?.();
      navigate("/login", { replace: true });
    } catch (err: any) {
      setDeletePasswordError(
        err.response?.data?.message || err.message || "Account deletion failed. Please check your password."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
        <div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Account Settings</h2>
            <p className="text-sm text-gray-500">Manage your security and account preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 🔒 Security Card */}
            <SectionCard
                title={user?.hasPassword ? "Security" : "Set Account Password"}
                icon={<FiLock />}
                delay={0.1}
            >
              {user?.hasPassword ? (
                  <form onSubmit={handleSubmit(onSubmitPassword)}>
                    <Controller
                      name="currentPassword"
                      control={control}
                      render={({ field }) => (
                        <TailwindPasswordInput
                          {...field}
                          label="Current Password"
                          error={errors.currentPassword?.message}
                          autoComplete="current-password"
                        />
                      )}
                    />

                    <Controller
                      name="newPassword"
                      control={control}
                      render={({ field }) => (
                        <TailwindPasswordInput
                          {...field}
                          label="New Password"
                          error={errors.newPassword?.message}
                          autoComplete="new-password"
                        />
                      )}
                    />

                    <Controller
                      name="confirmNewPassword"
                      control={control}
                      render={({ field }) => (
                        <TailwindPasswordInput
                          {...field}
                          label="Confirm New Password"
                          error={errors.confirmNewPassword?.message}
                          autoComplete="new-password"
                        />
                      )}
                    />

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full mt-2 inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 disabled:opacity-50"
                    >
                      {isSubmitting ? "Updating..." : "Change Password"}
                    </button>
                  </form>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600 mb-4">
                    Secure your account with a password. Since you signed in via social or phone, we need to verify your identity with a code sent to your email.
                  </p>
                  
                  {(!user?.email || user.email.endsWith('@google-oauth.com')) ? (
                    <div className="p-4 bg-amber-50 text-amber-700 rounded-xl flex items-start gap-3 border border-amber-200">
                        <FiAlertTriangle className="mt-0.5 flex-shrink-0" />
                        <span className="text-sm font-medium">Please link a real email address in your Profile tab first to enable password security.</span>
                    </div>
                  ) : !otpSent ? (
                    <button
                      onClick={handleSendOtp}
                      disabled={sendingOtp}
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 disabled:opacity-50"
                    >
                      {sendingOtp ? "Sending Code..." : `Send Verification Code to ${user.email}`}
                    </button>
                  ) : (
                    <form onSubmit={handleSetSubmit(onSubmitSetPassword)} className="space-y-4">
                      <div className="mb-4">
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Verification Code (OTP)</label>
                          <Controller
                            name="otp"
                            control={setControl}
                            render={({ field }) => (
                              <input
                                  type="text"
                                  placeholder="Enter 6-digit code"
                                  className={`w-full px-4 py-2.5 rounded-xl border ${setErrors.otp ? 'border-rose-300 focus:ring-rose-600/20 focus:border-rose-600' : 'border-gray-300 focus:ring-indigo-600/20 focus:border-indigo-600'} transition-colors`}
                                  {...field}
                              />
                            )}
                          />
                          {setErrors.otp && <p className="mt-1.5 text-sm text-rose-600 font-medium">{setErrors.otp.message}</p>}
                      </div>

                      <Controller
                        name="newPassword"
                        control={setControl}
                        render={({ field }) => (
                          <TailwindPasswordInput
                            {...field}
                            label="New Password"
                            error={setErrors.newPassword?.message}
                            autoComplete="new-password"
                          />
                        )}
                      />

                      <Controller
                        name="confirmNewPassword"
                        control={setControl}
                        render={({ field }) => (
                          <TailwindPasswordInput
                            {...field}
                            label="Confirm New Password"
                            error={setErrors.confirmNewPassword?.message}
                            autoComplete="new-password"
                          />
                        )}
                      />

                      <button
                        type="submit"
                        disabled={isSetSubmitting}
                        className="w-full mt-2 inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 disabled:opacity-50"
                      >
                        {isSetSubmitting ? "Verifying & Saving..." : "Verify & Set Password"}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </SectionCard>

            {/* ☠️ Danger Zone */}
            <SectionCard
                title="Danger Zone"
                icon={<FiAlertTriangle className="text-rose-600" />}
                className="border-rose-100 ring-1 ring-rose-50"
                delay={0.2}
            >
              <div className="flex flex-col h-full justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                    Once you delete your account, there is no going back. All your orders, wishlists, and personal data will be permanently wiped from our servers immediately. Please be certain.
                  </p>
                </div>
                
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="w-full inline-flex flex-row-reverse items-center justify-center gap-2 px-6 py-2.5 bg-white border-2 border-rose-200 text-rose-600 rounded-xl font-bold hover:bg-rose-50 hover:border-rose-300 transition-all shadow-sm disabled:opacity-50"
                >
                  {deleting ? "Deleting..." : "Delete Account"} <FiTrash2 />
                </button>
              </div>
            </SectionCard>
        </div>

        {/* ✅ Delete Account Confirmation Dialog */}
        {openDeleteDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setOpenDeleteDialog(false)}></div>
              <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-[fadeSlideUp_0.3s_ease-out]">
                  <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-rose-50">
                      <h3 className="text-xl font-bold text-rose-600 flex items-center gap-2">
                          <FiAlertTriangle /> Delete Account
                      </h3>
                      <button onClick={() => setOpenDeleteDialog(false)} className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-100 rounded-full transition-colors">
                          <FiX className="text-xl" />
                      </button>
                  </div>
                  
                  <div className="p-6">
                      <p className="text-sm text-gray-600 mb-6 font-medium">
                          This action is irreversible. Please enter your password to confirm you want to permanently delete your account.
                      </p>
                      
                      <TailwindPasswordInput
                          label="Account Password"
                          value={deletePassword}
                          onChange={(e) => setDeletePassword(e.target.value)}
                          error={deletePasswordError}
                          autoComplete="current-password"
                      />
                      
                      <div className="flex gap-3 justify-end pt-4 mt-2">
                          <button
                              type="button"
                              onClick={() => setOpenDeleteDialog(false)}
                              className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                          >
                              Cancel
                          </button>
                          <button
                              type="button"
                              onClick={handleConfirmDelete}
                              disabled={deleting}
                              className="px-5 py-2.5 text-sm font-semibold bg-rose-600 text-white rounded-xl hover:bg-rose-700 shadow-md shadow-rose-200 transition-all disabled:opacity-50"
                          >
                              {deleting ? "Deleting..." : "Permanently Delete"}
                          </button>
                      </div>
                  </div>
              </div>
          </div>
        )}
    </div>
  );
};