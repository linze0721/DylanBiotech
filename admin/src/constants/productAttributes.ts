// Common product attributes and their options
export interface AttributeOption {
    value: string;
    label: string;
}

export interface AttributeDefinition {
    name: string;
    label: string;
    options: AttributeOption[];
}

export const COMMON_ATTRIBUTES: AttributeDefinition[] = [
    {
        name: 'size',
        label: 'Size',
        options: [
            { value: 'xs', label: 'XS' },
            { value: 's', label: 'S' },
            { value: 'm', label: 'M' },
            { value: 'l', label: 'L' },
            { value: 'xl', label: 'XL' },
            { value: 'xxl', label: 'XXL' },
        ],
    },
    {
        name: 'color',
        label: 'Color',
        options: [
            { value: 'red', label: 'Red' },
            { value: 'blue', label: 'Blue' },
            { value: 'green', label: 'Green' },
            { value: 'yellow', label: 'Yellow' },
            { value: 'black', label: 'Black' },
            { value: 'white', label: 'White' },
            { value: 'gray', label: 'Gray' },
            { value: 'pink', label: 'Pink' },
            { value: 'purple', label: 'Purple' },
            { value: 'orange', label: 'Orange' },
            { value: 'brown', label: 'Brown' },
        ],
    },
    {
        name: 'material',
        label: 'Material',
        options: [
            { value: 'cotton', label: 'Cotton' },
            { value: 'polyester', label: 'Polyester' },
            { value: 'leather', label: 'Leather' },
            { value: 'silk', label: 'Silk' },
            { value: 'wool', label: 'Wool' },
            { value: 'denim', label: 'Denim' },
            { value: 'nylon', label: 'Nylon' },
            { value: 'linen', label: 'Linen' },
        ],
    },
    {
        name: 'pattern',
        label: 'Pattern',
        options: [
            { value: 'solid', label: 'Solid' },
            { value: 'striped', label: 'Striped' },
            { value: 'printed', label: 'Printed' },
            { value: 'checkered', label: 'Checkered' },
            { value: 'floral', label: 'Floral' },
            { value: 'dots', label: 'Dots' },
        ],
    },
    {
        name: 'fit',
        label: 'Fit',
        options: [
            { value: 'slim', label: 'Slim' },
            { value: 'regular', label: 'Regular' },
            { value: 'loose', label: 'Loose' },
            { value: 'oversized', label: 'Oversized' },
        ],
    },
];
