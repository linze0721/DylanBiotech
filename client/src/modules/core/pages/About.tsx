import React from 'react';
import { Layout } from '@/modules/core/components/layout/Layout';
import { FiTarget, FiUsers, FiAward, FiHeart } from 'react-icons/fi';

const About: React.FC = () => {
    return (
        <Layout>
            <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    {/* Hero Section */}
                    <div className="text-center mb-12">
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-4">
                            About DylanBiotech
                        </h1>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                            Your trusted partner for premium biotech products and healthcare solutions. 
                            We're committed to quality, innovation, and your well-being.
                        </p>
                    </div>

                    {/* Mission Section */}
                    <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="bg-indigo-100 p-3 rounded-lg">
                                <FiTarget className="text-2xl text-indigo-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Our Mission</h2>
                        </div>
                        <p className="text-gray-600 leading-relaxed">
                            At DylanBiotech, we believe that everyone deserves access to high-quality biotech products 
                            and healthcare solutions. Our mission is to bridge the gap between cutting-edge biotechnology 
                            and everyday wellness, making premium products accessible and affordable for all.
                        </p>
                    </div>

                    {/* Values Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div className="bg-white rounded-2xl shadow-sm p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="bg-green-100 p-2 rounded-lg">
                                    <FiUsers className="text-xl text-green-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900">Customer First</h3>
                            </div>
                            <p className="text-gray-600 text-sm">
                                Our customers are at the heart of everything we do. We prioritize your health, 
                                safety, and satisfaction in every product we offer.
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl shadow-sm p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="bg-blue-100 p-2 rounded-lg">
                                    <FiAward className="text-xl text-blue-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900">Quality Assured</h3>
                            </div>
                            <p className="text-gray-600 text-sm">
                                Every product undergoes rigorous quality checks. We source from certified 
                                manufacturers and maintain the highest industry standards.
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl shadow-sm p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="bg-purple-100 p-2 rounded-lg">
                                    <FiHeart className="text-xl text-purple-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900">Sustainability</h3>
                            </div>
                            <p className="text-gray-600 text-sm">
                                We're committed to sustainable practices, from eco-friendly packaging to 
                                responsible sourcing and reducing our environmental footprint.
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl shadow-sm p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="bg-orange-100 p-2 rounded-lg">
                                    <FiTarget className="text-xl text-orange-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900">Innovation</h3>
                            </div>
                            <p className="text-gray-600 text-sm">
                                We continuously explore new technologies and products to bring you the 
                                latest advancements in biotechnology and healthcare.
                            </p>
                        </div>
                    </div>

                    {/* Stats Section */}
                    <div className="bg-indigo-600 rounded-2xl shadow-sm p-8 text-white">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                            <div>
                                <p className="text-3xl font-bold">10K+</p>
                                <p className="text-indigo-200 text-sm">Happy Customers</p>
                            </div>
                            <div>
                                <p className="text-3xl font-bold">500+</p>
                                <p className="text-indigo-200 text-sm">Products</p>
                            </div>
                            <div>
                                <p className="text-3xl font-bold">50+</p>
                                <p className="text-indigo-200 text-sm">Brands</p>
                            </div>
                            <div>
                                <p className="text-3xl font-bold">4.8</p>
                                <p className="text-indigo-200 text-sm">Average Rating</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default About;
