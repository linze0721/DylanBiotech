import { useEffect, useState, useCallback } from 'react';
import { useProduct, useProductVariants } from './useProduct';
import { useCartStore } from '@/modules/checkout/store/useCartStore';
import { useWishlistStore } from '@/modules/wishlist/store/useWishlistStore';
import { useAuth } from '@/modules/auth/store/useAuthStore';
import { getProductReviews } from '@/api/reviewAPI';
import type { ProductVariant } from '@/types/product';

export const useProductDetail = (id: string | undefined) => {
    const addToCart = useCartStore((state) => state.addToCart);
    const { toggleWishlist, isInWishlist } = useWishlistStore();
    const { user } = useAuth();

    // Fetch product and variants using React Query
    const { data: product, isLoading: productLoading, error: productError } = useProduct(id);
    const { data: variants = [], isLoading: variantsLoading } = useProductVariants(id);

    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const [activeImage, setActiveImage] = useState<string>('');
    const [quantity, setQuantity] = useState(1);

    // Reviews State
    const [reviews, setReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(false);
    const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

    const fetchReviews = useCallback(async () => {
        if (!id) return;
        setReviewsLoading(true);
        try {
            const { data: response } = await getProductReviews(id);
            if (response.success && response.data) {
                setReviews(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch reviews", error);
        } finally {
            setReviewsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchReviews();
    }, [fetchReviews]);

    // Set active image when product loads
    useEffect(() => {
        if (product) {
            setActiveImage(product.image);
        }
    }, [product]);

    // Select first variant when variants load
    useEffect(() => {
        if (variants.length > 0) {
            setSelectedVariant(variants[0]);
            if (variants[0].image) {
                setActiveImage(variants[0].image);
            }
        }
    }, [variants]);

    const handleVariantChange = (variant: ProductVariant) => {
        setSelectedVariant(variant);
        if (variant.image) {
            setActiveImage(variant.image);
        }
    };

    const handleAddToCart = () => {
        if (!product) return;
        addToCart(product, selectedVariant || undefined, quantity);
        alert(`Added ${quantity} item(s) to cart ✓`);
    };

    const handleToggleWishlist = () => {
        if (!product) return;
        toggleWishlist(product);
        alert(isInWishlist(product._id) ? 'Removed from wishlist!' : 'Added to wishlist ♥');
    };

    const loading = productLoading || variantsLoading;

    const currentPrice = selectedVariant ? selectedVariant.price : product?.price ?? 0;
    const currentOriginalPrice = selectedVariant ? selectedVariant.originalPrice : product?.originalPrice;
    const currentDiscountPercentage = selectedVariant ? selectedVariant.discountPercentage : product?.discountPercentage;
    const currentStock = selectedVariant ? selectedVariant.stock : product?.stock ?? 0;
    const allImages = product ? [product.image, ...(product.images || [])].filter(Boolean) : [];

    return {
        product,
        variants,
        reviews,
        reviewsLoading,
        selectedVariant,
        activeImage,
        quantity,
        sizeGuideOpen,
        currentPrice,
        currentOriginalPrice,
        currentDiscountPercentage,
        currentStock,
        allImages,
        loading,
        productError,
        user,
        isInWishlist,
        setQuantity,
        setActiveImage,
        setSizeGuideOpen,
        handleVariantChange,
        handleAddToCart,
        handleToggleWishlist,
        fetchReviews,
    };
};
