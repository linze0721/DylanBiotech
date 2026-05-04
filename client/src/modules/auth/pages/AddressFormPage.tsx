import { useEffect, useState } from 'react';
import { Layout } from "@/modules/core/components/layout/Layout";
import { Breadcrumbs } from "@/modules/core/components/Breadcrumbs";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/modules/auth/store/useAuthStore';
import axiosClient from '@/api/axiosClient';
import { Address } from '@/types/user';
import { COUNTRIES, getStatesForCountry } from '@/utils/countryStates';
import { toast } from 'react-hot-toast';
import { addressSchema, AddressFormData } from '@/modules/auth/validators/address.schema';
import { useNavigate, useParams } from 'react-router-dom';

const AddressFormPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user, setUser } = useAuth();
    
    const isEditMode = id && id !== 'new';
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors }
    } = useForm<AddressFormData>({
        resolver: zodResolver(addressSchema),
        defaultValues: {
            country: 'India',
            type: 'Home',
            isDefault: false
        }
    });

    const watchedCountry = watch("country");

    // Hydrate form if editing
    useEffect(() => {
        if (isEditMode && user?.addresses) {
            const addressToEdit = user.addresses.find((addr: Address) => addr._id === id);
            
            if (addressToEdit) {
                reset({
                    name: addressToEdit.name,
                    phone: addressToEdit.phone,
                    street: addressToEdit.street,
                    landmark: addressToEdit.landmark || '',
                    city: addressToEdit.city,
                    state: addressToEdit.state,
                    zipCode: addressToEdit.zipCode,
                    country: addressToEdit.country,
                    type: addressToEdit.type as any,
                    isDefault: addressToEdit.isDefault
                });
            } else {
                toast.error("Address not found");
                navigate('/profile?tab=addresses');
            }
        }
    }, [isEditMode, id, user?.addresses, reset, navigate]);

    const onSubmit = async (data: AddressFormData) => {
        try {
            setLoading(true);
            const url = isEditMode
                ? `/users/profile/address/${id}`
                : '/users/profile/address';
            const method = isEditMode ? 'put' : 'post';

            const response = await axiosClient[method](url, data);

            if (user) {
                setUser({ ...user, addresses: response.data.addresses });
            }
            toast.success(`Address ${isEditMode ? 'updated' : 'added'} successfully`);
            navigate('/profile?tab=addresses');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to save address');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout showSurface={false}>
            <div className="min-h-screen bg-gray-50 pt-[110px] pb-12">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                    <Breadcrumbs
                        items={[
                            { label: "Account", href: "/profile" },
                            { label: "My Addresses", href: "/profile?tab=addresses" },
                            { label: isEditMode ? 'Edit Address' : 'Add New Address' },
                        ]}
                    />

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
                    <h1 className="text-xl font-bold text-gray-900">
                        {isEditMode ? 'Edit Address' : 'Add New Address'}
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Ensure all fields are accurate for smooth deliveries.
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                            <input 
                                {...register("name")}
                                className={`w-full px-4 py-3 rounded-xl border ${errors.name ? 'border-rose-300 ring-4 ring-rose-500/10' : 'border-gray-200 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600'} transition-all`}
                                placeholder="John Doe"
                            />
                            {errors.name && <p className="text-sm text-rose-500 font-medium mt-1.5">{errors.name.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                            <input 
                                {...register("phone")}
                                maxLength={10}
                                className={`w-full px-4 py-3 rounded-xl border ${errors.phone ? 'border-rose-300 ring-4 ring-rose-500/10' : 'border-gray-200 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600'} transition-all`}
                                placeholder="9876543210"
                            />
                            {errors.phone && <p className="text-sm text-rose-500 font-medium mt-1.5">{errors.phone.message}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Street Address</label>
                        <input 
                            {...register("street")}
                            className={`w-full px-4 py-3 rounded-xl border ${errors.street ? 'border-rose-300 ring-4 ring-rose-500/10' : 'border-gray-200 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600'} transition-all`}
                            placeholder="House No, Building, Street Area"
                        />
                        {errors.street && <p className="text-sm text-rose-500 font-medium mt-1.5">{errors.street.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Landmark (Optional)</label>
                        <input 
                            {...register("landmark")}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all"
                            placeholder="Near Apollo Hospital"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Country</label>
                            <select 
                                {...register("country")}
                                className={`w-full px-4 py-3 rounded-xl border ${errors.country ? 'border-rose-300 ring-4 ring-rose-500/10' : 'border-gray-200 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600'} transition-all bg-white`}
                            >
                                {COUNTRIES.map((c: string) => <option key={c} value={c}>{c}</option>)}
                            </select>
                            {errors.country && <p className="text-sm text-rose-500 font-medium mt-1.5">{errors.country.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">State</label>
                            <select 
                                {...register("state")}
                                className={`w-full px-4 py-3 rounded-xl border ${errors.state ? 'border-rose-300 ring-4 ring-rose-500/10' : 'border-gray-200 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600'} transition-all bg-white`}
                            >
                                <option value="">Select State</option>
                                {watchedCountry && getStatesForCountry(watchedCountry).map((s: string) => <option key={s} value={s}>{s}</option>)}
                            </select>
                            {errors.state && <p className="text-sm text-rose-500 font-medium mt-1.5">{errors.state.message}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                            <input 
                                {...register("city")}
                                className={`w-full px-4 py-3 rounded-xl border ${errors.city ? 'border-rose-300 ring-4 ring-rose-500/10' : 'border-gray-200 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600'} transition-all`}
                                placeholder="Mumbai"
                            />
                            {errors.city && <p className="text-sm text-rose-500 font-medium mt-1.5">{errors.city.message}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">PIN Code</label>
                            <input 
                                {...register("zipCode")}
                                className={`w-full px-4 py-3 rounded-xl border ${errors.zipCode ? 'border-rose-300 ring-4 ring-rose-500/10' : 'border-gray-200 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600'} transition-all`}
                                placeholder="400001"
                            />
                            {errors.zipCode && <p className="text-sm text-rose-500 font-medium mt-1.5">{errors.zipCode.message}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Address Type</label>
                            <select 
                                {...register("type")}
                                className={`w-full px-4 py-3 rounded-xl border ${errors.type ? 'border-rose-300 ring-4 ring-rose-500/10' : 'border-gray-200 focus:ring-4 focus:ring-indigo-600/10 focus:border-indigo-600'} transition-all bg-white`}
                            >
                                <option value="Home">Home</option>
                                <option value="Work">Work</option>
                                <option value="Other">Other</option>
                            </select>
                            {errors.type && <p className="text-sm text-rose-500 font-medium mt-1.5">{errors.type.message}</p>}
                        </div>
                        
                        <div className="flex items-center pt-8">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className="relative flex items-center">
                                    <input 
                                        type="checkbox" 
                                        {...register("isDefault")}
                                        className="peer sr-only"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-200 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                </div>
                                <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">Set as default address</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 justify-end pt-8 border-t border-gray-100 mt-8">
                        <button
                            type="button"
                            onClick={() => navigate('/profile?tab=addresses')}
                            className="w-full sm:w-auto px-8 py-3.5 text-sm font-bold text-gray-600 hover:bg-gray-100 bg-gray-50 rounded-xl transition-colors order-2 sm:order-1"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full sm:w-auto px-8 py-3.5 text-sm font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50 order-1 sm:order-2"
                        >
                            {loading ? 'Saving...' : 'Save Address'}
                        </button>
                    </div>
                </form>
            </div>
                </div>
            </div>
        </Layout>
    );
};

export default AddressFormPage;
