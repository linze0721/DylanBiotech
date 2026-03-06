import React from 'react';
import { Link } from 'react-router-dom';
import { ReviewList } from './ReviewList';
import { ReviewForm } from './ReviewForm';

interface ProductReviewsProps {
    reviews: any[];
    reviewsLoading: boolean;
    productId: string;
    user: any;
    onReviewSubmitted: () => void;
}

export const ProductReviews: React.FC<ProductReviewsProps> = ({
    reviews,
    reviewsLoading,
    productId,
    user,
    onReviewSubmitted,
}) => {
    return (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden" id="reviews">
            <div className="px-8 py-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>
            </div>
            <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Reviews ({reviews.length})</h3>
                        {reviewsLoading ? (
                            <div className="animate-pulse flex space-x-4">
                                <div className="flex-1 space-y-4 py-1">
                                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                    <div className="space-y-2">
                                        <div className="h-4 bg-gray-200 rounded"></div>
                                        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <ReviewList reviews={reviews} />
                        )}
                    </div>
                    <div>
                        {user ? (
                            <ReviewForm productId={productId} onReviewSubmitted={onReviewSubmitted} />
                        ) : (
                            <div className="bg-gray-50 p-6 rounded-lg text-center">
                                <p className="mb-4 text-gray-600">Please log in to write a review.</p>
                                <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
                                    Log In
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
