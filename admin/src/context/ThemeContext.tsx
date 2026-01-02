import React, { createContext, useContext, useState, useEffect } from 'react';
import type { PaletteMode } from '@mui/material';

interface ThemeContextType {
    mode: PaletteMode;
    toggleColorMode: () => void;
    highContrast: boolean;
    toggleHighContrast: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
    mode: 'light',
    toggleColorMode: () => { },
    highContrast: false,
    toggleHighContrast: () => { },
});

export const useThemeContext = () => useContext(ThemeContext);

export const ThemeContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Initialize from localStorage or system preference, default to 'light'
    const [mode, setMode] = useState<PaletteMode>(() => {
        const savedMode = localStorage.getItem('themeMode');
        if (savedMode === 'light' || savedMode === 'dark') {
            return savedMode;
        }
        return 'light';
    });

    const [highContrast, setHighContrast] = useState<boolean>(() => {
        const savedContrast = localStorage.getItem('highContrast');
        return savedContrast === 'true';
    });

    useEffect(() => {
        localStorage.setItem('themeMode', mode);
        // Update body class for Tailwind dark mode if using 'class' strategy (optional but good practice)
        if (mode === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [mode]);

    useEffect(() => {
        localStorage.setItem('highContrast', String(highContrast));
        if (highContrast) {
            document.documentElement.classList.add('high-contrast');
        } else {
            document.documentElement.classList.remove('high-contrast');
        }
    }, [highContrast]);

    const toggleColorMode = () => {
        setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
    };

    const toggleHighContrast = () => {
        setHighContrast((prev) => !prev);
    };

    return (
        <ThemeContext.Provider value={{ mode, toggleColorMode, highContrast, toggleHighContrast }}>
            {children}
        </ThemeContext.Provider>
    );
};
