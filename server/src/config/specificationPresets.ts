// Preset options for product specifications
// Used to populate dropdowns in admin panel for fast product listing

export const specificationPresets = {
    // Clothing category presets
    clothing: {
        material: [
            '100% Cotton',
            'Cotton Blend',
            'Polyester',
            'Silk',
            'Wool',
            'Linen',
            'Denim',
            'Nylon',
            'Spandex',
            'Rayon',
            'Other'
        ],
        pattern: [
            'Solid',
            'Striped',
            'Printed',
            'Checkered',
            'Floral',
            'Geometric',
            'Abstract',
            'Polka Dot',
            'Animal Print',
            'Other'
        ],
        fitType: [
            'Regular Fit',
            'Slim Fit',
            'Loose Fit',
            'Oversized',
            'Tailored Fit',
            'Athletic Fit',
            'Relaxed Fit',
            'Other'
        ],
        sleeveType: [
            'Half Sleeve',
            'Full Sleeve',
            'Sleeveless',
            '3/4 Sleeve',
            'Short Sleeve',
            'Long Sleeve',
            'Cap Sleeve',
            'Other'
        ],
        collarStyle: [
            'Button Down',
            'Round Neck',
            'V-Neck',
            'Polo',
            'Mandarin',
            'Spread Collar',
            'Turtle Neck',
            'Crew Neck',
            'Hooded',
            'Other'
        ],
        length: [
            'Standard Length',
            'Short',
            'Long',
            'Cropped',
            'Ankle Length',
            'Knee Length',
            'Maxi',
            'Mini',
            'Other'
        ]
    },

    // Common options across categories
    common: {
        countries: [
            'India',
            'China',
            'USA',
            'Bangladesh',
            'Vietnam',
            'Thailand',
            'Indonesia',
            'Turkey',
            'Italy',
            'Spain',
            'Other'
        ],
        weightUnits: ['g', 'kg', 'lb', 'oz'],
        dimensionUnits: ['cm', 'mm', 'inches', 'meters']
    }
};

// Helper function to get presets by category
export const getPresetsByCategory = (category: string) => {
    switch (category.toLowerCase()) {
        case 'clothing':
        case 'apparel':
        case 'fashion':
            return specificationPresets.clothing;
        default:
            return null;
    }
};

export default specificationPresets;
