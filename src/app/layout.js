// src/app/layout.js
import MuiThemeProvider from '@/components/MuiThemeProvider';
import './globals.css';
import AppBar from '@/components/AppBar';
import { Box } from '@mui/material';

export const metadata = {
  title: 'Mutual Fund Explorer & SIP Calculator',
  description: 'Explore mutual funds and calculate SIP returns using historical NAV data.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <MuiThemeProvider>
          <AppBar />
          <Box component="main" sx={{ p: { xs: 2, md: 4 }, minHeight: 'calc(100vh - 64px)' }}>
            {children}
          </Box>
        </MuiThemeProvider>
      </body>
    </html>
  );
}
