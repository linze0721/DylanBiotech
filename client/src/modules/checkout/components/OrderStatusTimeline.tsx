import React from 'react';
import { OrderStatus, StatusHistoryItem } from '@/types/order';
import { FiCheck, FiClock, FiPackage, FiTruck, FiCheckCircle, FiXCircle } from 'react-icons/fi';

interface OrderStatusTimelineProps {
    currentStatus: OrderStatus;
    statusHistory: StatusHistoryItem[];
    isCancelled?: boolean;
}

const STATUS_STEPS = [
    { status: OrderStatus.PENDING, label: 'Order Placed', icon: FiClock },
    { status: OrderStatus.CONFIRMED, label: 'Confirmed', icon: FiCheck },
    { status: OrderStatus.PROCESSING, label: 'Processing', icon: FiPackage },
    { status: OrderStatus.SHIPPED, label: 'Shipped', icon: FiTruck },
    { status: OrderStatus.DELIVERED, label: 'Delivered', icon: FiCheckCircle },
];

const STATUS_ORDER: Record<string, number> = {
    [OrderStatus.PENDING]: 0,
    [OrderStatus.CONFIRMED]: 1,
    [OrderStatus.PROCESSING]: 2,
    [OrderStatus.SHIPPED]: 3,
    [OrderStatus.DELIVERED]: 4,
};

const OrderStatusTimeline: React.FC<OrderStatusTimelineProps> = ({
    currentStatus,
    statusHistory,
    isCancelled = false,
}) => {
    const currentIndex = STATUS_ORDER[currentStatus] ?? -1;

    const getTimestamp = (status: string): string | null => {
        const entry = statusHistory?.find((h) => h.status === status);
        if (!entry?.timestamp) return null;
        return new Date(entry.timestamp).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (isCancelled) {
        return (
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                        <FiXCircle className="text-xl text-red-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-red-700">Order Cancelled</h3>
                        <p className="text-sm text-gray-500">
                            {getTimestamp(OrderStatus.CANCELLED) || 'Date not available'}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Status</h2>

            {/* Desktop Timeline */}
            <div className="hidden sm:block">
                <div className="flex items-start justify-between relative">
                    {/* Connector line */}
                    <div className="absolute top-5 left-[10%] right-[10%] h-0.5 bg-gray-200 z-0" />
                    <div
                        className="absolute top-5 left-[10%] h-0.5 bg-indigo-600 z-0 transition-all duration-500"
                        style={{
                            width: currentIndex >= 0
                                ? `${Math.min(currentIndex / (STATUS_STEPS.length - 1), 1) * 80}%`
                                : '0%'
                        }}
                    />

                    {STATUS_STEPS.map((step, index) => {
                        const isCompleted = index <= currentIndex;
                        const isCurrent = index === currentIndex;
                        const timestamp = getTimestamp(step.status);
                        const IconComponent = step.icon;

                        return (
                            <div key={step.status} className="flex flex-col items-center relative z-10 flex-1">
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                                        isCurrent
                                            ? 'bg-indigo-600 text-white ring-4 ring-indigo-100 scale-110'
                                            : isCompleted
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-gray-100 text-gray-400'
                                    }`}
                                >
                                    <IconComponent className="text-lg" />
                                </div>
                                <p className={`text-xs mt-2 font-semibold text-center ${
                                    isCompleted ? 'text-indigo-700' : 'text-gray-400'
                                }`}>
                                    {step.label}
                                </p>
                                {timestamp && (
                                    <p className="text-[10px] text-gray-400 mt-0.5 text-center">
                                        {timestamp}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Mobile Timeline (vertical) */}
            <div className="sm:hidden space-y-0">
                {STATUS_STEPS.map((step, index) => {
                    const isCompleted = index <= currentIndex;
                    const isCurrent = index === currentIndex;
                    const timestamp = getTimestamp(step.status);
                    const IconComponent = step.icon;
                    const isLast = index === STATUS_STEPS.length - 1;

                    return (
                        <div key={step.status} className="flex gap-3">
                            {/* Icon + Connector */}
                            <div className="flex flex-col items-center">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                                        isCurrent
                                            ? 'bg-indigo-600 text-white ring-2 ring-indigo-100'
                                            : isCompleted
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-gray-100 text-gray-400'
                                    }`}
                                >
                                    <IconComponent className="text-sm" />
                                </div>
                                {!isLast && (
                                    <div className={`w-0.5 h-8 ${
                                        isCompleted && index < currentIndex ? 'bg-indigo-600' : 'bg-gray-200'
                                    }`} />
                                )}
                            </div>

                            {/* Label */}
                            <div className="pb-4">
                                <p className={`text-sm font-semibold ${
                                    isCompleted ? 'text-gray-900' : 'text-gray-400'
                                }`}>
                                    {step.label}
                                </p>
                                {timestamp && (
                                    <p className="text-xs text-gray-400">{timestamp}</p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default OrderStatusTimeline;
