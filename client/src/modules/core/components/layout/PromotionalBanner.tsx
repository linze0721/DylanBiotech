import { LocalOffer, Autorenew, Verified, LocalShipping, Circle } from '@mui/icons-material';

const items = [
    { icon: <LocalOffer sx={{ fontSize: 16 }} className="text-yellow-500" />, text: "Use Code ROGUE20 for 20% Off" },
    { icon: <Autorenew sx={{ fontSize: 16 }} className="text-yellow-500" />, text: "30-Day Easy Returns & Exchange" },
    { icon: <Verified sx={{ fontSize: 16 }} className="text-yellow-500" />, text: "100% Authentic Products Guaranteed" },
    { icon: <LocalShipping sx={{ fontSize: 16 }} className="text-yellow-500" />, text: "Free Shipping on Orders Above $50" },
];

export const PromotionalBanner = () => {
    // Duplicate the array multiple times to create a seamless infinite scrolling effect
    const scrollItems = [...items, ...items, ...items, ...items, ...items];

    return (
        <div className="fixed top-0 left-0 right-0 z-[101] flex items-center h-8 bg-[#0b1120] border-b border-gray-800 overflow-hidden">
            <div className="animate-marquee flex items-center pr-8">
                {scrollItems.map((item, idx) => (
                    <div key={idx} className="flex items-center whitespace-nowrap">
                        <div className="flex items-center gap-2 pl-8 pr-4">
                            {item.icon}
                            <span className="text-gray-200 text-[13px] font-medium tracking-wide">
                                {item.text}
                            </span>
                        </div>
                        {/* Separator dot */}
                        <div className="px-4">
                            <Circle sx={{ fontSize: 4, color: '#475569' }} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
