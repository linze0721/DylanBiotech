// src/components/auth/AuthMethodDivider.tsx

interface AuthMethodDividerProps {
  text?: string;
}

export const AuthMethodDivider: React.FC<AuthMethodDividerProps> = ({
  text = "Or continue with",
}) => (
  <div className="my-6 flex items-center gap-3">
    <div className="h-px flex-1 bg-gray-200" />
    <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{text}</span>
    <div className="h-px flex-1 bg-gray-200" />
  </div>
);