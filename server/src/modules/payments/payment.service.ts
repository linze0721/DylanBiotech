
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { SettingsService } from '../settings/settings.service';
import { AppError } from '../core/errors/AppError';

export class PaymentService {
    private instance: Razorpay | null = null;
    private keySecret: string = '';
    private settingsService: SettingsService;

    constructor() {
        this.settingsService = new SettingsService();
    }

    /**
     * Initialize Razorpay instance from database settings
     */
    private async initRazorpay() {
        if (this.instance) return this.instance;

        const settings = await this.settingsService.getSettings();
        const razorpayConfig = settings?.payment?.razorpay;

        if (!razorpayConfig?.enabled || !razorpayConfig.keyId || !razorpayConfig.keySecret) {
            throw new AppError('Razorpay is not enabled or configured', 500);
        }

        this.keySecret = razorpayConfig.keySecret;
        this.instance = new Razorpay({
            key_id: razorpayConfig.keyId,
            key_secret: razorpayConfig.keySecret,
        });

        return this.instance;
    }

    /**
     * Create a Razorpay Order
     * @param amount Amount in smallest currency unit (paise for INR)
     * @param currency Currency code (default INR)
     */
    async createOrder(amount: number, currency: string = 'INR') {
        const instance = await this.initRazorpay();

        // Create order
        try {
            const order = await instance.orders.create({
                amount: Math.round(amount * 100), // Convert to paise
                currency,
                receipt: `receipt_${Date.now()}`
            });
            return order;
        } catch (error: unknown) {
            throw new AppError(`Razorpay order creation failed: ${error instanceof Error ? error.message : error}`, 500);
        }
    }

    /**
     * Verify Razorpay Payment Signature
     * @param razorpayOrderId
     * @param razorpayPaymentId
     * @param razorpaySignature
     */
    async verifyPayment(
        razorpayOrderId: string,
        razorpayPaymentId: string,
        razorpaySignature: string
    ): Promise<boolean> {
        // Ensure initialized to get secret
        if (!this.keySecret) {
            await this.initRazorpay();
        }

        const body = razorpayOrderId + '|' + razorpayPaymentId;

        const expectedSignature = crypto
            .createHmac('sha256', this.keySecret)
            .update(body.toString())
            .digest('hex');

        return expectedSignature === razorpaySignature;
    }

    /**
     * Verify Razorpay Webhook Signature against the untouched raw request body
     * @param rawBody Raw webhook request body buffer
     * @param razorpaySignature Signature from x-razorpay-signature header
     */
    async verifyWebhookSignature(rawBody: Buffer, razorpaySignature: string): Promise<boolean> {
        // Ensure initialized to get secret
        if (!this.keySecret) {
            await this.initRazorpay();
        }

        const expectedSignature = crypto
            .createHmac('sha256', this.keySecret)
            .update(rawBody)
            .digest('hex');

        if (razorpaySignature.length !== expectedSignature.length) {
            return false;
        }

        return crypto.timingSafeEqual(
            Buffer.from(expectedSignature, 'hex'),
            Buffer.from(razorpaySignature, 'hex')
        );
    }
}
