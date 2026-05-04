/**
 * Contact Page Component
 * 
 * WORKFLOW: Contact Form Client-Side Flow
 * =======================================
 * 
 * USER JOURNEY:
 * ============
 * 
 * User visits /contact ──> Sees contact form ──> Fills in details
 *                                                          │
 *                                                          ▼
 *                                                   ┌──────────────┐
 *                                                   │  Validation  │
 *                                                   │  (HTML5 +    │
 *                                                   │   React)     │
 *                                                   └──────┬───────┘
 *                                                          │
 *                                                          ▼
 *                                                   ┌──────────────┐
 *                                                   │ Click Submit │
 *                                                   └──────┬───────┘
 *                                                          │
 *                                                          ▼
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │                           API CALL                                          │
 * │  POST /api/communications/contact                                           │
 * │  Body: { name, email, subject, message }                                    │
 * │  Headers: Content-Type: application/json                                    │
 * └─────────────────────────────────────────────────────────────────────────────┘
 *                                                          │
 *                              ┌───────────────────────────┼───────────────────────────┐
 *                              │                           │                           │
 *                              ▼                           ▼                           ▼
 *                        ┌─────────┐                 ┌─────────┐                 ┌─────────┐
 *                        │ Success │                 │  Error  │                 │ Network │
 *                        │  200    │                 │  400/   │                 │  Error  │
 *                        │         │                 │  500    │                 │         │
 *                        └────┬────┘                 └────┬────┘                 └────┬────┘
 *                             │                           │                           │
 *                             ▼                           ▼                           ▼
 *                    ┌─────────────┐             ┌─────────────┐             ┌─────────────┐
 *                    │ Show Toast  │             │ Show Toast  │             │ Show Toast  │
 *                    │ "Sent!"     │             │ Error msg   │             │ "Try again" │
 *                    └──────┬──────┘             └─────────────┘             └─────────────┘
 *                           │
 *                           ▼
 *                    ┌─────────────┐
 *                    │ Clear Form  │
 *                    │ Reset state │
 *                    └─────────────┘
 * 
 * STATE MANAGEMENT:
 * ================
 * - formData: { name, email, subject, message }
 * - submitting: boolean (shows loading spinner)
 * 
 * API INTEGRATION:
 * ===============
 * Uses axiosClient (configured in @/api/axiosClient)
 * Base URL automatically prepended
 * 
 * ERROR HANDLING:
 * ==============
 * - Network errors: Generic "try again" message
 * - Validation errors: Server message displayed
 * - Server errors: Error message from response
 * 
 * UI COMPONENTS:
 * =============
 * - Form inputs with icons
 * - Submit button with loading state
 * - Toast notifications (react-hot-toast)
 * - Contact info cards (email, phone, address)
 */

import React, { useState } from 'react';
import { Layout } from '@/modules/core/components/layout/Layout';
import { FiMail, FiPhone, FiMapPin, FiSend, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axiosClient from '@/api/axiosClient';

const Contact: React.FC = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        
        try {
            const response = await axiosClient.post('/communications/contact', formData);
            
            if (response.data.success) {
                toast.success(response.data.message || 'Message sent successfully! We\'ll get back to you soon.');
                setFormData({ name: '', email: '', subject: '', message: '' });
            } else {
                toast.error(response.data.message || 'Failed to send message. Please try again.');
            }
        } catch (error: any) {
            console.error('Contact form error:', error);
            toast.error(error.response?.data?.message || 'Failed to send message. Please try again later.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Layout>
            <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-12">
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-4">
                            Contact Us
                        </h1>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Have questions or need assistance? We're here to help. 
                            Reach out to us and we'll respond as soon as possible.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Contact Info Cards */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-2xl shadow-sm p-6">
                                <div className="flex items-start gap-4">
                                    <div className="bg-indigo-100 p-3 rounded-lg">
                                        <FiMail className="text-xl text-indigo-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-1">Email</h3>
                                        <a href="mailto:info@dylanbiotech.com" className="text-indigo-600 hover:text-indigo-700">
                                            info@dylanbiotech.com
                                        </a>
                                        <p className="text-sm text-gray-500 mt-1">We'll respond within 24 hours</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm p-6">
                                <div className="flex items-start gap-4">
                                    <div className="bg-green-100 p-3 rounded-lg">
                                        <FiPhone className="text-xl text-green-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-1">Phone</h3>
                                        <a href="tel:+911234567890" className="text-indigo-600 hover:text-indigo-700">
                                            +91 123 456 7890
                                        </a>
                                        <p className="text-sm text-gray-500 mt-1">Mon-Fri, 9am-6pm IST</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm p-6">
                                <div className="flex items-start gap-4">
                                    <div className="bg-purple-100 p-3 rounded-lg">
                                        <FiMapPin className="text-xl text-purple-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-1">Address</h3>
                                        <p className="text-gray-600">
                                            123 Biotech Avenue<br />
                                            Tech Park, Sector 15<br />
                                            Hyderabad, Telangana 500081
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm p-6">
                                <div className="flex items-start gap-4">
                                    <div className="bg-orange-100 p-3 rounded-lg">
                                        <FiClock className="text-xl text-orange-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-1">Business Hours</h3>
                                        <p className="text-gray-600">
                                            Monday - Friday: 9:00 AM - 6:00 PM<br />
                                            Saturday: 10:00 AM - 4:00 PM<br />
                                            Sunday: Closed
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-2xl shadow-sm p-8">
                                <h2 className="text-xl font-bold text-gray-900 mb-6">Send us a message</h2>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                                                Your Name
                                            </label>
                                            <input
                                                type="text"
                                                id="name"
                                                required
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                                                placeholder="John Doe"
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                                                Email Address
                                            </label>
                                            <input
                                                type="email"
                                                id="email"
                                                required
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                                                placeholder="john@example.com"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                                            Subject
                                        </label>
                                        <input
                                            type="text"
                                            id="subject"
                                            required
                                            value={formData.subject}
                                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                                            placeholder="How can we help?"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                                            Message
                                        </label>
                                        <textarea
                                            id="message"
                                            required
                                            rows={5}
                                            value={formData.message}
                                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition resize-none"
                                            placeholder="Tell us more about your inquiry..."
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full bg-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {submitting ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                Sending...
                                            </>
                                        ) : (
                                            <>
                                                <FiSend />
                                                Send Message
                                            </>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Contact;
