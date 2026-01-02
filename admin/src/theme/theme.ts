import { createTheme } from '@mui/material/styles';

export const getTheme = (mode: 'light' | 'dark') => createTheme({
    palette: {
        mode,
        primary: {
            main: '#6260FF',
            light: '#807EFF',
            dark: '#4A48D3',
            contrastText: '#ffffff',
        },
        secondary: {
            main: '#E4E4FF',
            light: '#F2F2FF',
            dark: '#C8C8FF',
            contrastText: '#6260FF',
        },
        background: {
            default: mode === 'light' ? '#f8fafc' : '#000000',
            paper: mode === 'light' ? '#ffffff' : '#111111',
        },
        text: {
            primary: mode === 'light' ? '#0f172a' : '#ffffff',
            secondary: mode === 'light' ? '#64748b' : '#a1a1aa',
        },
    },
    typography: {
        fontFamily: '"Topaz", sans-serif',
        h1: { fontWeight: 700 },
        h2: { fontWeight: 700 },
        h3: { fontWeight: 600 },
        h4: { fontWeight: 600 },
        h5: { fontWeight: 600 },
        h6: { fontWeight: 600 },
        button: { textTransform: 'none', fontWeight: 500 },
    },
    shape: {
        borderRadius: 12,
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: '10px',
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: 'none',
                    },
                },
                containedPrimary: {
                    background: 'linear-gradient(45deg, #6260FF 30%, #807EFF 90%)',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                },
                elevation1: {
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 500,
                },

            },
        },
    },
});
