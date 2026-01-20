import { Avatar, Box, Rating, Typography, Chip, Paper, Divider, Stack } from '@mui/material';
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

export const ReviewList = ({ reviews }: ReviewListProps) => {
    if (!reviews || reviews.length === 0) {
        return (
            <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                <Typography>No reviews yet. Be the first to review this product!</Typography>
            </Box>
        );
    }

    return (
        <Stack spacing={3}>
            {reviews.map((review) => (
                <Paper key={review._id} elevation={0} sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                            <Avatar src={review.user.avatar} alt={review.user.name} />
                            <Box>
                                <Typography variant="subtitle2" fontWeight="bold">
                                    {review.user.name}
                                </Typography>
                                <Rating value={review.rating} readOnly size="small" />
                            </Box>
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                            {new Date(review.createdAt).toLocaleDateString()}
                        </Typography>
                    </Box>

                    {review.isVerifiedPurchase && (
                        <Chip
                            icon={<CheckCircleIcon sx={{ fontSize: '1rem !important' }} />}
                            label="Verified Purchase"
                            size="small"
                            color="success"
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.7rem', mb: 1 }}
                        />
                    )}

                    {review.comment && (
                        <Typography variant="body2" color="text.primary" sx={{ mt: 1 }}>
                            {review.comment}
                        </Typography>
                    )}

                    {review.images && review.images.length > 0 && (
                        <Box sx={{ display: 'flex', gap: 1, mt: 2, overflowX: 'auto' }}>
                            {review.images.map((img, idx) => (
                                <Box
                                    key={idx}
                                    component="img"
                                    src={img}
                                    alt={`Review image ${idx}`}
                                    sx={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 1 }}
                                />
                            ))}
                        </Box>
                    )}
                </Paper>
            ))}
        </Stack>
    );
};
