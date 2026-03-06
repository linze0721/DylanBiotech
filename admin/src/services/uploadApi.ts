

export interface UploadImageResponse {
    url: string;
    public_id: string;
}

/**
 * Uploads an image to the backend which streams it to Cloudinary.
 * @param file The File object from an <input type="file" />
 * @param folder Optional Cloudinary folder to organize uploads (e.g. 'homepage-layouts')
 * @returns The secure URL and public ID of the uploaded image
 */
export async function uploadImage(file: File, folder?: string): Promise<UploadImageResponse> {
    const formData = new FormData();
    formData.append('image', file);
    if (folder) {
        formData.append('folder', folder);
    }

    try {
        // We do not use apiFetch here directly because apiFetch defaults to 'application/json'
        // and fetch with FormData requires the browser to automatically set the boundary headers.
        const token = localStorage.getItem("token") || sessionStorage.getItem("token");

        const baseUrl = `${import.meta.env.VITE_API_URL || ""}/api/v1`;

        const response = await fetch(`${baseUrl}/upload/image`, {
            method: 'POST',
            body: formData,
            headers: {
                // Do NOT set Content-Type visually here. Let browser handle the multipart boundary
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            },
            credentials: 'omit' // Admin might not be sharing same-site cookies based on VITE configuration
        });

        if (!response.ok) {
            throw new Error(`Upload failed: ${response.statusText}`);
        }

        const json = await response.json();

        if (json.status !== 'success' || !json.data?.url) {
            throw new Error('Upload succeeded but server returned invalid format');
        }

        return json.data;
    } catch (error) {
        console.error('Image upload error:', error);
        throw error;
    }
}
