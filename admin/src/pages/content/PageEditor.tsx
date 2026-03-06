import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    TextField,
    Button,
    CircularProgress,
    FormControlLabel,
    Switch,
    Breadcrumbs,
    Link,
    Grid
} from '@mui/material';
import { Save as SaveIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import { apiFetch } from '../../utils/apiFetch';
import { toast } from 'react-hot-toast';

interface PageData {
    title: string;
    slug: string;
    content: string;
    isPublished: boolean;
}

export default function PageEditor() {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [page, setPage] = useState<PageData>({
        title: '',
        slug: slug || '',
        content: '',
        isPublished: true
    });

    useEffect(() => {
        if (slug) {
            fetchPage(slug);
        }
    }, [slug]);

    const fetchPage = async (pageSlug: string) => {
        try {
            setLoading(true);
            // Simulate API logic or fetch real data
            // const data = await apiFetch<PageData>(`/content/pages/${pageSlug}`);
            // setPage(data);

            // Mock Data for now
            const mockTitle = pageSlug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
            setPage({
                title: mockTitle,
                slug: pageSlug,
                content: `## ${mockTitle}\n\nAdd your content here...`,
                isPublished: true
            });
        } catch (error) {
            console.error('Failed to fetch page:', error);
            toast.error('Failed to load page content');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            await apiFetch(`/content/pages/${page.slug}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(page)
            });
            toast.success('Page saved successfully');
            navigate('/admin/content');
        } catch (error) {
            console.error('Error saving page:', error);
            toast.error('Failed to save page');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3 }}>
            {/* Header / Nav */}
            <Box sx={{ mb: 3 }}>
                <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 2 }}>
                    <Link component={RouterLink} to="/admin/content" color="inherit" underline="hover">
                        Content
                    </Link>
                    <Typography color="text.primary">{page.title}</Typography>
                </Breadcrumbs>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Button
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate('/admin/content')}
                            color="inherit"
                        >
                            Back
                        </Button>
                        <Typography variant="h5" fontWeight="bold">
                            Edit {page.title}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={page.isPublished}
                                    onChange={(e) => setPage({ ...page, isPublished: e.target.checked })}
                                />
                            }
                            label={page.isPublished ? "Published" : "Draft"}
                        />
                        <Button
                            variant="contained"
                            startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                            onClick={handleSave}
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </Box>
                </Box>
            </Box>

            {/* Editor Area */}
            <Paper sx={{ p: 3, borderRadius: 2 }}>
                <Grid container spacing={3}>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            label="Page Title"
                            variant="outlined"
                            value={page.title}
                            onChange={(e) => setPage({ ...page, title: e.target.value })}
                        />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            label="Slug (URL Path)"
                            variant="outlined"
                            value={page.slug}
                            disabled
                            helperText="Unique identifier for the page URL"
                        />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            label="Content (Markdown Supported)"
                            multiline
                            rows={20}
                            variant="outlined"
                            value={page.content}
                            onChange={(e) => setPage({ ...page, content: e.target.value })}
                            placeholder="# Heading&#10;&#10;Enter your page content here..."
                            sx={{ fontFamily: 'monospace' }}
                        />
                    </Grid>
                </Grid>
            </Paper>
        </Box>
    );
}
