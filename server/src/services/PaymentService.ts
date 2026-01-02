import Razorpay from 'razorpay';
import crypto from 'crypto';
import Settings from '../models/SettingsModel';

export class PaymentService {
    private static instance: Razorpay | null = null;
    private static keySecret: string = '';

    /**
     * Initialize Razorpay instance from database settings
     */
    private static async initRazorpay() {
        const settings = await Settings.findOne();
        const razorpayConfig = settings?.payment?.razorpay;

        if (!razorpayConfig?.enabled || !razorpayConfig.keyId || !razorpayConfig.keySecret) {
            throw new Error('Razorpay is not enabled or configured');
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
    static async createOrder(amount: number, currency: string = 'INR') {
        const instance = await this.initRazorpay();

        // Create order
        const order = await instance.orders.create({
            amount: Math.round(amount * 100), // Convert to paise
            currency,
            receipt: `receipt_${Date.now()}`
        });

        return order;
    }

    /**
     * Verify Razorpay Payment Signature
     * @param razorpayOrderId
     * @param razorpayPaymentId
     * @param razorpaySignature
     */
    static async verifyPayment(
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
}
