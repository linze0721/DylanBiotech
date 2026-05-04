/**
 * SMS Service with MSG91 Integration
 * 
 * WORKFLOW: SMS Notification System
 * ================================
 * 
 * OVERVIEW:
 * ========
 * This service handles SMS notifications for order updates, OTP, and refunds.
 * Uses MSG91 for production (India-focused) with fallback to console logging in dev.
 * 
 * SMS TYPES SUPPORTED:
 * ====================
 * 
 * 1. ORDER STATUS SMS
 *    Order Confirmed  ──> "Hi! Your order #12345 has been confirmed..."
 *    Order Shipped    ──> "Great news! Your order #12345 has been shipped..."
 *    Order Delivered  ──> "Your order #12345 has been delivered..."
 *    Order Cancelled  ──> "Your order #12345 has been cancelled..."
 * 
 * 2. PAYMENT SMS
 *    Payment Received ──> "Payment of ₹999 received for order #12345..."
 *    Refund Processed ──> "Refund of ₹999 for order #12345 has been processed..."
 * 
 * 3. OTP SMS (Alternative to Firebase)
 *    Send OTP         ──> "Your DylanBiotech verification code is: 123456..."
 *    Verify OTP       ──> Validate OTP via MSG91 API
 * 
 * ARCHITECTURE:
 * ============
 * 
 * ┌─────────────────┐
 * │  Order Status   │
 * │    Change       │
 * └────────┬────────┘
 *          │
 *          ▼
 * ┌─────────────────┐     ┌─────────────────┐
 * │  OrderService   │────>│   SMSService    │
 * │  (triggers)     │     │  (This File)    │
 * └─────────────────┘     └────────┬────────┘
 *                                  │
 *                    ┌─────────────┼─────────────┐
 *                    │             │             │
 *                    ▼             ▼             ▼
 *              ┌─────────┐   ┌─────────┐   ┌──────────┐
 *              │  Dev    │   │  MSG91  │   │  Error   │
 *              │  Mode   │   │  API    │   │  Handler │
 *              │ (logs)  │   │ (prod)  │   │          │
 *              └─────────┘   └────┬────┘   └──────────┘
 *                                 │
 *                                 ▼
 *                          ┌─────────────┐
 *                          │  MSG91      │
 *                          │  Servers    │
 *                          └──────┬──────┘
 *                                 │
 *                                 ▼
 *                          ┌─────────────┐
 *                          │  Customer   │
 *                          │  Phone      │
 *                          └─────────────┘
 * 
 * MSG91 INTEGRATION:
 * ==================
 * 
 * 1. Transactional SMS (Order updates)
 *    POST https://api.msg91.com/api/v2/sendsms
 *    Headers: authkey, Content-Type
 *    Body: {
 *      sender: "DYLANBT",
 *      route: "4",  // Transactional
 *      country: "91",
 *      sms: [{ message, to: [phone] }]
 *    }
 * 
 * 2. OTP SMS
 *    GET https://api.msg91.com/api/v5/otp
 *    Query: authkey, template_id, mobile, otp
 * 
 * 3. Verify OTP
 *    GET https://api.msg91.com/api/v5/otp/verify
 *    Query: authkey, mobile, otp
 * 
 * PHONE NUMBER HANDLING:
 * ======================
 * - Input: +91 98765 43210 or 9876543210
 * - Cleaned: 9876543210 (10 digits)
 * - Validation: Must start with 6-9, 10 digits total
 * - Invalid numbers are rejected with warning log
 * 
 * ENVIRONMENT VARIABLES:
 * ======================
 * MSG91_AUTH_KEY        - Your MSG91 auth key (required for production)
 * MSG91_SENDER_ID       - 6-character sender ID (default: DYLANBT)
 * MSG91_OTP_TEMPLATE_ID - Template ID for OTP (optional)
 * 
 * SETUP INSTRUCTIONS:
 * ===================
 * 1. Sign up at msg91.com
 * 2. Complete KYC (mandatory for transactional SMS)
 * 3. Get Auth Key from Dashboard
 * 4. Register sender ID (6 characters, e.g., DYLANBT)
 * 5. Create SMS templates (required by TRAI regulations)
 * 6. Add credentials to .env file
 * 
 * FALLBACK BEHAVIOR:
 * =================
 * If MSG91_AUTH_KEY is not set:
 * - SMS are logged to console instead of sent
 * - OTP verification always returns true
 * - Useful for development/testing
 */

import logger from '../../core/utils/logger';

export interface SMSOptions {
    phoneNumber: string;
    message: string;
}

interface MSG91Config {
    authKey: string;
    senderId: string;
    route: string; // '4' for transactional, '1' for promotional
    countryCode: string;
}

/**
 * SMS Service supporting multiple providers
 * Primary: MSG91 (India-focused, recommended)
 * Fallback: Console logging for development
 */
export class SMSService {
    private msg91Config: MSG91Config | null = null;

    constructor() {
        // Initialize MSG91 config from environment
        const authKey = process.env.MSG91_AUTH_KEY;
        const senderId = process.env.MSG91_SENDER_ID || 'DYLANBT';
        
        if (authKey) {
            this.msg91Config = {
                authKey,
                senderId,
                route: '4', // Transactional route
                countryCode: '91',
            };
            logger.info('✅ MSG91 SMS service initialized');
        } else {
            logger.warn('⚠️ MSG91 not configured - SMS will be logged only');
        }
    }

    /**
     * Send SMS using MSG91
     */
    async sendSMS(options: SMSOptions): Promise<boolean> {
        try {
            const { phoneNumber, message } = options;
            
            // Clean phone number (remove +91 if present)
            const cleanNumber = phoneNumber.replace(/^\+91/, '').replace(/\s/g, '');
            
            // Validate phone number
            if (!/^[6-9]\d{9}$/.test(cleanNumber)) {
                logger.warn(`Invalid Indian phone number: ${phoneNumber}`);
                return false;
            }

            // If MSG91 is configured, send actual SMS
            if (this.msg91Config) {
                return await this.sendViaMSG91(cleanNumber, message);
            }
            
            // Development: log the SMS
            logger.info(`[DEV SMS] To: ${cleanNumber}, Message: ${message}`);
            return true;
        } catch (error) {
            logger.error('Failed to send SMS:', error);
            return false;
        }
    }

    /**
     * Send SMS via MSG91 API
     */
    private async sendViaMSG91(phoneNumber: string, message: string): Promise<boolean> {
        if (!this.msg91Config) return false;

        try {
            const url = 'https://api.msg91.com/api/v2/sendsms';
            
            const payload = {
                sender: this.msg91Config.senderId,
                route: this.msg91Config.route,
                country: this.msg91Config.countryCode,
                sms: [
                    {
                        message: message,
                        to: [phoneNumber],
                    },
                ],
            };

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'authkey': this.msg91Config.authKey,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const error = await response.text();
                logger.error(`MSG91 API error: ${error}`);
                return false;
            }

            const result = await response.json();
            
            if (result.type === 'success') {
                logger.info(`SMS sent successfully to ${phoneNumber}`);
                return true;
            } else {
                logger.error(`MSG91 send failed: ${JSON.stringify(result)}`);
                return false;
            }
        } catch (error) {
            logger.error('MSG91 send error:', error);
            return false;
        }
    }

    /**
     * Send OTP via MSG91 (alternative to Firebase)
     */
    async sendOTP(phoneNumber: string, otp: string): Promise<boolean> {
        if (!this.msg91Config) {
            logger.info(`[DEV OTP] To: ${phoneNumber}, OTP: ${otp}`);
            return true;
        }

        try {
            const cleanNumber = phoneNumber.replace(/^\+91/, '').replace(/\s/g, '');
            const templateId = process.env.MSG91_OTP_TEMPLATE_ID;
            
            if (!templateId) {
                // Fallback to regular SMS if no OTP template
                return this.sendSMS({
                    phoneNumber,
                    message: `Your DylanBiotech verification code is: ${otp}. Valid for 10 minutes.`,
                });
            }

            const url = `https://api.msg91.com/api/v5/otp?authkey=${this.msg91Config.authKey}&template_id=${templateId}&mobile=${cleanNumber}&otp=${otp}`;
            
            const response = await fetch(url, { method: 'GET' });
            const result = await response.json();

            if (result.type === 'success') {
                logger.info(`OTP sent successfully to ${phoneNumber}`);
                return true;
            } else {
                logger.error(`MSG91 OTP failed: ${JSON.stringify(result)}`);
                return false;
            }
        } catch (error) {
            logger.error('MSG91 OTP error:', error);
            return false;
        }
    }

    /**
     * Verify OTP via MSG91
     */
    async verifyOTP(phoneNumber: string, otp: string): Promise<boolean> {
        if (!this.msg91Config) {
            // In dev mode, always return true
            return true;
        }

        try {
            const cleanNumber = phoneNumber.replace(/^\+91/, '').replace(/\s/g, '');
            const url = `https://api.msg91.com/api/v5/otp/verify?authkey=${this.msg91Config.authKey}&mobile=${cleanNumber}&otp=${otp}`;
            
            const response = await fetch(url, { method: 'GET' });
            const result = await response.json();

            return result.type === 'success';
        } catch (error) {
            logger.error('MSG91 OTP verify error:', error);
            return false;
        }
    }

    /**
     * Send order status update SMS
     */
    async sendOrderStatusSMS(phoneNumber: string, orderNumber: string, status: string): Promise<boolean> {
        const messages: Record<string, string> = {
            'Confirmed': `Hi! Your order #${orderNumber} has been confirmed. We'll notify you when it's shipped. - DylanBiotech`,
            'Shipped': `Great news! Your order #${orderNumber} has been shipped. Track your order on our website. - DylanBiotech`,
            'Delivered': `Your order #${orderNumber} has been delivered. Thank you for shopping with DylanBiotech!`,
            'Cancelled': `Your order #${orderNumber} has been cancelled. If you have questions, please contact support. - DylanBiotech`,
        };

        const message = messages[status] || `Your order #${orderNumber} status: ${status}. - DylanBiotech`;
        
        return this.sendSMS({ phoneNumber, message });
    }

    /**
     * Send payment confirmation SMS
     */
    async sendPaymentConfirmationSMS(phoneNumber: string, orderNumber: string, amount: number): Promise<boolean> {
        const message = `Payment of ₹${amount} received for order #${orderNumber}. Thank you! - DylanBiotech`;
        return this.sendSMS({ phoneNumber, message });
    }

    /**
     * Send refund notification SMS
     */
    async sendRefundSMS(phoneNumber: string, orderNumber: string, amount: number): Promise<boolean> {
        const message = `Refund of ₹${amount} for order #${orderNumber} has been processed. It will reflect in 5-7 business days. - DylanBiotech`;
        return this.sendSMS({ phoneNumber, message });
    }
}

export const smsService = new SMSService();
