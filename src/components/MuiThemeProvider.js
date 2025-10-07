// src/components/MuiThemeProvider.js
'use client';

import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

// Define a professional, financial-themed color palette
const theme = createTheme({
  typography: {
    fontFamily: inter.style.fontFamily,
    h1: { fontSize: '2.5rem' },
    h2: { fontSize: '2rem' },
    h3: { fontSize: '1.75rem' },
    body1: { fontSize: '1rem' },
  },
  palette: {
    mode: 'light',
    primary: {
      main: '#1A73E8', // Blue
    },
    secondary: {
      main: '#FBC02D', // Amber/Yellow
    },
    background: {
      default: '#F5F7FA', // Light grey background
      paper: '#FFFFFF',
    },
    success: {
        main: '#4CAF50', // Green for positive returns
    },
    error: {
        main: '#D32F2F', // Red for negative returns
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCard: {
        styleOverrides: {
            root: {
                boxShadow: '0 4px 8px rgba(0,0,0,0.05)',
                transition: 'transform 0.2s',
                '&:hover': {
                    transform: 'translateY(-2px)',
                }
            }
        }
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
});

export default function MuiThemeProvider({ children }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
