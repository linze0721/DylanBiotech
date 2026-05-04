// src/components/auth/GoogleButton.tsx
import type React from "react";

interface GoogleButtonProps {
  onClick: () => void;
  isPending: boolean;
  label: string;
}

export const GoogleButton: React.FC<GoogleButtonProps> = ({
  onClick,
  isPending,
  label,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isPending}
      className="w-full flex items-center justify-center gap-2 py-3 mb-2 rounded-lg border-2 border-[#DB4437] text-[#DB4437] font-bold text-sm transition-all hover:bg-[#DB4437]/5 hover:border-[#C0392B] disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {/* Google Icon SVG */}
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" />
      </svg>
      {isPending ? "Redirecting to Google..." : label}
      {isPending && (
        <svg className="w-4 h-4 animate-spin ml-1" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
    </button>
  );
};
