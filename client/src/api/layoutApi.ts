import axiosClient from './axiosClient';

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
    const response = await axiosClient.get('/layout/homepage');
    const layout = response.data;

    if (!layout || !layout.sections) {
        throw new Error('Invalid layout data received');
    }

    return layout;
}
