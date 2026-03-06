import { apiFetch } from '@/utils/apiFetch';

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
}

/**
 * Fetch the public homepage layout configuration
 */
export async function getHomepageLayout(): Promise<Layout> {
    const response = await apiFetch('/layout/homepage');

    if (!response.ok) {
        throw new Error(`Failed to fetch homepage layout: ${response.statusText}`);
    }

    const json = await response.json();
    // Handle ApiResponse wrapped data
    const layout = json?.data?.data || json?.data || json;

    if (!layout || !layout.sections) {
        throw new Error('Invalid layout data received');
    }

    return layout;
}
