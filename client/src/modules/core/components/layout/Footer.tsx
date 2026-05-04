import React from 'react';
import { Link } from 'react-router-dom';
import { FiFacebook, FiTwitter, FiInstagram, FiLinkedin, FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

export const Footer: React.FC = () => {
    const currentYear = new Date().getFullYear();

    return (

        <footer className="bg-slate-900  text-white">
            {/* Main Footer Content */}
            <div className="max-w-7xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {/* Company Info */}
                    <div className="space-y-4">
                        <img
                            src="/logo.png"
                            alt="DylanBiotech"
                            className="h-16 w-auto object-contain mb-4"
                        />
                        <p className="!text-slate-200 text-sm leading-relaxed font-medium">
                            Your trusted partner for premium biotech products and healthcare solutions. Quality and innovation in every product.
                        </p>
                        {/* Social Media */}
                        <div className="flex gap-3 pt-2">
                            <a
                                href="https://facebook.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white/10 hover:bg-white !text-white hover:!text-indigo-900 p-2 rounded-lg transition-all duration-300"
                                aria-label="Facebook"
                            >
                                <FiFacebook className="text-xl" />
                            </a>
                            <a
                                href="https://twitter.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white/10 hover:bg-white !text-white hover:!text-indigo-900 p-2 rounded-lg transition-all duration-300"
                                aria-label="Twitter"
                            >
                                <FiTwitter className="text-xl" />
                            </a>
                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white/10 hover:bg-white !text-white hover:!text-indigo-900 p-2 rounded-lg transition-all duration-300"
                                aria-label="Instagram"
                            >
                                <FiInstagram className="text-xl" />
                            </a>
                            <a
                                href="https://linkedin.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white/10 hover:bg-white !text-white hover:!text-indigo-900 p-2 rounded-lg transition-all duration-300"
                                aria-label="LinkedIn"
                            >
                                <FiLinkedin className="text-xl" />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="space-y-4">
                        <h4 className="text-lg font-bold !text-white tracking-wide">Quick Links</h4>
                        <ul className="space-y-2">
                            <li>
                                <Link to="/products" className="!text-slate-200 hover:!text-white hover:translate-x-1 transition-all duration-300 text-sm inline-block">
                                    All Products
                                </Link>
                            </li>
                            <li>
                                <Link to="/products?featured=true" className="!text-slate-200 hover:!text-white hover:translate-x-1 transition-all duration-300 text-sm inline-block">
                                    Featured Products
                                </Link>
                            </li>
                            <li>
                                <Link to="/products?tagCategory=Crazy+Deals" className="!text-slate-200 hover:!text-white hover:translate-x-1 transition-all duration-300 text-sm inline-block">
                                    Crazy Deals
                                </Link>
                            </li>
                            <li>
                                <Link to="/about" className="!text-slate-200 hover:!text-white hover:translate-x-1 transition-all duration-300 text-sm inline-block">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link to="/contact" className="!text-slate-200 hover:!text-white hover:translate-x-1 transition-all duration-300 text-sm inline-block">
                                    Contact
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Customer Service */}
                    <div className="space-y-4">
                        <h4 className="text-lg font-bold !text-white tracking-wide">Customer Service</h4>
                        <ul className="space-y-2">
                            <li>
                                <Link to="/faq" className="!text-slate-200 hover:!text-white hover:translate-x-1 transition-all duration-300 text-sm inline-block">
                                    FAQ
                                </Link>
                            </li>
                            <li>
                                <Link to="/shipping-policy" className="!text-slate-200 hover:!text-white hover:translate-x-1 transition-all duration-300 text-sm inline-block">
                                    Shipping Info
                                </Link>
                            </li>
                            <li>
                                <Link to="/return-policy" className="!text-slate-200 hover:!text-white hover:translate-x-1 transition-all duration-300 text-sm inline-block">
                                    Returns Policy
                                </Link>
                            </li>
                            <li>
                                <Link to="/terms-conditions" className="!text-slate-200 hover:!text-white hover:translate-x-1 transition-all duration-300 text-sm inline-block">
                                    Terms of Service
                                </Link>
                            </li>
                            <li>
                                <Link to="/privacy-policy" className="!text-slate-200 hover:!text-white hover:translate-x-1 transition-all duration-300 text-sm inline-block">
                                    Privacy Policy
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-4">
                        <h4 className="text-lg font-bold !text-white tracking-wide">Contact Us</h4>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-3 group">
                                <FiMail className="text-indigo-400 mt-1 flex-shrink-0 group-hover:text-white transition-colors" />
                                <a href="mailto:info@dylanbiotech.com" className="!text-slate-200 hover:!text-white transition-colors text-sm">
                                    info@dylanbiotech.com
                                </a>
                            </li>
                            <li className="flex items-start gap-3 group">
                                <FiPhone className="text-indigo-400 mt-1 flex-shrink-0 group-hover:text-white transition-colors" />
                                <a href="tel:+1234567890" className="!text-slate-200 hover:!text-white transition-colors text-sm">
                                    +1 (234) 567-890
                                </a>
                            </li>
                            <li className="flex items-start gap-3 group">
                                <FiMapPin className="text-indigo-400 mt-1 flex-shrink-0 group-hover:text-white transition-colors" />
                                <span className="!text-slate-200 text-sm group-hover:!text-white transition-colors">
                                    123 Biotech Avenue<br />
                                    San Francisco, CA 94102
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-indigo-900/50 bg-indigo-950/50">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-slate-300 text-sm text-center md:text-left font-medium">
                            © {currentYear} DylanBiotech. All rights reserved.
                        </p>
                        <div className="flex gap-6 text-sm">
                            <Link to="/terms-conditions" className="text-slate-300 hover:text-white transition-colors font-medium">
                                Terms
                            </Link>
                            <Link to="/privacy-policy" className="text-slate-300 hover:text-white transition-colors font-medium">
                                Privacy
                            </Link>
                            <Link to="/cookies" className="text-slate-300 hover:text-white transition-colors font-medium">
                                Cookies
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};
