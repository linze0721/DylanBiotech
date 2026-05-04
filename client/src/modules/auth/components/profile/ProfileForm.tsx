"use client";

import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from '@/modules/auth/store/useAuthStore';
import axiosClient from '@/api/axiosClient';

// ✅ Icons only
import { Person, Email, Phone, CloudUpload } from "@mui/icons-material";

// ✅ Zod Schema
const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email").optional(),
  phone: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  initialData: {
    name: string;
    email?: string;
    phone?: string;
    avatar?: string;
  };
}

export const ProfileForm: React.FC<ProfileFormProps> = ({ initialData }) => {
  const { setUser } = useAuth();
  const [avatar, setAvatar] = useState(initialData.avatar || "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: initialData.name,
      email: initialData.email || "",
      phone: initialData.phone || "",
    },
  });

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setAvatar(previewUrl);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "your_cloudinary_preset");
      formData.append("cloud_name", "your_cloudinary_cloud_name");

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/your_cloudinary_cloud_name/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      setAvatar(data.secure_url);
    } catch (err) {
      console.error("Avatar upload failed", err);
      setAvatar(initialData.avatar || "");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (data: ProfileFormData) => {
    setError("");
    try {
      const payload = { ...data, avatar };
      const response = await axiosClient.put('/users/profile', payload);
      setUser(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Update failed");
    }
  };

  const avatarUrl = avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(initialData.name)}&background=3f51b5&color=fff`;

  return (
    <div className="bg-white rounded-2xl">
      <div className="p-6">
        <h6 className="text-lg font-bold text-gray-900 mb-1">Personal Information</h6>
        <p className="text-sm text-gray-500 mb-4">
          Update your name, email, phone number, and profile picture.
        </p>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Avatar Upload */}
        <div className="flex items-center gap-4 mb-6">
          <img
            src={avatarUrl}
            alt="Avatar"
            className="w-16 h-16 rounded-full object-cover border-2 border-gray-100"
          />
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-indigo-600 border border-indigo-200 rounded-lg hover:bg-indigo-50 cursor-pointer transition-colors disabled:opacity-50">
            <CloudUpload fontSize="small" />
            {uploading ? "Uploading..." : "Change Photo"}
            <input type="file" accept="image/*" hidden onChange={handleAvatarChange} disabled={uploading} />
          </label>
        </div>

        <hr className="border-gray-200 mb-6" />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Person fontSize="small" />
                  </div>
                  <input
                    {...field}
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-500 transition-all ${errors.name ? "border-red-400" : "border-gray-300"}`}
                  />
                </div>
              )}
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Email fontSize="small" />
                  </div>
                  <input
                    {...field}
                    type="email"
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-500 transition-all ${errors.email ? "border-red-400" : "border-gray-300"}`}
                  />
                </div>
              )}
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Phone fontSize="small" />
                  </div>
                  <input
                    {...field}
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-500 transition-all ${errors.phone ? "border-red-400" : "border-gray-300"}`}
                  />
                </div>
              )}
            />
            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || uploading}
            className="mt-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
};