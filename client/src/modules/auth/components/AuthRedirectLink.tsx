// src/components/auth/AuthRedirectLink.tsx

interface AuthRedirectLinkProps {
  text: string;
  href: string;
  linkText: string;
}

export const AuthRedirectLink: React.FC<AuthRedirectLinkProps> = ({
  text,
  href,
  linkText,
}) => (
  <div className="mt-6 text-center">
    <p className="text-sm text-gray-500">
      {text}{" "}
      <a
        href={href}
        className="font-bold text-indigo-600 hover:underline transition-colors"
      >
        {linkText}
      </a>
    </p>
  </div>
);