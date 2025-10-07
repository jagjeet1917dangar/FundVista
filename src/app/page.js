"use client";

import { Box, Container, Typography, Button, Grid, Card, CardContent } from '@mui/material';
import Link from 'next/link';

export default function Home() {
  return (
    <Box sx={{
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Hero Section */}
      <Box sx={{
        pt: { xs: 6, md: 12 },
        pb: { xs: 6, md: 12 },
        background: 'linear-gradient(135deg, rgba(26,115,232,0.10) 0%, rgba(26,115,232,0.02) 60%, rgba(251,192,45,0.08) 100%)',
      }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography variant="h2" component="h1" fontWeight={800} color="primary.main" sx={{ mb: 2 }}>
                Mutual Fund Explorer & SIP Calculator
              </Typography>
              <Typography variant="h6" color="text.secondary" sx={{ mb: 4, maxWidth: 700 }}>
                Discover mutual funds and simulate SIP returns using real historical NAV data. Clean, accurate, and beautiful.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button component={Link} href="/funds" variant="contained" size="large">
                  Explore Funds
                </Button>
                <Button component={Link} href="/sip-calculator" variant="outlined" size="large" color="primary">
                  Try SIP Calculator
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={5}>
              <Card sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Why choose FundVista
                  </Typography>
                  <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                    Built for clarity and confidence
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                        <Typography variant="subtitle1" fontWeight={700} color="primary.main">Live data</Typography>
                        <Typography variant="body2" color="text.secondary">Accurate NAV history from trusted APIs.</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                        <Typography variant="subtitle1" fontWeight={700} color="primary.main">Modern UI</Typography>
                        <Typography variant="body2" color="text.secondary">Clean design, responsive across devices.</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                        <Typography variant="subtitle1" fontWeight={700} color="primary.main">Fast</Typography>
                        <Typography variant="body2" color="text.secondary">Smart caching for quick results.</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                        <Typography variant="subtitle1" fontWeight={700} color="primary.main">Insightful</Typography>
                        <Typography variant="body2" color="text.secondary">Charts and returns that make sense.</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <Grid container spacing={3}>
          {[{
            title: 'Search & Filter Funds', desc: 'Find schemes by house and category with fast filtering.'
          },{
            title: 'NAV History Charts', desc: 'Visualize last-year trends for quick assessment.'
          },{
            title: 'SIP Calculator', desc: 'Simulate monthly SIPs with flexible sell dates.'
          }].map((f) => (
            <Grid item xs={12} md={4} key={f.title}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>{f.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{f.desc}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
        <Box sx={{ textAlign: 'center', mt: 6 }}>
          <Button component={Link} href="/funds" size="large" variant="contained">
            Get Started
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
