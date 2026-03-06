import { useState } from 'react';
import {
    Box,
    Button,
    Rating,
    TextField,
    Typography,
    Alert,
    Stack
} from '@mui/material';
import { apiFetch } from '@/utils/apiFetch';

interface ReviewFormProps {
    productId: string;
    onReviewSubmitted: () => void;
}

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
            const res = await apiFetch('/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    product: productId,
                    rating,
                    comment
                })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Failed to submit review');
            }

            setSuccess('Review submitted! It will appear after moderation.');
            setRating(0);
            setComment('');
            onReviewSubmitted(); // Trigger parent refresh if needed (though pending view won't show it)
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3, p: 3, bgcolor: 'background.paper', borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>Write a Review</Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

            <Stack spacing={2}>
                <Box>
                    <Typography component="legend">Rating</Typography>
                    <Rating
                        name="simple-controlled"
                        value={rating}
                        onChange={(_, newValue) => {
                            setRating(newValue);
                        }}
                    />
                </Box>

                <TextField
                    label="Your Review"
                    multiline
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    variant="outlined"
                    fullWidth
                    placeholder="What did you like or dislike?"
                />

                <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    sx={{ alignSelf: 'start' }}
                >
                    {loading ? 'Submitting...' : 'Submit Review'}
                </Button>
            </Stack>
        </Box>
    );
};
