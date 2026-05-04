import { ReactNode } from 'react';
import { Footer } from './Footer';

interface LayoutProps {
  children: ReactNode;
  surfaceHeight?: number;
  showFooter?: boolean;
  showSurface?: boolean;
  surfaceContent?: ReactNode;
  variant?: 'default' | 'minimal' | 'full';
  containerMaxWidth?: string;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  surfaceHeight = 300,
  showFooter = true,
  showSurface = true,
  surfaceContent,
  variant = 'default',
  containerMaxWidth = '100%',
}) => {
  // Variant overrides
  if (variant === 'minimal') {
    showSurface = false;
    showFooter = false;
  } else if (variant === 'full') {
    showSurface = true;
    showFooter = false;
  }

  return (
    <div className="min-h-screen bg-white overflow-x-hidden flex flex-col">
      {/* Fixed "surface" layer (optional) */}
      {showSurface && (
        <div
          className="fixed top-0 left-0 right-0 z-10 pointer-events-none flex items-center justify-center text-2xl font-bold border-b border-black/5"
          style={{
            height: surfaceHeight,
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
        >
          {surfaceContent || <img src="/logo.png" alt="roguethread" style={{ height: '50px', width: 'auto' }} />}
        </div>
      )}

      {/* Scrollable content */}
      <main
        className="relative z-[1] flex-1 w-full mx-auto"
        style={{
          paddingTop: showSurface ? `${surfaceHeight}px` : 0,
          minHeight: showSurface ? `calc(100vh + ${surfaceHeight}px)` : '100vh',
          maxWidth: containerMaxWidth,
        }}
      >
        {children}
      </main>

      {/* Footer (optional) */}
      {showFooter && <Footer />}
    </div>
  );
};