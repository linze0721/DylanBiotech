import CheckCircleIcon from '@mui/icons-material/CheckCircle';

interface Review {
    _id: string;
    user: {
        name: string;
        avatar?: string;
    };
    rating: number;
    comment: string;
    images?: string[];
    isVerifiedPurchase: boolean;
    createdAt: string;
}

interface ReviewListProps {
    reviews: Review[];
}

const StarRating = ({ value }: { value: number }) => (
    <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
            <svg
                key={star}
                className={`w-4 h-4 ${star <= value ? 'text-amber-400' : 'text-gray-300'}`}
                fill="currentColor"
                viewBox="0 0 20 20"
            >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
        ))}
    </div>
);

export const ReviewList = ({ reviews }: ReviewListProps) => {
    if (!reviews || reviews.length === 0) {
        return (
            <div className="py-8 text-center text-gray-500">
                <p>No reviews yet. Be the first to review this product!</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {reviews.map((review) => (
                <div key={review._id} className="p-4 bg-gray-50 rounded-xl">
                    <div className="flex justify-between items-start mb-2">
                        <div className="flex gap-3 items-center">
                            <img
                                src={review.user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.user.name)}&background=6366f1&color=fff&size=40`}
                                alt={review.user.name}
                                className="w-10 h-10 rounded-full object-cover"
                            />
                            <div>
                                <p className="text-sm font-bold text-gray-900">{review.user.name}</p>
                                <StarRating value={review.rating} />
                            </div>
                        </div>
                        <span className="text-xs text-gray-400">
                            {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                    </div>

                    {review.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium text-green-700 bg-green-50 border border-green-200 mb-2">
                            <CheckCircleIcon style={{ fontSize: '0.875rem' }} />
                            Verified Purchase
                        </span>
                    )}

                    {review.comment && (
                        <p className="text-sm text-gray-700 mt-2">{review.comment}</p>
                    )}

                    {review.images && review.images.length > 0 && (
                        <div className="flex gap-2 mt-3 overflow-x-auto">
                            {review.images.map((img, idx) => (
                                <img
                                    key={idx}
                                    src={img}
                                    alt={`Review image ${idx}`}
                                    className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                                />
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};
