
import { LegalPageLayout } from '@/modules/core/components/layout/LegalPageLayout';

const TermsAndConditions = () => {
    return (
        <LegalPageLayout title="Terms & Conditions" lastUpdated="January 16, 2026">
            <section>
                <h3>1. Introduction</h3>
                <p>Welcome to Dylan Biotech. By accessing our website and placing an order, you agree to be bound by these Terms and Conditions.</p>

                <h3>2. Account Registration</h3>
                <p>You may be required to register an account to access certain features. You are responsible for maintaining the confidentiality of your account credentials.</p>

                <h3>3. Product Information</h3>
                <p>We make every effort to display as accurately as possible the colors, features, specifications, and details of the products available on the Site. However, we do not guarantee that your device's display of any color will be accurate.</p>

                <h3>4. Pricing and Payment</h3>
                <p>All prices are in Indian Rupees (INR) unless otherwise stated. We reserve the right to change prices at any time. Payment must be made at the time of order via our secure payment gateway.</p>

                <h3>5. Intellectual Property</h3>
                <p>The Site and its original content, features, and functionality are owned by Dylan Biotech and are protected by international copyright, trademark, patent, trade secret, and other intellectual property or proprietary rights laws.</p>

                <h3>6. Limitation of Liability</h3>
                <p>In no event shall Dylan Biotech be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses.</p>

                <h3>7. Governing Law</h3>
                <p>These Terms shall be governed and construed in accordance with the laws of India, without regard to its conflict of law provisions.</p>
            </section>
        </LegalPageLayout>
    );
};

export default TermsAndConditions;
