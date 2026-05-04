import { FRONTEND_URL } from '../../core/config/env.config';

export const generateOrderEmail = (order: any): string => {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Confirmation</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background-color: #1a1a1a; color: #ffffff; padding: 30px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 300; letter-spacing: 1px; }
        .content { padding: 40px 30px; }
        .order-info { margin-bottom: 30px; border-bottom: 1px solid #eeeeee; padding-bottom: 20px; }
        .order-id { font-size: 18px; color: #1a1a1a; font-weight: bold; margin-bottom: 5px; }
        .order-date { color: #888; font-size: 14px; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        .items-table th { text-align: left; padding: 10px; border-bottom: 2px solid #eee; color: #888; font-size: 12px; text-transform: uppercase; }
        .items-table td { padding: 15px 10px; border-bottom: 1px solid #eee; vertical-align: top; }
        .item-image { width: 60px; height: 60px; object-fit: cover; border-radius: 4px; }
        .item-details { padding-left: 15px; }
        .item-name { font-weight: bold; color: #1a1a1a; display: block; margin-bottom: 4px; }
        .item-variant { color: #888; font-size: 12px; }
        .totals { background-color: #f9f9f9; padding: 20px; border-radius: 4px; }
        .total-row { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; }
        .total-row.final { border-top: 1px solid #ddd; padding-top: 10px; margin-top: 10px; font-weight: bold; font-size: 18px; color: #1a1a1a; }
        .footer { background-color: #f4f4f4; padding: 30px; text-align: center; font-size: 12px; color: #888; }
        .button { display: inline-block; background-color: #1a1a1a; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 4px; margin-top: 20px; font-weight: bold; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Order Confirmed</h1>
        </div>
        <div class="content">
            <p>Hello ${order.currUserName || 'Customer'},</p>
            <p>Thank you for your order! We've received it and are getting it ready to be shipped.</p>
            
            <div class="order-info">
                <div class="order-id">Order #${order._id}</div>
                <div class="order-date">${new Date().toLocaleDateString()}</div>
            </div>

            <table class="items-table">
                <thead>
                    <tr>
                        <th colspan="2">Item</th>
                        <th style="text-align: right">Qty</th>
                        <th style="text-align: right">Price</th>
                    </tr>
                </thead>
                <tbody>
                    ${order.items.map((item: any) => `
                    <tr>
                        <td style="width: 70px;">
                            ${item.productImage ? `<img src="${item.productImage}" alt="${item.productName}" class="item-image">` : ''}
                        </td>
                        <td class="item-details">
                            <span class="item-name">${item.productName}</span>
                            ${item.variant ? `<span class="item-variant">${item.variant.name}</span>` : ''}
                        </td>
                        <td style="text-align: right">x${item.quantity}</td>
                        <td style="text-align: right">₹${item.price.toFixed(2)}</td>
                    </tr>
                    `).join('')}
                </tbody>
            </table>

            <div class="totals">
                <div class="total-row">
                    <span>Subtotal</span>
                    <span>₹${order.subtotal.toFixed(2)}</span>
                </div>
                ${order.discount > 0 ? `
                <div class="total-row" style="color: green;">
                    <span>Discount</span>
                    <span>-₹${order.discount.toFixed(2)}</span>
                </div>` : ''}
                <div class="total-row">
                    <span>Shipping</span>
                    <span>${order.shippingCost === 0 ? 'Free' : `₹${order.shippingCost.toFixed(2)}`}</span>
                </div>
                 <div class="total-row">
                    <span>Tax</span>
                    <span>₹${order.tax.toFixed(2)}</span>
                </div>
                <div class="total-row final">
                    <span>Total</span>
                    <span>₹${order.total.toFixed(2)}</span>
                </div>
            </div>

            <div style="text-align: center;">
                <p><a href="${FRONTEND_URL}/order-confirmation/${order._id}" style="color: #4F46E5;">View Order Details</a></p>
            </div>
        </div>
        <div class="footer">
            <p>If you have any questions, reply to this email or contact our support team.</p>
            <p>&copy; ${new Date().getFullYear()} Dylan Biotech. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
};

// ─────────────────────────────────────────────
// Shipping Notification Email
// ─────────────────────────────────────────────
export const generateShippingEmail = (order: any): string => {
    const trackingSection = order.trackingInfo
        ? `
            <div style="background-color: #f0f4ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin: 0 0 12px 0; color: #1a1a1a; font-size: 16px;">📦 Tracking Details</h3>
                <table style="width: 100%; font-size: 14px;">
                    <tr>
                        <td style="padding: 6px 0; color: #666;">Carrier</td>
                        <td style="padding: 6px 0; text-align: right; font-weight: bold; color: #1a1a1a;">${order.trackingInfo.carrier}</td>
                    </tr>
                    <tr>
                        <td style="padding: 6px 0; color: #666;">Tracking Number</td>
                        <td style="padding: 6px 0; text-align: right; font-family: monospace; font-weight: bold; color: #1a1a1a;">${order.trackingInfo.trackingNumber}</td>
                    </tr>
                </table>
                ${order.trackingInfo.trackingUrl ? `
                <div style="text-align: center; margin-top: 15px;">
                    <a href="${order.trackingInfo.trackingUrl}" style="display: inline-block; background-color: #4F46E5; color: #ffffff; padding: 10px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">Track Your Package →</a>
                </div>` : ''}
            </div>
        `
        : '';

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Order Has Been Shipped!</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background-color: #4F46E5; color: #ffffff; padding: 30px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 300; letter-spacing: 1px; }
        .content { padding: 40px 30px; }
        .footer { background-color: #f4f4f4; padding: 30px; text-align: center; font-size: 12px; color: #888; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚚 Your Order Has Shipped!</h1>
        </div>
        <div class="content">
            <p>Hello ${order.currUserName || 'Customer'},</p>
            <p>Great news! Your order <strong>#${order.orderNumber || order._id}</strong> is on its way.</p>

            ${trackingSection}

            ${order.estimatedDelivery ? `
            <p style="text-align: center; color: #666; font-size: 14px; margin-top: 20px;">
                <strong>Estimated Delivery:</strong> ${new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>` : ''}

            <div style="text-align: center; margin-top: 30px;">
                <a href="${FRONTEND_URL}/order-confirmation/${order._id}" style="display: inline-block; background-color: #1a1a1a; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: bold;">View Order Details</a>
            </div>
        </div>
        <div class="footer">
            <p>If you have any questions about your delivery, please contact our support team.</p>
            <p>&copy; ${new Date().getFullYear()} Dylan Biotech. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
};

// ─────────────────────────────────────────────
// Delivery Confirmation Email
// ─────────────────────────────────────────────
export const generateDeliveryEmail = (order: any): string => {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Order Has Been Delivered!</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background-color: #16a34a; color: #ffffff; padding: 30px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 300; letter-spacing: 1px; }
        .content { padding: 40px 30px; }
        .footer { background-color: #f4f4f4; padding: 30px; text-align: center; font-size: 12px; color: #888; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>✅ Order Delivered!</h1>
        </div>
        <div class="content">
            <p>Hello ${order.currUserName || 'Customer'},</p>
            <p>Your order <strong>#${order.orderNumber || order._id}</strong> has been delivered successfully.</p>
            
            <p>We hope you love your purchase! If everything looks good, we'd appreciate a review.</p>

            <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
                <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">Need to return or exchange?</p>
                <p style="margin: 0; color: #888; font-size: 13px;">You can request a return within 7 days of delivery from your order details page.</p>
            </div>

            <div style="text-align: center; margin-top: 30px;">
                <a href="${FRONTEND_URL}/order-confirmation/${order._id}" style="display: inline-block; background-color: #1a1a1a; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: bold;">View Order</a>
            </div>
        </div>
        <div class="footer">
            <p>Thank you for shopping with us!</p>
            <p>&copy; ${new Date().getFullYear()} Dylan Biotech. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
};

// ─────────────────────────────────────────────
// Return Request Confirmation Email
// ─────────────────────────────────────────────
export const generateReturnRequestEmail = (order: any): string => {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Return Request Received</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background-color: #f59e0b; color: #ffffff; padding: 30px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 300; letter-spacing: 1px; }
        .content { padding: 40px 30px; }
        .footer { background-color: #f4f4f4; padding: 30px; text-align: center; font-size: 12px; color: #888; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔄 Return Request Received</h1>
        </div>
        <div class="content">
            <p>Hello ${order.currUserName || 'Customer'},</p>
            <p>We have received your return request for order <strong>#${order.orderNumber || order._id}</strong>.</p>

            ${order.returnInfo?.reason ? `
            <div style="background-color: #fffbeb; padding: 16px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0;">
                <p style="margin: 0; font-size: 14px; color: #92400e;"><strong>Reason:</strong> ${order.returnInfo.reason}</p>
                ${order.returnInfo.reasonNote ? `<p style="margin: 8px 0 0 0; font-size: 13px; color: #a16207;">${order.returnInfo.reasonNote}</p>` : ''}
            </div>` : ''}

            <p style="color: #666; font-size: 14px;">Our team will review your request and get back to you within 2–3 business days. You'll receive another email once your return has been approved or if we need more information.</p>

            <div style="text-align: center; margin-top: 30px;">
                <a href="${FRONTEND_URL}/order-confirmation/${order._id}" style="display: inline-block; background-color: #1a1a1a; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: bold;">View Order</a>
            </div>
        </div>
        <div class="footer">
            <p>If you have questions about the return process, contact our support team.</p>
            <p>&copy; ${new Date().getFullYear()} Dylan Biotech. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
};

// ─────────────────────────────────────────────
// Return Status Update Email (Approved/Rejected)
// ─────────────────────────────────────────────
export const generateReturnStatusEmail = (order: any, returnStatus: string): string => {
    const isApproved = returnStatus === 'Approved';

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Return ${isApproved ? 'Approved' : 'Update'}</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background-color: ${isApproved ? '#16a34a' : '#dc2626'}; color: #ffffff; padding: 30px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 300; letter-spacing: 1px; }
        .content { padding: 40px 30px; }
        .footer { background-color: #f4f4f4; padding: 30px; text-align: center; font-size: 12px; color: #888; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${isApproved ? '✅ Return Approved' : '❌ Return Update'}</h1>
        </div>
        <div class="content">
            <p>Hello ${order.currUserName || 'Customer'},</p>
            
            ${isApproved ? `
            <p>Your return request for order <strong>#${order.orderNumber || order._id}</strong> has been <strong style="color: #16a34a;">approved</strong>.</p>
            <div style="background-color: #f0fdf4; padding: 16px; border-radius: 8px; border-left: 4px solid #16a34a; margin: 20px 0;">
                <p style="margin: 0; font-size: 14px; color: #166534;">Your refund will be processed within 5–7 business days. You'll receive a separate notification once the refund has been initiated.</p>
            </div>
            ` : `
            <p>We've reviewed your return request for order <strong>#${order.orderNumber || order._id}</strong>. Unfortunately, your return has been <strong style="color: #dc2626;">${returnStatus.toLowerCase()}</strong>.</p>
            ${order.returnInfo?.adminNote ? `
            <div style="background-color: #fef2f2; padding: 16px; border-radius: 8px; border-left: 4px solid #dc2626; margin: 20px 0;">
                <p style="margin: 0; font-size: 14px; color: #991b1b;"><strong>Note from our team:</strong> ${order.returnInfo.adminNote}</p>
            </div>` : ''}
            `}

            <div style="text-align: center; margin-top: 30px;">
                <a href="${FRONTEND_URL}/order-confirmation/${order._id}" style="display: inline-block; background-color: #1a1a1a; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: bold;">View Order</a>
            </div>
        </div>
        <div class="footer">
            <p>If you have any questions, contact our support team.</p>
            <p>&copy; ${new Date().getFullYear()} Dylan Biotech. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
};

// ─────────────────────────────────────────────
// Welcome Email (Registration)
// ─────────────────────────────────────────────
export const generateWelcomeEmail = (user: { name: string; email: string }): string => {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Dylan Biotech!</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background-color: #1a1a1a; color: #ffffff; padding: 40px 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 28px; font-weight: 300; letter-spacing: 1px; }
        .content { padding: 40px 30px; }
        .footer { background-color: #f4f4f4; padding: 30px; text-align: center; font-size: 12px; color: #888; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Welcome to Dylan Biotech 🎉</h1>
        </div>
        <div class="content">
            <p>Hello ${user.name || 'there'},</p>
            <p>Welcome to the Dylan Biotech family! We're thrilled to have you on board.</p>
            
            <div style="background-color: #f9f9f9; padding: 24px; border-radius: 8px; margin: 24px 0;">
                <h3 style="margin: 0 0 12px 0; color: #1a1a1a; font-size: 16px;">Here's what you can do:</h3>
                <ul style="padding-left: 20px; margin: 0; color: #555; font-size: 14px;">
                    <li style="margin-bottom: 8px;">Browse our latest clothing collections</li>
                    <li style="margin-bottom: 8px;">Save your favourite items to your wishlist</li>
                    <li style="margin-bottom: 8px;">Get exclusive member-only offers and early access</li>
                    <li style="margin-bottom: 0;">Enjoy a seamless checkout with saved addresses</li>
                </ul>
            </div>

            <div style="text-align: center; margin-top: 30px;">
                <a href="${FRONTEND_URL}/products" style="display: inline-block; background-color: #1a1a1a; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 16px;">Start Shopping →</a>
            </div>
        </div>
        <div class="footer">
            <p>We're here to help! Reach out to us anytime.</p>
            <p>&copy; ${new Date().getFullYear()} Dylan Biotech. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
};
