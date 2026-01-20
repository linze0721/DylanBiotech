import React from 'react';
import { Dialog, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

interface SizeGuideModalProps {
    open: boolean;
    onClose: () => void;
    image?: string;
}

const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ open, onClose, image }) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <div className="relative bg-white rounded-lg overflow-hidden">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="text-xl font-bold text-gray-900">Size Guide</h3>
                    <IconButton onClick={onClose} aria-label="close">
                        <CloseIcon />
                    </IconButton>
                </div>
                <div className="p-6">
                    {image ? (
                        <div className="w-full flex justify-center">
                            <img src={image} alt="Size Guide" className="max-w-full h-auto object-contain max-h-[70vh]" />
                        </div>
                    ) : (
                        <div className="text-center py-10 text-gray-500">
                            <p>No specific size guide available for this product.</p>
                            <p className="mt-2 text-sm">Please refer to the description or contact support for assistance.</p>
                        </div>
                    )}
                    <div className="mt-6 text-sm text-gray-500 bg-gray-50 p-4 rounded-md">
                        <h4 className="font-semibold text-gray-700 mb-2">Measuring Tips</h4>
                        <ul className="list-disc pl-5 space-y-1">
                            <li><strong>Chest:</strong> Measure around the fullest part of your chest.</li>
                            <li><strong>Waist:</strong> Measure around your natural waistline.</li>
                            <li><strong>Hips:</strong> Measure continuously around the fullest part of your hips.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </Dialog>
    );
};

export default SizeGuideModal;
