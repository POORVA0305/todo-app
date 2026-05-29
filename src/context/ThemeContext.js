import React, { createContext, useContext, useState } from 'react';
import { useColorScheme } from 'react-native';

const LIGHT = {
  background: '#F5F5F5',
  surface:    '#FFFFFF',
  primary:    '#FBBC04',
  text:       '#202124',
  subtext:    '#5F6368',
  border:     '#E0E0E0',
  searchBg:   '#E8EAED',
};

const DARK = {
  background: '#121212',
  surface:    '#1E1E1E',
  primary:    '#FBBC04',
  text:       '#E8EAED',
  subtext:    '#9AA0A6',
  border:     '#2C2C2C',
  searchBg:   '#2C2C2C',
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const scheme = useColorScheme();
  const [isDark, setIsDark] = useState(scheme === 'dark');
  return (
    <ThemeContext.Provider value={{
      isDark,
      colors: isDark ? DARK : LIGHT,
      toggle: () => setIsDark(d => !d),
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
