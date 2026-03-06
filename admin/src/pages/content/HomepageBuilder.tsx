import { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Card,
    Typography,
    IconButton,
    Switch,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    CircularProgress,
    Snackbar,
    Alert
} from '@mui/material';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MdDragIndicator, MdAdd, MdSettings, MdDelete } from 'react-icons/md';
import {
    getHomepageLayout,
    updateHomepageLayout,
    type LayoutSection
} from '../../services/layoutApi';
import { uploadImage } from '../../services/uploadApi';
import { FiSave } from 'react-icons/fi';
import { MdCloudUpload } from 'react-icons/md';

// Define available section templates
const SECTION_TEMPLATES = [
    { type: 'Hero', name: 'Hero Banner' },
    { type: 'FeaturedProducts', name: 'Featured Products' },
    { type: 'FlashDrops', name: 'Flash Drops' },
    { type: 'BestSellers', name: 'Best Sellers' },
    { type: 'NewArrivals', name: 'New Arrivals' },
    { type: 'TrendingNow', name: 'Trending Now' },
    { type: 'CollectionShowcase', name: 'Collection Showcase' },
    { type: 'BrandValues', name: 'Brand Values' },
    { type: 'InstagramFeed', name: 'Instagram Feed' },
    { type: 'NewsletterSection', name: 'Newsletter' }
];

// Sortable Item Component
interface SortableItemProps {
    section: LayoutSection;
    onEdit: (section: LayoutSection) => void;
    onDelete: (id: string) => void;
    onToggleActive: (id: string, active: boolean) => void;
}

function SortableItem({ section, onEdit, onDelete, onToggleActive }: SortableItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: section.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const templateSettings = SECTION_TEMPLATES.find(t => t.type === section.type);

    return (
        <Card
            ref={setNodeRef}
            style={style}
            sx={{
                mb: 2,
                bgcolor: section.active ? 'background.paper' : 'action.hover',
                opacity: section.active ? 1 : 0.6,
                border: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                p: 1
            }}
        >
            <Box
                {...attributes}
                {...listeners}
                sx={{ cursor: 'grab', pr: 2, pl: 1, display: 'flex', alignItems: 'center' }}
            >
                <MdDragIndicator size={24} color="gray" />
            </Box>
            <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 500 }}>
                    {templateSettings?.name || section.type}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Type: {section.type} | ID: {section.id}
                </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Switch
                    size="small"
                    checked={section.active}
                    onChange={(e) => onToggleActive(section.id, e.target.checked)}
                />
                <IconButton size="small" onClick={() => onEdit(section)}>
                    <MdSettings />
                </IconButton>
                <IconButton size="small" color="error" onClick={() => onDelete(section.id)}>
                    <MdDelete />
                </IconButton>
            </Box>
        </Card>
    );
}


export default function HomepageBuilder() {
    const [sections, setSections] = useState<LayoutSection[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

    // Edit Dialog State
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [currentEditSection, setCurrentEditSection] = useState<LayoutSection | null>(null);

    // Add Dialog State
    const [addDialogOpen, setAddDialogOpen] = useState(false);

    // Upload State
    const [uploadingSlide, setUploadingSlide] = useState<number | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    useEffect(() => {
        fetchLayout();
    }, []);

    const fetchLayout = async () => {
        try {
            setLoading(true);
            const layout = await getHomepageLayout();
            setSections(layout.sections);
        } catch (error: any) {
            setNotification({ open: true, message: error.message || 'Failed to fetch layout', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleSaveLayout = async () => {
        try {
            setSaving(true);
            await updateHomepageLayout(sections);
            setNotification({ open: true, message: 'Layout saved successfully!', severity: 'success' });
        } catch (error: any) {
            setNotification({ open: true, message: error.message || 'Failed to save layout', severity: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setSections((items) => {
                const oldIndex = items.findIndex((i) => i.id === active.id);
                const newIndex = items.findIndex((i) => i.id === over.id);

                return arrayMove(items, oldIndex, newIndex);
            });
        }
    };

    const handleToggleActive = (id: string, active: boolean) => {
        setSections(items => items.map(item => item.id === id ? { ...item, active } : item));
    };

    const handleDeleteSection = (id: string) => {
        if (window.confirm('Are you sure you want to remove this section?')) {
            setSections(items => items.filter(item => item.id !== id));
        }
    };

    const handleAddSection = (type: string) => {
        const newSection: LayoutSection = {
            id: `${type.toLowerCase()}-${Date.now()}`,
            type,
            props: {},
            active: true
        };
        setSections([...sections, newSection]);
        setAddDialogOpen(false);
    };

    const handleEditPropsChange = (key: string, value: any) => {
        if (currentEditSection) {
            setCurrentEditSection({
                ...currentEditSection,
                props: { ...(currentEditSection.props || {}), [key]: value }
            });
        }
    };

    const saveEditProps = () => {
        if (currentEditSection) {
            setSections(items => items.map(item => item.id === currentEditSection.id ? currentEditSection : item));
            setEditDialogOpen(false);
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
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">Homepage Builder</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                        variant="outlined"
                        startIcon={<MdAdd />}
                        onClick={() => setAddDialogOpen(true)}
                    >
                        Add Section
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<FiSave />}
                        onClick={handleSaveLayout}
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : 'Save Layout'}
                    </Button>
                </Box>
            </Box>

            <Card sx={{ p: 2, bgcolor: 'background.default' }}>
                <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 2 }}>
                    Drag and drop sections to reorder them on the homepage. Disabled sections are hidden from users.
                </Typography>

                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={sections.map(s => s.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {sections.map(section => (
                            <SortableItem
                                key={section.id}
                                section={section}
                                onEdit={(sec) => {
                                    setCurrentEditSection(sec);
                                    setEditDialogOpen(true);
                                }}
                                onDelete={handleDeleteSection}
                                onToggleActive={handleToggleActive}
                            />
                        ))}
                    </SortableContext>
                </DndContext>

                {sections.length === 0 && (
                    <Box sx={{ textAlign: 'center', p: 4, bgcolor: 'background.paper', borderRadius: 1 }}>
                        <Typography color="text.secondary">No sections in layout. Add one to get started.</Typography>
                    </Box>
                )}
            </Card>

            {/* Add Dialog */}
            <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Add New Section</DialogTitle>
                <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Select a section template to add to the homepage.</Typography>
                    {SECTION_TEMPLATES.map(template => (
                        <Button
                            key={template.type}
                            variant="outlined"
                            fullWidth
                            sx={{ justifyContent: 'flex-start', py: 1.5 }}
                            onClick={() => handleAddSection(template.type)}
                        >
                            {template.name} ({template.type})
                        </Button>
                    ))}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
                </DialogActions>
            </Dialog>

            {/* Edit Props Dialog */}
            <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Edit Section Variables</DialogTitle>
                <DialogContent dividers>
                    {currentEditSection && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
                            <TextField
                                label="Section Title Override"
                                fullWidth
                                value={(currentEditSection.props || {}).title || ''}
                                onChange={(e) => handleEditPropsChange('title', e.target.value)}
                                placeholder="Leave blank for default"
                            />
                            <TextField
                                label="Background Color (Hex)"
                                fullWidth
                                value={(currentEditSection.props || {}).backgroundColor || ''}
                                onChange={(e) => handleEditPropsChange('backgroundColor', e.target.value)}
                                placeholder="#ffffff"
                            />
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                More component-specific configuration options can be added here based on the section type.
                            </Typography>

                            {/* Hero Specific Configuration */}
                            {currentEditSection.type === 'Hero' && (
                                <Box sx={{ mt: 2 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                        <Typography variant="subtitle1" fontWeight="bold">Banner Slides</Typography>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            startIcon={<MdAdd />}
                                            onClick={() => {
                                                const items = ((currentEditSection.props || {}).items || []) as any[];
                                                handleEditPropsChange('items', [...items, { id: Date.now(), type: 'image', src: '', alt: '', title: 'New Slide' }]);
                                            }}
                                        >
                                            Add Slide
                                        </Button>
                                    </Box>

                                    {(((currentEditSection.props || {}).items || []) as any[]).map((item, index) => (
                                        <Card key={item.id} variant="outlined" sx={{ p: 2, mb: 2, position: 'relative' }}>
                                            <IconButton
                                                size="small"
                                                color="error"
                                                sx={{ position: 'absolute', top: 8, right: 8 }}
                                                onClick={() => {
                                                    const items = ((currentEditSection.props || {}).items || []) as any[];
                                                    handleEditPropsChange('items', items.filter((_, i) => i !== index));
                                                }}
                                            >
                                                <MdDelete />
                                            </IconButton>

                                            <Typography variant="subtitle2" sx={{ mb: 2 }}>Slide {index + 1}</Typography>

                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                                <Box sx={{ display: 'flex', gap: 1, alignItems: 'stretch' }}>
                                                    <TextField
                                                        size="small" label="Image URL (src)" fullWidth value={item.src || ''}
                                                        onChange={(e) => {
                                                            const items = [...(((currentEditSection.props || {}).items || []) as any[])];
                                                            items[index] = { ...items[index], src: e.target.value };
                                                            handleEditPropsChange('items', items);
                                                        }}
                                                    />
                                                    <Button
                                                        variant="text"
                                                        component="label"
                                                        startIcon={uploadingSlide === index ? <CircularProgress size={16} /> : <MdCloudUpload />}
                                                        disabled={uploadingSlide === index}
                                                        sx={{ whiteSpace: 'nowrap', px: 2 }}
                                                    >
                                                        Upload
                                                        <input
                                                            type="file"
                                                            hidden
                                                            accept="image/*"
                                                            onChange={async (e) => {
                                                                const file = e.target.files?.[0];
                                                                if (!file) return;

                                                                try {
                                                                    setUploadingSlide(index);
                                                                    const res = await uploadImage(file, 'homepage-layouts');
                                                                    const items = [...(((currentEditSection.props || {}).items || []) as any[])];
                                                                    items[index] = { ...items[index], src: res.url };
                                                                    handleEditPropsChange('items', items);
                                                                    setNotification({ open: true, message: 'Image uploaded successfully!', severity: 'success' });
                                                                } catch (error: any) {
                                                                    setNotification({ open: true, message: error.message || 'Image upload failed', severity: 'error' });
                                                                } finally {
                                                                    setUploadingSlide(null);
                                                                }
                                                            }}
                                                        />
                                                    </Button>
                                                </Box>
                                                <TextField
                                                    size="small" label="Main Title" fullWidth value={item.title || ''}
                                                    onChange={(e) => {
                                                        const items = [...(((currentEditSection.props || {}).items || []) as any[])];
                                                        items[index] = { ...items[index], title: e.target.value };
                                                        handleEditPropsChange('items', items);
                                                    }}
                                                />
                                                <TextField
                                                    size="small" label="Subtitle" fullWidth value={item.subTitle || ''}
                                                    onChange={(e) => {
                                                        const items = [...(((currentEditSection.props || {}).items || []) as any[])];
                                                        items[index] = { ...items[index], subTitle: e.target.value };
                                                        handleEditPropsChange('items', items);
                                                    }}
                                                />
                                                <TextField
                                                    size="small" label="Description Text" fullWidth multiline rows={2} value={item.text || ''}
                                                    onChange={(e) => {
                                                        const items = [...(((currentEditSection.props || {}).items || []) as any[])];
                                                        items[index] = { ...items[index], text: e.target.value };
                                                        handleEditPropsChange('items', items);
                                                    }}
                                                />
                                                <Box sx={{ display: 'flex', gap: 2 }}>
                                                    <TextField
                                                        size="small" label="Button Text" fullWidth value={item.ctaText || ''}
                                                        onChange={(e) => {
                                                            const items = [...(((currentEditSection.props || {}).items || []) as any[])];
                                                            items[index] = { ...items[index], ctaText: e.target.value };
                                                            handleEditPropsChange('items', items);
                                                        }}
                                                    />
                                                    <TextField
                                                        size="small" label="Button Link" fullWidth value={item.ctaLink || ''}
                                                        onChange={(e) => {
                                                            const items = [...(((currentEditSection.props || {}).items || []) as any[])];
                                                            items[index] = { ...items[index], ctaLink: e.target.value };
                                                            handleEditPropsChange('items', items);
                                                        }}
                                                    />
                                                </Box>
                                            </Box>
                                        </Card>
                                    ))}
                                    {(!((currentEditSection.props || {}).items?.length) || (currentEditSection.props || {}).items.length === 0) && (
                                        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                                            No custom slides found. The storefront will use default hardcoded slides until you add custom ones here.
                                        </Typography>
                                    )}
                                </Box>
                            )}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={saveEditProps}>Apply Changes</Button>
                </DialogActions>
            </Dialog>

            {/* Notifications */}
            <Snackbar
                open={notification.open}
                autoHideDuration={6000}
                onClose={() => setNotification({ ...notification, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={notification.severity} onClose={() => setNotification({ ...notification, open: false })}>
                    {notification.message}
                </Alert>
            </Snackbar>

        </Box >
    );
}
