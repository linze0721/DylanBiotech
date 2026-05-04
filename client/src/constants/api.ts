export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        LOGOUT: '/auth/logout',
        REFRESH: '/auth/refresh-token',
        CHECK_EMAIL: '/auth/check-email',
        SEND_OTP: '/auth/send-otp',
        VERIFY_OTP: '/auth/verify-otp',
        GOOGLE: '/auth/google',
        FIREBASE_PHONE: '/auth/firebase-phone-login',
        RESET_PASSWORD: '/auth/reset-password',
    },
    PRODUCTS: {
        LIST: '/products',
        DETAILS: (id: string) => `/products/${id}`,
        VARIANTS: (id: string) => `/products/${id}/variants`,
        VALIDATE_CART: '/products/validate-cart',
    },
    CATEGORIES: {
        LIST: '/categories',
        HIERARCHY: '/categories/hierarchy',
        FEATURED: '/categories?featured=true',
        WITH_COUNT: '/categories/with-count',
        BY_ID: (id: string) => `/categories/${id}`,
        BY_SLUG: (slug: string) => `/categories/slug/${slug}`,
        SEARCH: (query: string) => `/categories?search=${encodeURIComponent(query)}`,
    },
    TAG_CATEGORIES: {
        LIST: '/tag-categories',
    },
    USERS: {
        PROFILE: '/users/profile',
        CHANGE_PASSWORD: '/users/change-password',
        DELETE_ACCOUNT: '/users/delete-account',
        ADDRESS: '/users/profile/address',
        ADDRESS_BY_ID: (id: string) => `/users/profile/address/${id}`,
        ADDRESS_DEFAULT: (id: string) => `/users/profile/address/${id}/default`,
    },
    ORDERS: {
        LIST: '/orders',
        BY_ID: (id: string) => `/orders/${id}`,
        RETURN_REQUEST: (orderId: string) => `/orders/${orderId}/return-request`,
    },
    PAYMENT: {
        CHECKOUT: '/payment/checkout',
        VERIFY: '/payment/verify',
    },
    REVIEWS: {
        CREATE: '/reviews',
        BY_PRODUCT: (id: string) => `/reviews/product/${id}`,
    },
    COUPONS: {
        BASE: '/coupons',
        VALIDATE: '/coupons/validate',
        ACTIVE: '/coupons/active',
        ELIGIBILITY: (code: string) => `/coupons/${code}/eligibility`,
    },
    SETTINGS: {
        BASE: '/settings',
        PUBLIC: '/settings/public',
        USER: '/settings/user',
    },
} as const;
