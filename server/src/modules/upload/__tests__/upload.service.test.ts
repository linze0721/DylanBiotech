import { describe, it, expect, vi, beforeEach } from 'vitest';
import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';
import { uploadToCloudinary } from '../services/upload.service';

// Mock Cloudinary
vi.mock('cloudinary', () => {
    return {
        v2: {
            uploader: {
                upload_stream: vi.fn()
            }
        }
    };
});

// Mock Streamifier
vi.mock('streamifier', () => {
    return {
        default: {
            createReadStream: vi.fn()
        }
    };
});

// Mock Cloudinary Config (to prevent side effects)
vi.mock('../../core/config/cloudinary.config', () => ({}));

describe('Upload Service', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should upload file to cloudinary successfully', async () => {
        const mockPublicId = 'test-id';
        const mockUrl = 'http://res.cloudinary.com/test.jpg';

        const mockUploadStream = {
            write: vi.fn(),
            end: vi.fn(),
            on: vi.fn(),
            emit: vi.fn()
        };

        // Setup Cloudinary mock to call the callback immediately (or handle stream events if needed, but the service uses callback)
        (cloudinary.uploader.upload_stream as any).mockImplementation((options: any, callback: any) => {
            // Simulate success callback
            callback(undefined, { secure_url: mockUrl, public_id: mockPublicId });
            return mockUploadStream;
        });

        // Setup Streamifier mock to return a pipe-able stream
        const mockReadStream = {
            pipe: vi.fn()
        };
        (streamifier.createReadStream as any).mockReturnValue(mockReadStream);

        const result = await uploadToCloudinary(Buffer.from('test'), 'test-folder');

        expect(result).toEqual({ secure_url: mockUrl, public_id: mockPublicId });
        expect(cloudinary.uploader.upload_stream).toHaveBeenCalledWith(
            expect.objectContaining({ folder: 'test-folder' }),
            expect.any(Function)
        );
        expect(streamifier.createReadStream).toHaveBeenCalled();
        expect(mockReadStream.pipe).toHaveBeenCalledWith(mockUploadStream);
    });

    it('should handle upload error', async () => {
        const mockUploadStream = {
            write: vi.fn(),
            end: vi.fn(),
            on: vi.fn(),
            emit: vi.fn()
        };

        (cloudinary.uploader.upload_stream as any).mockImplementation((options: any, callback: any) => {
            // Simulate error callback
            callback(new Error('Upload Failed'), undefined);
            return mockUploadStream;
        });

        const mockReadStream = {
            pipe: vi.fn()
        };
        (streamifier.createReadStream as any).mockReturnValue(mockReadStream);

        await expect(uploadToCloudinary(Buffer.from('test'), 'test-folder'))
            .rejects.toThrow('Upload Failed');
    });
});
