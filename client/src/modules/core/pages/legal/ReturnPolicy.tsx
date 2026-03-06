
import { LegalPageLayout } from '@/modules/core/components/layout/LegalPageLayout';

const ReturnPolicy = () => {
    return (
        <LegalPageLayout title="Return & Refund Policy" lastUpdated="January 16, 2026">
            <section>
                <h3>1. Return Policy</h3>
                <p>We want you to be completely satisfied with your purchase. If you are not satisfied, you may return the item within 7 days of delivery for a full refund or exchange, subject to the conditions below.</p>

                <h3>2. Eligibility for Returns</h3>
                <p>To be eligible for a return, your item must be:</p>
                <ul>
                    <li>Unused and in the same condition that you received it.</li>
                    <li>In the original packaging with all tags intact.</li>
                    <li>Accompanied by the receipt or proof of purchase.</li>
                </ul>

                <h3>3. Non-Returnable Items</h3>
                <p>Several types of goods are exempt from being returned, including:</p>
                <ul>
                    <li>Perishable goods.</li>
                    <li>Intimate or sanitary goods.</li>
                    <li>Gift cards.</li>
                </ul>

                <h3>4. Refund Process</h3>
                <p>Once your return is received and inspected, we will send you an email to notify you that we have received your returned item. We will also notify you of the approval or rejection of your refund. If approved, your refund will be processed, and a credit will automatically be applied to your original method of payment within 5-7 business days.</p>

                <h3>5. Shipping Returns</h3>
                <p>You will be responsible for paying for your own shipping costs for returning your item. Shipping costs are non-refundable. If you receive a refund, the cost of return shipping will be deducted from your refund (unless the return is due to our error).</p>
            </section>
        </LegalPageLayout>
    );
};

export default ReturnPolicy;
