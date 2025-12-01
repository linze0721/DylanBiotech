import React from 'react';
import { Link } from 'react-router-dom';
import { FiFacebook, FiTwitter, FiInstagram, FiLinkedin, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

export const Footer: React.FC = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-gradient-to-br from-gray-900 via-indigo-900 to-purple-900 text-white">
            {/* Main Footer Content */}
            <div className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {/* Company Info */}
                    <div className="space-y-4">
                        <h3 className="text-2xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                            RogueThread
                        </h3>
                        <p className="text-gray-300 text-sm leading-relaxed">
                            Your trusted partner for premium biotech products and healthcare solutions. Quality and innovation in every product.
                        </p>
                        {/* Social Media */}
                        <div className="flex gap-3 pt-2">
                            <a
                                href="https://facebook.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors"
                                aria-label="Facebook"
                            >
                                <FiFacebook className="text-xl" />
                            </a>
                            <a
                                href="https://twitter.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors"
                                aria-label="Twitter"
                            >
                                <FiTwitter className="text-xl" />
                            </a>
                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors"
                                aria-label="Instagram"
                            >
                                <FiInstagram className="text-xl" />
                            </a>
                            <a
                                href="https://linkedin.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors"
                                aria-label="LinkedIn"
                            >
                                <FiLinkedin className="text-xl" />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="space-y-4">
                        <h4 className="text-lg font-semibold text-white">Quick Links</h4>
                        <ul className="space-y-2">
                            <li>
                                <Link to="/products" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    All Products
                                </Link>
                            </li>
                            <li>
                                <Link to="/products?featured=true" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    Featured Products
                                </Link>
                            </li>
                            <li>
                                <Link to="/products?tagCategory=Crazy+Deals" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    Crazy Deals
                                </Link>
                            </li>
                            <li>
                                <Link to="/about" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link to="/contact" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    Contact
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Customer Service */}
                    <div className="space-y-4">
                        <h4 className="text-lg font-semibold text-white">Customer Service</h4>
                        <ul className="space-y-2">
                            <li>
                                <Link to="/faq" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    FAQ
                                </Link>
                            </li>
                            <li>
                                <Link to="/shipping" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    Shipping Info
                                </Link>
                            </li>
                            <li>
                                <Link to="/returns" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    Returns Policy
                                </Link>
                            </li>
                            <li>
                                <Link to="/terms" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    Terms of Service
                                </Link>
                            </li>
                            <li>
                                <Link to="/privacy" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    Privacy Policy
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-4">
                        <h4 className="text-lg font-semibold text-white">Contact Us</h4>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-3">
                                <FiMail className="text-pink-400 mt-1 flex-shrink-0" />
                                <a href="mailto:info@roguethread.com" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    info@roguethread.com
                                </a>
                            </li>
                            <li className="flex items-start gap-3">
                                <FiPhone className="text-pink-400 mt-1 flex-shrink-0" />
                                <a href="tel:+1234567890" className="text-gray-300 hover:text-pink-400 transition-colors text-sm">
                                    +1 (234) 567-890
                                </a>
                            </li>
                            <li className="flex items-start gap-3">
                                <FiMapPin className="text-pink-400 mt-1 flex-shrink-0" />
                                <span className="text-gray-300 text-sm">
                                    123 Biotech Avenue<br />
                                    San Francisco, CA 94102
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-white/10">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-gray-400 text-sm text-center md:text-left">
                            © {currentYear} RogueThread. All rights reserved.
                        </p>
                        <div className="flex gap-6 text-sm">
                            <Link to="/terms" className="text-gray-400 hover:text-pink-400 transition-colors">
                                Terms
                            </Link>
                            <Link to="/privacy" className="text-gray-400 hover:text-pink-400 transition-colors">
                                Privacy
                            </Link>
                            <Link to="/cookies" className="text-gray-400 hover:text-pink-400 transition-colors">
                                Cookies
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};
