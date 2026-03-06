import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMapPin, FiPlus } from 'react-icons/fi';
import { Address } from '@/types/user';

interface AddressSelectorProps {
    addresses: Address[];
    selectedAddressId: string;
    onSelect: (id: string) => void;
}

export const AddressSelector: React.FC<AddressSelectorProps> = ({
    addresses,
    selectedAddressId,
    onSelect,
}) => {
    const navigate = useNavigate();

    return (
        <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
                <FiMapPin className="text-indigo-600 text-xl" />
                <h2 className="text-xl font-bold text-gray-900">Delivery Address</h2>
            </div>

            {addresses.length === 0 ? (
                <div className="text-center py-8">
                    <p className="text-gray-600 mb-4">No saved addresses</p>
                    <button
                        onClick={() => navigate('/profile?tab=addresses')}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        <FiPlus /> Add Address
                    </button>
                </div>
            ) : (
                <>
                    <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                        {addresses.map((address) => (
                            <label
                                key={address._id}
                                className={`flex-shrink-0 w-72 p-4 border-2 rounded-lg cursor-pointer transition-all ${selectedAddressId === address._id
                                    ? 'border-indigo-600 bg-indigo-50'
                                    : 'border-gray-200 hover:border-indigo-300'
                                    }`}
                            >
                                <div className="flex items-start gap-3">
                                    <input
                                        type="radio"
                                        name="address"
                                        value={address._id}
                                        checked={selectedAddressId === address._id}
                                        onChange={() => onSelect(address._id)}
                                        className="mt-1 flex-shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-semibold text-gray-900 truncate">{address.name}</span>
                                            {address.isDefault && (
                                                <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded flex-shrink-0">
                                                    Default
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600">{address.phone}</p>
                                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                            {address.street}
                                            {address.landmark && `, ${address.landmark}`}
                                        </p>
                                        <p className="text-sm text-gray-600 truncate">
                                            {address.city}, {address.state} {address.zipCode}
                                        </p>
                                        <p className="text-sm text-gray-600 truncate">{address.country}</p>
                                    </div>
                                </div>
                            </label>
                        ))}
                    </div>
                    <button
                        onClick={() => navigate('/profile?tab=addresses')}
                        className="w-full py-3 mt-4 !border-2 !border-dashed !border-gray-300 rounded-lg text-indigo-600 hover:!border-indigo-600 hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
                    >
                        <FiPlus className="text-xl" />
                        <span className="font-medium">Add New Address</span>
                    </button>
                </>
            )}
        </div>
    );
};
