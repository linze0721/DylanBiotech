import React from "react";
import { FiEdit2, FiMail, FiPhone, FiShield } from "react-icons/fi";
import { SectionCard } from "@dylan/ui";

interface ProfileOverviewProps {
    profileData: {
        name: string;
        email: string;
        phone: string;
        avatar?: string;
        role?: string;
        createdAt?: string;
    };
    onEditClick: () => void;
}

export const ProfileOverview: React.FC<ProfileOverviewProps> = ({
    profileData,
    onEditClick,
}) => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">My Profile</h1>
                <p className="text-sm text-gray-500">Manage your personal information and account details.</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-8 hover:shadow-md transition-shadow">
                {/* User Avatar Section */}
                <div className="flex-shrink-0">
                    {profileData.avatar ? (
                        <img 
                            src={profileData.avatar} 
                            alt={profileData.name} 
                            className="w-28 h-28 rounded-full object-cover border-4 border-indigo-50 shadow-md"
                        />
                    ) : (
                        <div className="w-28 h-28 rounded-full bg-indigo-600 flex items-center justify-center text-white text-4xl font-bold border-4 border-indigo-50 shadow-md">
                            {profileData.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                    )}
                </div>

                {/* User Info Section */}
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                        <h2 className="text-2xl font-bold text-gray-900">{profileData.name}</h2>
                        {profileData.role && (
                            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider rounded-full border border-indigo-100">
                                {profileData.role}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-col gap-2 mt-4">
                        <div className="flex items-center gap-2.5 text-gray-600 text-sm">
                            <FiMail className="text-gray-400" />
                            <span>{profileData.email}</span>
                        </div>
                        {profileData.phone && (
                            <div className="flex items-center gap-2.5 text-gray-600 text-sm">
                                <FiPhone className="text-gray-400" />
                                <span>{profileData.phone}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Edit Action */}
                <div className="w-full md:w-auto mt-4 md:mt-0">
                    <button
                        onClick={onEditClick}
                        className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-indigo-300 hover:text-indigo-600 transition-all shadow-sm"
                    >
                        <FiEdit2 /> Edit Profile
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SectionCard
                    title="Account Status"
                    icon={<FiShield />}
                    delay={0.1}
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 border border-emerald-100">
                            <FiShield className="text-emerald-500 text-xl" />
                        </div>
                        <div>
                            <p className="font-bold text-gray-900">Active User</p>
                            <p className="text-sm text-gray-500">Your account is fully verified and active.</p>
                        </div>
                    </div>
                </SectionCard>
            </div>
        </div>
    );
};
