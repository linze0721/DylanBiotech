import React from 'react';
import { Layout } from './Layout';
import { FiArrowLeft } from 'react-icons/fi';
import { Link } from 'react-router-dom';

interface LegalPageLayoutProps {
    title: string;
    lastUpdated: string;
    children: React.ReactNode;
}

export const LegalPageLayout: React.FC<LegalPageLayoutProps> = ({ title, lastUpdated, children }) => {
    return (
        <Layout>
            <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    <div className="mb-8">
                        <Link to="/" className="text-indigo-600 hover:text-indigo-800 flex items-center gap-2 mb-4 font-medium transition-colors">
                            <FiArrowLeft /> Back to Home
                        </Link>
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-4">{title}</h1>
                        <p className="text-sm text-gray-500">Last updated: {lastUpdated}</p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-8 sm:p-12 prose prose-indigo prose-lg max-w-none">
                        {children}
                    </div>
                </div>
            </div>
        </Layout>
    );
};
