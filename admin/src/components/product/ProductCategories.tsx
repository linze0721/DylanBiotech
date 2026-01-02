import {
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    OutlinedInput,
    FormHelperText,
    type SelectChangeEvent,
} from '@mui/material';
import { type Category } from '../../services/categoryApi';
import { type TagCategory } from '../../services/tagCategoryApi';

interface ProductCategoriesProps {
    formData: {
        mainCategory: string;
        subCategory: string;
        childCategory: string;
        tagCategories: string[];
    };
    mainCategories: Category[];
    subCategories: Category[];
    childCategories: Category[];
    tagCategories: TagCategory[];
    handleChange: (e: React.ChangeEvent<any> | SelectChangeEvent<any>) => void;
    handleTagToggle: (tagId: string) => void;
    errors: {
        mainCategory?: string;
        subCategory?: string;
        childCategory?: string;
        tagCategories?: string;
    };
    quickMode?: boolean;
}

export const ProductCategories: React.FC<ProductCategoriesProps> = ({
    formData,
    mainCategories,
    subCategories,
    childCategories,
    tagCategories,
    handleChange,
    handleTagToggle,
    errors,
    quickMode = false,
}) => {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: quickMode ? '1fr' : '1fr 1fr 1fr' }, gap: 3 }}>
                <FormControl fullWidth error={!!errors.mainCategory} required>
                    <InputLabel>Main Category</InputLabel>
                    <Select
                        name="mainCategory"
                        value={formData.mainCategory}
                        label="Main Category"
                        onChange={handleChange}
                    >
                        {mainCategories.map((cat) => (
                            <MenuItem key={cat._id} value={cat._id}>
                                {cat.name}
                            </MenuItem>
                        ))}
                    </Select>
                    {errors.mainCategory && <FormHelperText>{errors.mainCategory}</FormHelperText>}
                </FormControl>

                {!quickMode && (
                    <>
                        <FormControl fullWidth error={!!errors.subCategory} disabled={!formData.mainCategory}>
                            <InputLabel>Sub Category</InputLabel>
                            <Select
                                name="subCategory"
                                value={formData.subCategory}
                                label="Sub Category"
                                onChange={handleChange}
                            >
                                <MenuItem value="">
                                    <em>None</em>
                                </MenuItem>
                                {subCategories.map((cat) => (
                                    <MenuItem key={cat._id} value={cat._id}>
                                        {cat.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth error={!!errors.childCategory} disabled={!formData.subCategory}>
                            <InputLabel>Child Category</InputLabel>
                            <Select
                                name="childCategory"
                                value={formData.childCategory}
                                label="Child Category"
                                onChange={handleChange}
                            >
                                <MenuItem value="">
                                    <em>None</em>
                                </MenuItem>
                                {childCategories.map((cat) => (
                                    <MenuItem key={cat._id} value={cat._id}>
                                        {cat.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </>
                )}
            </Box>

            {!quickMode && (
                <FormControl fullWidth error={!!errors.tagCategories}>
                    <InputLabel>Tag Categories</InputLabel>
                    <Select
                        multiple
                        value={formData.tagCategories}
                        onChange={() => { }}
                        input={<OutlinedInput label="Tag Categories" />}
                        renderValue={(selected) => (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {selected.map((value) => {
                                    const tag = tagCategories.find((t) => t._id === value);
                                    return (
                                        <Chip
                                            key={value}
                                            label={tag ? tag.name : value}
                                            onDelete={() => handleTagToggle(value)}
                                            onMouseDown={(event) => event.stopPropagation()}
                                        />
                                    );
                                })}
                            </Box>
                        )}
                        MenuProps={{
                            PaperProps: {
                                style: { maxHeight: 224, width: 250 },
                            },
                        }}
                    >
                        {tagCategories.map((tag) => (
                            <MenuItem
                                key={tag._id}
                                value={tag._id}
                                onClick={() => handleTagToggle(tag._id)}
                                sx={{
                                    fontWeight: formData.tagCategories.includes(tag._id) ? 'bold' : 'normal',
                                    backgroundColor: formData.tagCategories.includes(tag._id) ? 'action.selected' : 'inherit',
                                }}
                            >
                                {tag.name}
                            </MenuItem>
                        ))}
                    </Select>
                    {errors.tagCategories && <FormHelperText>{errors.tagCategories}</FormHelperText>}
                </FormControl>
            )}
        </Box>
    );
};
