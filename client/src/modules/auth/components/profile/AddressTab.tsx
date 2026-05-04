import React, { useState, useEffect } from 'react';
import { useAuth } from '@/modules/auth/store/useAuthStore';
import axiosClient from '@/api/axiosClient';
import { Address } from '@/types/user';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
    FiPlus, FiTrash2, FiEdit2, FiHome, FiBriefcase, FiMapPin
} from 'react-icons/fi';

export const AddressTab: React.FC = () => {
    const { user, setUser } = useAuth();
    const navigate = useNavigate();
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        const fetchAddresses = async () => {
            try {
                const response = await axiosClient.get('/users/profile');
                if (user) {
                    setUser({ ...user, addresses: response.data.addresses });
                }
            } catch (err: any) {
                console.error('Error fetching addresses:', err);
                toast.error(err.response?.data?.message || 'Failed to load addresses');
            } finally {
                setFetching(false);
            }
        };

        if (user && !user.addresses) {
            fetchAddresses();
        } else {
            setFetching(false);
        }
    }, [user?._id]);

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!window.confirm('Are you sure you want to delete this address?')) return;

        try {
            const response = await axiosClient.delete(`/users/profile/address/${id}`);
            if (user) {
                setUser({ ...user, addresses: response.data.addresses });
            }
            toast.success('Address deleted successfully');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to delete address');
        }
    };

    const handleSetDefault = async (id: string) => {
        try {
            const response = await axiosClient.put(`/users/profile/address/${id}/default`);
            if (user) {
                setUser({ ...user, addresses: response.data.addresses });
            }
            toast.success('Default address updated');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to update default address');
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'Home': return <FiHome />;
            case 'Work': return <FiBriefcase />;
            default: return <FiMapPin />;
        }
    };

    if (fetching) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(2)].map((_, i) => (
                    <div key={i} className="animate-pulse bg-white rounded-2xl border border-gray-100 p-6 h-48"></div>
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">My Addresses</h2>
                    <p className="text-sm text-gray-500 mt-1">Manage your delivery addresses for quick checkout</p>
                </div>
                <button
                    onClick={() => navigate('/profile/addresses/new')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200"
                >
                    <FiPlus /> Add New Address
                </button>
            </div>

            {(!user?.addresses || user.addresses.length === 0) ? (
                <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-gray-100 shadow-sm min-h-[300px]">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                        <FiMapPin className="text-gray-400 text-2xl" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">No addresses saved</h3>
                    <p className="text-gray-500 max-w-sm mb-6">
                        Add an address to make your next checkout faster and easier.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {user?.addresses?.map((address: Address) => (
                        <div
                            key={address._id}
                            onClick={() => !address.isDefault && handleSetDefault(address._id)}
                            className={`group relative bg-white rounded-2xl border-2 transition-all p-6 ${
                                address.isDefault 
                                    ? 'border-indigo-600 shadow-sm ring-1 ring-indigo-600/10' 
                                    : 'border-gray-100 shadow-sm hover:border-indigo-300 hover:shadow-md cursor-pointer'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2.5 text-gray-900 font-bold">
                                    <div className={`p-2 rounded-lg ${address.isDefault ? 'bg-indigo-50 text-indigo-600' : 'bg-gray-50 text-gray-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors'}`}>
                                        {getIcon(address.type)}
                                    </div>
                                    <span>{address.type}</span>
                                </div>
                                {address.isDefault && (
                                    <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider rounded-full border border-indigo-100">
                                        Default
                                    </span>
                                )}
                            </div>

                            <div className="space-y-1 mt-4">
                                <p className="font-bold text-gray-900 text-base">{address.name}</p>
                                <p className="text-sm text-gray-500">{address.street}</p>
                                {address.landmark && <p className="text-sm text-gray-500">{address.landmark}</p>}
                                <p className="text-sm text-gray-500">{address.city}, {address.state} {address.zipCode}</p>
                                <p className="text-sm font-medium text-gray-600 mt-2">Ph: {address.phone}</p>
                            </div>

                            <div className="absolute top-4 right-4 flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={(e) => { e.stopPropagation(); navigate(`/profile/addresses/edit/${address._id}`); }}
                                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                >
                                    <FiEdit2 />
                                </button>
                                <button
                                    onClick={(e) => handleDelete(address._id, e)}
                                    className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                >
                                    <FiTrash2 />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
