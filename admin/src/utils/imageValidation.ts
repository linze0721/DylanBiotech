/**
 * Image Validation Utilities
 * 
 * Shared validation functions for image URLs and file uploads
 * Used across AddProduct, AddCategory, AddTagCategory, and ProductVariants
 */

/**
 * Validates if a URL string is a valid image URL
 * Checks for:
 * - Valid URL format
 * - HTTP/HTTPS protocol
 * - Known image CDN domains
 * - Image file extensions
 * - Data URLs
 */
export function isValidImageUrl(url: string): boolean {
    if (!url.trim()) return false;

    try {
        const urlObj = new URL(url);

        // Check protocol
        if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
            return false;
        }

        // Allow known image CDN domains
        const knownImageCDNs = [
            'cloudinary.com',
            'unsplash.com',
            'images.unsplash.com',
            'pexels.com',
            'images.pexels.com',
            'pixabay.com',
            'images.pixabay.com',
            'imgur.com',
            'i.imgur.com',
        ];

        // Check if it's from a known CDN
        if (knownImageCDNs.some(cdn => urlObj.hostname.includes(cdn))) {
            return true;
        }

        // Check for data URIs
        if (url.includes('data:image')) {
            return true;
        }

        // Check if the URL or pathname ends with an image extension
        const imageExtensionRegex = /\.(jpg|jpeg|png|gif|webp|svg|bmp|ico)(\?.*)?$/i;
        const hasImageExtension = imageExtensionRegex.test(url) || imageExtensionRegex.test(urlObj.pathname);

        if (hasImageExtension) {
            return true;
        }

        return false;
    } catch (error) {
        return false;
    }
}

/**
 * Validates an image file for upload
 * Checks:
 * - File type (must be image/*)
 * - File size (max 10MB)
 * 
 * @returns Error message if invalid, null if valid
 */
export function validateImageFile(file: File | undefined): string | null {
    if (!file) return null;

    if (!file.type.startsWith('image/')) {
        return 'Please select an image file';
    }

    if (file.size > 10 * 1024 * 1024) {
        return 'Image size must be less than 10MB';
    }

    return null;
}

/**
 * Gets a preview URL for an image
 * Handles both File objects and URL strings
 * 
 * @param file - File object from input
 * @param url - URL string
 * @returns Preview URL or null
 */
export function getImagePreview(file: File | null, url: string): string | null {
    if (file) {
        return URL.createObjectURL(file);
    }

    if (url && isValidImageUrl(url)) {
        return url;
    }

    return null;
}

/**
 * Processes an image file upload with validation
 * Generic handler for file input changes
 * 
 * @param e - Change event from file input
 * @param onSuccess - Callback with valid file
 * @param onError - Callback with error message
 */
export function processImageFile(
    e: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (file: File) => void,
    onError: (error: string) => void
): void {
    const file = e.target.files?.[0];
    if (file) {
        const errorMsg = validateImageFile(file);
        if (errorMsg) {
            onError(errorMsg);
            return;
        }
        onSuccess(file);
    }
}
