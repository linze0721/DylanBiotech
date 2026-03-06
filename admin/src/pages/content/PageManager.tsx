import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiEdit, FiFileText } from 'react-icons/fi';
import { DataTable, Button, type DataTableColumn } from '@dylan/ui';
import { apiFetch } from '../../utils/apiFetch';
import AdminPageHeader from '../../components/common/AdminPageHeader';

interface Page {
    _id: string;
    slug: string;
    title: string;
    lastUpdated: string;
    isPublished: boolean;
}

export default function PageManager() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [pages, setPages] = useState<Page[]>([]);

    useEffect(() => {
        fetchPages();
    }, []);

    const fetchPages = async () => {
        try {
            setLoading(true);
            const data = await apiFetch<Page[]>('/content/pages');
            setPages(data);
        } catch (error) {
            console.error('Failed to fetch pages:', error);
            // Fallback for dev/demo if API isn't ready
            setPages([
                { _id: '1', slug: 'terms-and-conditions', title: 'Terms & Conditions', lastUpdated: new Date().toISOString(), isPublished: true },
                { _id: '2', slug: 'privacy-policy', title: 'Privacy Policy', lastUpdated: new Date().toISOString(), isPublished: true },
                { _id: '3', slug: 'about-us', title: 'About Us', lastUpdated: new Date().toISOString(), isPublished: false },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const columns: DataTableColumn<Page>[] = [
        {
            key: 'title',
            label: 'Page Title',
            render: (page) => (
                <div className="flex items-center gap-2">
                    <FiFileText className="text-text-secondary" />
                    <span className="font-medium text-text-primary">{page.title}</span>
                </div>
            ),
        },
        {
            key: 'slug',
            label: 'Slug',
            render: (page) => (
                <code className="bg-surface-highlight px-2 py-1 rounded text-sm text-text-secondary">
                    /{page.slug}
                </code>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            render: (page) => (
                <span className={`badge ${page.isPublished ? 'badge-success' : 'bg-gray-100 text-gray-700 border border-gray-200'}`}>
                    {page.isPublished ? 'Published' : 'Draft'}
                </span>
            ),
        },
        {
            key: 'lastUpdated',
            label: 'Last Updated',
            render: (page) => (
                <span className="text-text-secondary">
                    {new Date(page.lastUpdated).toLocaleDateString()}
                </span>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (page) => (
                <Button
                    variant="ghost"
                    onClick={() => navigate(`/admin/content/edit/${page.slug}`)}
                    className="border border-border-subtle"
                    leftIcon={<FiEdit className="text-sm" />}
                >
                    Edit
                </Button>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Content Management"
                description="Manage your site pages and content"
            />

            <DataTable<Page>
                columns={columns}
                data={pages}
                rowKey={(page) => page._id}
                loading={loading}
                loadingMessage="Loading pages..."
                emptyIcon={<FiFileText />}
                emptyTitle="No pages found"
                emptyMessage="Create your first content page to get started."
            />
        </div>
    );
}
