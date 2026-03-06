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
                <p><a href="${FRONTEND_URL}/account/orders/${order._id}" style="color: #4F46E5;">View Order Details</a></p>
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
