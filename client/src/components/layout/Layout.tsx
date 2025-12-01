import { Box } from '@mui/material';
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
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: 'background.default',
        overflowX: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Fixed \"surface\" layer (optional) */}
      {showSurface && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: surfaceHeight,
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.9), rgba(255,255,255,0.3))',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 10,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'text.primary',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            '&::after': {
              content: '\"\"',
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(to right, transparent, #6366f1, transparent)',
            },
          }}
        >
          {surfaceContent || 'RogueThread'}
        </Box>
      )}

      {/* Scrollable content */}
      <Box
        component="main"
        sx={{
          pt: showSurface ? `${surfaceHeight}px` : 0,
          minHeight: showSurface ? `calc(100vh + ${surfaceHeight}px)` : '100vh',
          position: 'relative',
          zIndex: 1,
          flex: 1,
          maxWidth: containerMaxWidth,
          width: '100%',
          mx: 'auto',
          '&::before': showSurface ? {
            content: '\"\"',
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: surfaceHeight,
            pointerEvents: 'none',
            zIndex: 9,
          } : {},
        }}
      >
        {children}
      </Box>

      {/* Footer (optional) */}
      {showFooter && <Footer />}
    </Box>
  );
};