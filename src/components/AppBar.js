// src/components/AppBar.js
'use client';

import { AppBar as MuiAppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AppBar() {
  const pathname = usePathname();
  if (pathname && (pathname.startsWith('/signup') || pathname.startsWith('/signin'))) {
    return null;
  }
  return (
    <MuiAppBar position="sticky" elevation={4} sx={{ bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
      <Toolbar sx={{ minHeight: 72 }}>
        <Typography 
          variant="h6" 
          component={Link} 
          href="/" 
          noWrap 
          sx={{ 
            flexGrow: 1, 
            color: 'primary.main', 
            textDecoration: 'none',
            fontWeight: 800,
          }}
        >
          📈 MF Explorer
        </Typography>
        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
          <Button 
            component={Link} 
            href="/funds" 
            sx={{ color: 'text.primary', fontWeight: 600 }}
          >
            Fund Search
          </Button>
          <Button 
            component={Link} 
            href="/sip-calculator" 
            sx={{ color: 'text.primary', fontWeight: 600 }}
          >
            SIP Calculator
          </Button>
        </Box>
      </Toolbar>
    </MuiAppBar>
  );
}
