/**
 * Legacy theme configuration — DEPRECATED
 * 
 * This file previously contained MUI's createTheme configuration.
 * The application has been migrated to Tailwind CSS for all styling.
 * 
 * Design tokens are now defined in:
 * - tailwind.config.ts (theme extension)
 * - index.css (CSS custom properties)
 * 
 * Color reference for the Tailwind migration:
 *   Primary:   #6366f1 (Indigo-500), light: #818cf8, dark: #4f46e5
 *   Secondary: #ec4899 (Pink-500), light: #f472b6, dark: #db2777
 *   Background: #f8fafc (Slate-50), paper: #ffffff
 *   Text:       #1e293b (Slate-800), secondary: #64748b (Slate-500)
 *   Font:       Inter, Roboto, Helvetica, Arial, sans-serif
 *   Border Radius: 8px
 */

export const themeTokens = {
  colors: {
    primary: { main: '#6366f1', light: '#818cf8', dark: '#4f46e5' },
    secondary: { main: '#ec4899', light: '#f472b6', dark: '#db2777' },
    background: { default: '#f8fafc', paper: '#ffffff' },
    text: { primary: '#1e293b', secondary: '#64748b' },
  },
  fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  borderRadius: 8,
} as const;

export default themeTokens;
