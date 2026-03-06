
import { LegalPageLayout } from '@/modules/core/components/layout/LegalPageLayout';

const ShippingPolicy = () => {
    return (
        <LegalPageLayout title="Shipping Policy" lastUpdated="January 16, 2026">
            <section>
                <h3>1. Processing Time</h3>
                <p>All orders are processed within 1-2 business days. Orders are not shipped or delivered on weekends or holidays.</p>

                <h3>2. Shipping Rates</h3>
                <p>Standard shipping is free for all orders above ₹500. For orders below ₹500, a flat shipping fee of ₹50 applies.</p>

                <h3>3. Delivery Estimates</h3>
                <p>Estimated delivery time is 3-7 business days depending on your location. Please note that delivery delays can occasionally occur.</p>

                <h3>4. Shipment Confirmation & Order Tracking</h3>
                <p>You will receive a Shipment Confirmation email once your order has shipped containing your tracking number(s). The tracking number will be active within 24 hours.</p>

                <h3>5. International Shipping</h3>
                <p>We currently ship only within India. We hope to expand to international locations in the future.</p>

                <h3>6. Damages</h3>
                <p>Dylan Biotech is not liable for any products damaged or lost during shipping. If you received your order damaged, please contact the shipment carrier to file a claim. Please save all packaging materials and damaged goods before filing a claim.</p>
            </section>
        </LegalPageLayout>
    );
};

export default ShippingPolicy;
