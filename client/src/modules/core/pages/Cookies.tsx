import React from 'react';
import { LegalPageLayout } from '@/modules/core/components/layout/LegalPageLayout';

const Cookies: React.FC = () => {
    return (
        <LegalPageLayout title="Cookie Policy" lastUpdated="January 16, 2026">
            <section>
                <h3>1. What Are Cookies</h3>
                <p>
                    Cookies are small text files that are placed on your computer or mobile device when you visit our website. 
                    They are widely used to make websites work more efficiently and provide information to website owners.
                </p>

                <h3>2. How We Use Cookies</h3>
                <p>We use cookies for the following purposes:</p>
                <ul>
                    <li><strong>Essential Cookies:</strong> Required for the website to function properly, such as maintaining your shopping cart and processing transactions.</li>
                    <li><strong>Authentication Cookies:</strong> Remember your login status so you don't have to log in repeatedly.</li>
                    <li><strong>Preference Cookies:</strong> Remember your preferences like language, region, and display settings.</li>
                    <li><strong>Analytics Cookies:</strong> Help us understand how visitors interact with our website so we can improve it.</li>
                    <li><strong>Marketing Cookies:</strong> Used to deliver relevant advertisements based on your interests.</li>
                </ul>

                <h3>3. Types of Cookies We Use</h3>
                <p>
                    <strong>Session Cookies:</strong> Temporary cookies that are deleted when you close your browser.
                </p>
                <p>
                    <strong>Persistent Cookies:</strong> Remain on your device for a set period or until manually deleted.
                </p>
                <p>
                    <strong>First-Party Cookies:</strong> Set by DylanBiotech directly.
                </p>
                <p>
                    <strong>Third-Party Cookies:</strong> Set by third-party services like analytics providers and payment processors.
                </p>

                <h3>4. Managing Cookies</h3>
                <p>
                    You can control and manage cookies in various ways:
                </p>
                <ul>
                    <li>Through your browser settings - most browsers allow you to block, delete, or manage cookies</li>
                    <li>By using private/incognito browsing mode</li>
                    <li>By opting out of specific cookie categories through our cookie preferences tool</li>
                </ul>
                <p>
                    Please note that disabling certain cookies may affect the functionality of our website and your shopping experience.
                </p>

                <h3>5. Browser Cookie Settings</h3>
                <p>Here's how to manage cookies in popular browsers:</p>
                <ul>
                    <li><strong>Chrome:</strong> Settings → Privacy and security → Cookies and other site data</li>
                    <li><strong>Firefox:</strong> Settings → Privacy & Security → Cookies and Site Data</li>
                    <li><strong>Safari:</strong> Preferences → Privacy → Manage Website Data</li>
                    <li><strong>Edge:</strong> Settings → Cookies and site permissions → Cookies and site data</li>
                </ul>

                <h3>6. Third-Party Services</h3>
                <p>We use the following third-party services that may set cookies:</p>
                <ul>
                    <li>Google Analytics - for website analytics</li>
                    <li>Razorpay - for payment processing</li>
                    <li>Cloudinary - for image delivery</li>
                    <li>Facebook/Meta, Google - for advertising (if applicable)</li>
                </ul>

                <h3>7. Updates to This Policy</h3>
                <p>
                    We may update this Cookie Policy from time to time to reflect changes in technology or regulations. 
                    We will notify you of any significant changes by posting the new policy on this page.
                </p>

                <h3>8. Contact Us</h3>
                <p>
                    If you have any questions about our use of cookies, please contact us at:
                </p>
                <ul>
                    <li>Email: privacy@dylanbiotech.com</li>
                    <li>Phone: +91 123 456 7890</li>
                </ul>
            </section>
        </LegalPageLayout>
    );
};

export default Cookies;
