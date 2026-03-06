import { apiFetch } from '../utils/apiFetch';

export interface LayoutSection {
    id: string;
    type: string;
    props: Record<string, any>;
    active: boolean;
}

export interface Layout {
    _id?: string;
    name: string;
    sections: LayoutSection[];
    createdAt?: string;
    updatedAt?: string;
}

export interface LayoutResponse {
    success: boolean;
    data: Layout;
    message?: string;
}

/**
 * Fetch the current homepage layout configuration
 */
export async function getHomepageLayout(): Promise<Layout> {
    const response = await apiFetch<any>('/layout/homepage');

    if (!response.success) {
        throw new Error(response.message || 'Failed to fetch homepage layout');
    }

    // Handle ApiResponse wrapped data
    const layout = response.data?.data || response.data;

    if (!layout || !layout.sections) {
        throw new Error('Invalid layout data received');
    }

    return layout;
}

/**
 * Update the homepage layout configuration
 */
export async function updateHomepageLayout(sections: LayoutSection[]): Promise<Layout> {
    const response = await apiFetch<any>('/admin/layout/homepage', {
        method: 'PUT',
        body: JSON.stringify({ sections }),
    });

    if (!response.success) {
        throw new Error(response.message || 'Failed to update homepage layout');
    }

    const layout = response.data?.data || response.data;
    return layout;
}
