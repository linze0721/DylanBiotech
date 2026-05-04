import { ReactNode } from "react";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
}

export const EmptyState = ({ icon, title, description }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center p-6">
    {icon}
    <h6 className="text-lg font-semibold text-gray-500 mt-2 mb-1">{title}</h6>
    <p className="text-sm text-gray-400">{description}</p>
  </div>
);