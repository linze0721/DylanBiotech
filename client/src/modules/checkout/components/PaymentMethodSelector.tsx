import React from 'react';
import { FiCreditCard } from 'react-icons/fi';
import { PaymentMethod } from '@/types/order';

interface PaymentMethodSelectorProps {
    paymentMethod: PaymentMethod;
    onMethodChange: (method: PaymentMethod) => void;
    paymentConfig: { enabled: boolean; keyId: string } | null;
    razorpayLoaded: boolean;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
    paymentMethod,
    onMethodChange,
    paymentConfig,
    razorpayLoaded,
}) => {
    return (
        <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
                <FiCreditCard className="text-indigo-600 text-xl" />
                <h2 className="text-xl font-bold text-gray-900">Payment Method</h2>
            </div>

            <div className="space-y-3">
                <label className="block p-4 border-2 rounded-lg cursor-pointer hover:border-indigo-300 transition-all">
                    <div className="flex items-center gap-3">
                        <input
                            type="radio"
                            name="payment"
                            value={PaymentMethod.COD}
                            checked={paymentMethod === PaymentMethod.COD}
                            onChange={() => onMethodChange(PaymentMethod.COD)}
                        />
                        <div>
                            <p className="font-semibold text-gray-900">Cash on Delivery</p>
                            <p className="text-sm text-gray-600">Pay when you receive</p>
                        </div>
                    </div>
                </label>

                <label className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${!paymentConfig?.enabled ? 'opacity-60 cursor-not-allowed' : 'hover:border-indigo-300'
                    }`}>
                    <div className="flex items-center gap-3">
                        <input
                            type="radio"
                            name="payment"
                            value={PaymentMethod.ONLINE}
                            checked={paymentMethod === PaymentMethod.ONLINE}
                            onChange={() => onMethodChange(PaymentMethod.ONLINE)}
                            disabled={!paymentConfig?.enabled || !razorpayLoaded}
                        />
                        <div>
                            <p className="font-semibold text-gray-900">Online Payment</p>
                            <p className="text-sm text-gray-600">
                                {paymentConfig?.enabled
                                    ? 'Pay securely with Razorpay'
                                    : 'Currently unavailable'}
                            </p>
                        </div>
                    </div>
                </label>
            </div>
        </div>
    );
};
