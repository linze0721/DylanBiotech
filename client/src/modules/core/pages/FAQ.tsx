import React, { useState } from 'react';
import { Layout } from '@/modules/core/components/layout/Layout';
import { FiChevronDown, FiSearch } from 'react-icons/fi';

interface FAQItem {
    question: string;
    answer: string;
    category: string;
}

const faqData: FAQItem[] = [
    // Orders
    {
        category: 'Orders',
        question: 'How can I track my order?',
        answer: 'Once your order is shipped, you will receive a confirmation email with a tracking number and link. You can also track your order by logging into your account and visiting the "My Orders" section.',
    },
    {
        category: 'Orders',
        question: 'Can I modify or cancel my order?',
        answer: 'You can modify or cancel your order within 1 hour of placing it. After that, the order enters processing and cannot be changed. Please contact our customer support urgently if you need to make changes.',
    },
    {
        category: 'Orders',
        question: 'What payment methods do you accept?',
        answer: 'We accept all major credit/debit cards, UPI, net banking, and popular wallets like Paytm and PhonePe. We also offer EMI options on select products for orders above ₹5,000.',
    },
    // Shipping
    {
        category: 'Shipping',
        question: 'What are the shipping charges?',
        answer: 'Standard shipping is free for all orders above ₹500. For orders below ₹500, a flat shipping fee of ₹50 applies. Express delivery is available at an additional charge.',
    },
    {
        category: 'Shipping',
        question: 'How long does delivery take?',
        answer: 'Standard delivery takes 3-7 business days depending on your location. Express delivery (where available) takes 1-2 business days. Some remote areas may take longer.',
    },
    {
        category: 'Shipping',
        question: 'Do you ship internationally?',
        answer: 'Currently, we only ship within India. We\'re working on expanding to international locations and will announce when this service becomes available.',
    },
    // Returns
    {
        category: 'Returns & Refunds',
        question: 'What is your return policy?',
        answer: 'We offer a 7-day return policy for most products. Items must be unused, in original packaging, and accompanied by proof of purchase. Some products like perishables and personal care items are non-returnable.',
    },
    {
        category: 'Returns & Refunds',
        question: 'How do I initiate a return?',
        answer: 'Log into your account, go to "My Orders," select the order, and click "Return." You can also contact our customer support via email or phone to initiate a return.',
    },
    {
        category: 'Returns & Refunds',
        question: 'When will I receive my refund?',
        answer: 'Once your return is received and inspected, refunds are processed within 5-7 business days. The refund will be credited to your original payment method.',
    },
    // Account
    {
        category: 'Account',
        question: 'How do I create an account?',
        answer: 'Click on "Sign Up" in the top right corner. You can register using your email, phone number, or Google account. Follow the simple steps to complete your registration.',
    },
    {
        category: 'Account',
        question: 'I forgot my password. What should I do?',
        answer: 'Click on "Login" and then "Forgot Password." Enter your registered email, and we\'ll send you a link to reset your password.',
    },
    {
        category: 'Account',
        question: 'How do I update my delivery address?',
        answer: 'Log into your account, go to "My Profile," and select "Addresses." You can add, edit, or delete addresses there. You can also update the address during checkout.',
    },
    // Products
    {
        category: 'Products',
        question: 'Are your products authentic?',
        answer: 'Yes, all our products are 100% authentic and sourced directly from authorized distributors and manufacturers. We have strict quality control measures to ensure product authenticity.',
    },
    {
        category: 'Products',
        question: 'Do you offer warranties on products?',
        answer: 'Warranty terms vary by product and manufacturer. Product pages list specific warranty information. All warranty claims are handled according to manufacturer policies.',
    },
];

const FAQ: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState<string>('All');
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const categories = ['All', ...Array.from(new Set(faqData.map(item => item.category)))];

    const filteredFAQs = faqData.filter(item => {
        const matchesSearch = item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.answer.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <Layout>
            <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-12">
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-4">
                            Frequently Asked Questions
                        </h1>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Find answers to common questions about orders, shipping, returns, and more.
                        </p>
                    </div>

                    {/* Search */}
                    <div className="relative mb-8">
                        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                        <input
                            type="text"
                            placeholder="Search for answers..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition text-lg"
                        />
                    </div>

                    {/* Category Tabs */}
                    <div className="flex flex-wrap gap-2 mb-8">
                        {categories.map(category => (
                            <button
                                key={category}
                                onClick={() => setActiveCategory(category)}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                                    activeCategory === category
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-white text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>

                    {/* FAQ List */}
                    <div className="space-y-4">
                        {filteredFAQs.map((item, index) => (
                            <div
                                key={index}
                                className="bg-white rounded-2xl shadow-sm overflow-hidden"
                            >
                                <button
                                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                                    className="w-full px-6 py-4 flex items-center justify-between text-left"
                                >
                                    <span className="font-medium text-gray-900 pr-4">{item.question}</span>
                                    <FiChevronDown
                                        className={`text-gray-400 transition-transform ${
                                            openIndex === index ? 'rotate-180' : ''
                                        }`}
                                    />
                                </button>
                                {openIndex === index && (
                                    <div className="px-6 pb-4">
                                        <p className="text-gray-600">{item.answer}</p>
                                    </div>
                                )}
                            </div>
                        ))}

                        {filteredFAQs.length === 0 && (
                            <div className="text-center py-12">
                                <p className="text-gray-500">No questions found matching your search.</p>
                            </div>
                        )}
                    </div>

                    {/* Contact CTA */}
                    <div className="mt-12 bg-indigo-600 rounded-2xl p-8 text-center text-white">
                        <h2 className="text-2xl font-bold mb-2">Still have questions?</h2>
                        <p className="text-indigo-200 mb-4">
                            Can't find what you're looking for? Our support team is here to help.
                        </p>
                        <a
                            href="/contact"
                            className="inline-block bg-white text-indigo-600 px-6 py-3 rounded-xl font-semibold hover:bg-indigo-50 transition"
                        >
                            Contact Support
                        </a>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default FAQ;
