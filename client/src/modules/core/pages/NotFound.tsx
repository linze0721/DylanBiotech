import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiSearch } from 'react-icons/fi';
import { Layout } from '@/modules/core/components/layout/Layout';

const NotFound: React.FC = () => {
    return (
        <Layout surfaceHeight={80}>
            <div className="min-h-[80vh] bg-gray-50 flex items-center justify-center px-4">
                <div className="max-w-md w-full text-center">
                    <h1 className="text-9xl font-black text-indigo-600/10 mb-4 tracking-tighter shadow-sm">
                        404
                    </h1>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        Page Not Found
                    </h2>
                    <p className="text-gray-600 mb-8 border-b pb-8">
                        The page you are looking for doesn't exist or has been moved. 
                        It might also be under construction.
                    </p>
                    <div className="space-y-4">
                        <Link 
                            to="/" 
                            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white rounded-xl py-3 font-semibold hover:bg-indigo-700 transition duration-300"
                        >
                            <FiHome className="text-xl" />
                            Back to Home
                        </Link>
                        <Link 
                            to="/products" 
                            className="w-full flex items-center justify-center gap-2 bg-white text-indigo-600 border-2 border-indigo-600 rounded-xl py-3 font-semibold hover:bg-indigo-50 transition duration-300"
                        >
                            <FiSearch className="text-xl" />
                            Browser Products
                        </Link>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default NotFound;
