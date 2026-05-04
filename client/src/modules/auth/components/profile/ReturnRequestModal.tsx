import React, { useState } from 'react';
import axiosClient from '@/api/axiosClient';

interface ReturnRequestModalProps {
    open: boolean;
    onClose: () => void;
    orderId: string;
    onSuccess: () => void;
}

const RETURN_REASONS = [
    'Size Issue - Too Small',
    'Size Issue - Too Large',
    'Defective Item',
    'Wrong Item Received',
    'Quality Not As Expected',
    'Changed My Mind',
    'Other'
];

export const ReturnRequestModal: React.FC<ReturnRequestModalProps> = ({
    open,
    onClose,
    orderId,
    onSuccess
}) => {
    const [reason, setReason] = useState('');
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async () => {
        if (!reason) {
            setError('Please select a return reason');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await axiosClient.post(`/orders/${orderId}/return-request`, { reason, comment });

            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                {/* Title */}
                <div className="px-6 py-4 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Request Return</h2>
                </div>

                {/* Content */}
                <div className="px-6 py-4 space-y-4">
                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <p className="text-sm text-gray-500">
                        We are sorry that you are not satisfied with your order. Please let us know why you would like to return it.
                    </p>

                    {/* Reason Select */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Reason for Return <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                        >
                            <option value="">Select a reason...</option>
                            {RETURN_REASONS.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Comment Textarea */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Additional Comments (Optional)
                        </label>
                        <textarea
                            rows={4}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Please provide more details about the issue..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none transition-shadow"
                        />
                    </div>
                </div>

                {/* Actions */}
                <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Submitting...' : 'Submit Request'}
                    </button>
                </div>
            </div>
        </div>
    );
};
