import { createTheme } from "@mui/material/styles";

const theme = createTheme({
    palette: {
        mode: "light",
        primary: {
            main: "#6366f1", // Indigo-500
            light: "#818cf8", // Indigo-400
            dark: "#4f46e5", // Indigo-600
            contrastText: "#ffffff",
        },
        secondary: {
            main: "#ec4899", // Pink-500
            light: "#f472b6", // Pink-400
            dark: "#db2777", // Pink-600
            contrastText: "#ffffff",
        },
        background: {
            default: "#f8fafc", // Slate-50
            paper: "#ffffff",
        },
        text: {
            primary: "#1e293b", // Slate-800
            secondary: "#64748b", // Slate-500
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        button: {
            textTransform: "none", // Modern look, no all-caps
            fontWeight: 600,
        },
        h1: { fontWeight: 700 },
        h2: { fontWeight: 700 },
        h3: { fontWeight: 600 },
        h4: { fontWeight: 600 },
        h5: { fontWeight: 600 },
        h6: { fontWeight: 600 },
    },
    shape: {
        borderRadius: 8,
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: "8px",
                    padding: "8px 16px",
                    boxShadow: "none",
                    "&:hover": {
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
                    },
                },
                containedPrimary: {
                    background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                    "&:hover": {
                        background: "linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)",
                    },
                },
                containedSecondary: {
                    background: "linear-gradient(135deg, #ec4899 0%, #db2777 100%)",
                    "&:hover": {
                        background: "linear-gradient(135deg, #db2777 0%, #be185d 100%)",
                    },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: "none",
                },
            },
        },
    },
});

export default theme;
