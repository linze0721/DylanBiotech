import { useState } from 'react';
import axiosClient from '@/api/axiosClient';

interface ReviewFormProps {
    productId: string;
    onReviewSubmitted: () => void;
}

const StarInput = ({ value, onChange }: { value: number | null; onChange: (val: number) => void }) => (
    <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
            <button
                key={star}
                type="button"
                onClick={() => onChange(star)}
                className={`w-8 h-8 transition-colors ${star <= (value || 0) ? 'text-amber-400' : 'text-gray-300 hover:text-amber-300'}`}
            >
                <svg fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
            </button>
        ))}
    </div>
);

export const ReviewForm = ({ productId, onReviewSubmitted }: ReviewFormProps) => {
    const [rating, setRating] = useState<number | null>(0);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!rating) {
            setError('Please select a star rating.');
            return;
        }

        setLoading(true);
        try {
            await axiosClient.post('/reviews', {
                product: productId,
                rating,
                comment
            });

            setSuccess('Review submitted! It will appear after moderation.');
            setRating(0);
            setComment('');
            onReviewSubmitted();
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Failed to submit review');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="mt-6 p-6 bg-white rounded-xl">
            <h6 className="text-lg font-bold text-gray-900 mb-4">Write a Review</h6>

            {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
            )}
            {success && (
                <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>
            )}

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                    <StarInput value={rating} onChange={setRating} />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Your Review</label>
                    <textarea
                        rows={4}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="What did you like or dislike?"
                        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none transition-shadow"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                    {loading ? 'Submitting...' : 'Submit Review'}
                </button>
            </div>
        </form>
    );
};
