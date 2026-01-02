/**
 * Price Calculation Utilities
 * 
 * Shared pricing calculation logic for products and variants
 * Handles relationships between:
 * - Original Price (MRP)
 * - Discount Percentage
 * - Selling Price
 * - Cost Price
 */

export interface PriceFields {
    price: number;           // Selling Price
    originalPrice: number;   // MRP
    discountPercentage: number;
    costPrice: number;
}

export type PriceFieldName = 'price' | 'originalPrice' | 'discountPercentage' | 'costPrice';

/**
 * Calculates all price-related fields based on one field change
 * 
 * Logic:
 * - If originalPrice changes: recalculate selling price using discount
 * - If discountPercentage changes: recalculate selling price from original
 * - If price changes: recalculate discount percentage
 * - If costPrice changes: update cost only
 * 
 * @param currentValues - Current price field values
 * @param field - Which field is being changed
 * @param value - New value for that field
 * @returns Updated price fields object
 */
export function calculatePriceFields(
    currentValues: PriceFields,
    field: PriceFieldName,
    value: number
): PriceFields {
    let newPrice = currentValues.price;
    let newOriginalPrice = currentValues.originalPrice || 0;
    let newDiscount = currentValues.discountPercentage || 0;
    let newCostPrice = currentValues.costPrice || 0;

    // Ensure value is a valid number
    if (isNaN(value)) value = 0;

    if (field === 'costPrice') {
        newCostPrice = value;
    } else if (field === 'originalPrice') {
        newOriginalPrice = value;
        if (newDiscount > 0) {
            newPrice = newOriginalPrice * (1 - newDiscount / 100);
        } else {
            // If no discount, update selling price to match original price
            if (newPrice === 0 || newPrice === currentValues.originalPrice) {
                newPrice = newOriginalPrice;
            }
        }
    } else if (field === 'discountPercentage') {
        newDiscount = value;
        if (newOriginalPrice > 0) {
            newPrice = newOriginalPrice * (1 - newDiscount / 100);
        }
    } else if (field === 'price') {
        newPrice = value;
        // Calculate discount if we have original price
        if (newOriginalPrice > 0 && newPrice <= newOriginalPrice) {
            newDiscount = ((newOriginalPrice - newPrice) / newOriginalPrice) * 100;
        }
    }

    // Round to 2 decimal places
    newPrice = Math.round(newPrice * 100) / 100;
    newDiscount = Math.round(newDiscount * 100) / 100;

    return {
        price: newPrice,
        originalPrice: newOriginalPrice,
        discountPercentage: newDiscount,
        costPrice: newCostPrice,
    };
}

/**
 * Calculates selling price from original price and discount
 */
export function calculateSellingPrice(originalPrice: number, discountPercentage: number): number {
    const price = originalPrice * (1 - discountPercentage / 100);
    return Math.round(price * 100) / 100;
}

/**
 * Calculates discount percentage from original and selling price
 */
export function calculateDiscountPercentage(originalPrice: number, sellingPrice: number): number {
    if (originalPrice <= 0) return 0;
    const discount = ((originalPrice - sellingPrice) / originalPrice) * 100;
    return Math.round(discount * 100) / 100;
}
