import React from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiTrash2, FiShoppingCart } from "react-icons/fi";
import { useWishlistStore } from '@/modules/wishlist/store/useWishlistStore';
import { useCartStore } from '@/modules/checkout/store/useCartStore';
import { toast } from "react-hot-toast";

export const WishlistTab = () => {
  const { items, removeFromWishlist } = useWishlistStore();
  const { addToCart } = useCartStore();

  const handleMoveToCart = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Default to the first variant if variants exist and user clicks quick add
    const defaultVariant = product.variants && product.variants.length > 0 ? product.variants[0] : undefined;
    
    addToCart(product, defaultVariant, 1);
    removeFromWishlist(product._id);
    toast.success(`${product.name} moved to cart!`);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-gray-100 shadow-sm min-h-[400px]">
        <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mb-6">
          <FiHeart className="text-rose-400 text-3xl" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Your wishlist is empty</h3>
        <p className="text-gray-500 max-w-sm mx-auto mb-8">
          Save items you love to your wishlist to find them easily later.
        </p>
        <Link 
          to="/products"
          className="inline-flex items-center justify-center px-8 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200"
        >
            Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map(({ product }) => (
        <div key={product._id} className="group flex flex-col bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
          <div className="relative aspect-[4/3] bg-gray-50 overflow-hidden">
            <Link to={`/product/${product._id}`}>
              <img
                src={product.image || "https://placehold.co/400x400/e2e8f0/475569?text=No+Image"}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </Link>
            
            <button
              onClick={(e) => {
                  e.preventDefault();
                  removeFromWishlist(product._id);
                  toast.success("Removed from wishlist");
              }}
              className="absolute top-3 right-3 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-400 hover:text-rose-500 hover:bg-white shadow-sm transition-all z-10"
              title="Remove from wishlist"
            >
              <FiTrash2 className="text-lg" />
            </button>
          </div>

          <div className="p-5 flex flex-col flex-1">
            <div className="mb-5 flex-1 p-1">
              <Link to={`/product/${product._id}`} className="block focus:outline-none">
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                    {product.name}
                  </h3>
              </Link>
              {product.brand && (
                  <p className="text-sm text-gray-400 mt-1">{product.brand}</p>
              )}
              <div className="mt-3 font-bold text-xl text-indigo-600">
                ₹{product.price?.toFixed(2)}
              </div>
            </div>

            <button
              onClick={(e) => handleMoveToCart(e, product)}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gray-900 text-white rounded-xl font-semibold hover:bg-indigo-600 transition-colors shadow-sm"
            >
              <FiShoppingCart /> Move to Cart
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};