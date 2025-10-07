// src/app/scheme/[code]/page.js
'use client';

import { useState, useEffect } from 'react';
import { Container, Typography, Box, Grid, CircularProgress, Alert, Card, CardContent, Divider } from '@mui/material';
import { LineChart } from '@mui/x-charts/LineChart';
import SIPCalculator from '@/components/SIPCalculator';
import ReturnsTable from '@/components/ReturnsTable';

// Helper for standard period labels, used for error messages
const PERIOD_LABELS = {
    '1m': '1 Month',
    '3m': '3 Months',
    '6m': '6 Months',
    '1y': '1 Year',
};

// Helper function to fetch standard returns (1m, 3m, 6m, 1y)
async function fetchStandardReturns(schemeCode) {
    const periods = ['1m', '3m', '6m', '1y'];
    const returns = {};
    
    for (const period of periods) {
        try {
            const response = await fetch(`/api/scheme/${schemeCode}/returns?period=${period}`);
            
            // Check for success or specific error statuses
            if (response.ok) {
                const data = await response.json();
                returns[period] = data;
            } else if (response.status === 404 || response.status === 400) {
                 // 404/400 means fund not found or insufficient data for calculation
                 const errorData = await response.json();
                 returns[period] = { error: errorData.error || `Insufficient data for ${PERIOD_LABELS[period]}` };
            }
             else {
                // Handle generic server errors (5xx)
                returns[period] = { error: `Server error (${response.status})` };
            }
        } catch (error) {
            console.error(`Error fetching ${period} returns:`, error);
            returns[period] = { error: 'Network error' };
        }
    }
    
    return returns;
}

export default function SchemeDetailPage({ params }) {
    // Access params.code directly here, which Next.js will continue to support 
    // synchronously for client components receiving props from an async page route.
    const schemeCode = params.code; 
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [schemeData, setSchemeData] = useState(null);
    const [navChartData, setNavChartData] = useState({ dates: [], navs: [] });
    const [standardReturns, setStandardReturns] = useState({});

    useEffect(() => {
        async function fetchData() {
            try {
                // 1. Fetch Scheme Details and NAV History
                const detailResponse = await fetch(`/api/scheme/${schemeCode}`);
                if (!detailResponse.ok) {
                    const errorData = await detailResponse.json();
                    throw new Error(errorData.error || 'Failed to fetch scheme details.');
                }
                const data = await detailResponse.json();

                // *** CRITICAL DEBUGGING STEP ***
                if (!data || !data.meta) {
                    console.error("[DEBUG] API returned OK status but missing meta data:", data);
                    throw new Error('Received incomplete scheme metadata from API.');
                }
                // *** END DEBUGGING STEP ***
                
                setSchemeData(data.meta);

                // 2. Process NAV History for Charting (Last 1 Year)
                const oneYearAgo = new Date();
                oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

                const lastYearNavs = data.navHistory
                    .filter(item => new Date(item.date) >= oneYearAgo)
                    .sort((a, b) => new Date(a.date) - new Date(b.date)); // Ensure correct order

                const dates = lastYearNavs.map(item => item.date);
                const navs = lastYearNavs.map(item => item.nav);
                setNavChartData({ dates, navs });

                // 3. Fetch Standard Returns
                const returns = await fetchStandardReturns(schemeCode);
                setStandardReturns(returns);

            } catch (err) {
                console.error('Error fetching fund detail data:', err);
                // Use a general, safe error message if the specific code lookup fails
                const displayError = err.message.includes('Scheme not found') 
                    ? `Fund with code ${schemeCode} not found (Error Code: 404)` 
                    : `Could not load fund details: ${err.message}`;

                setError(displayError);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [schemeCode]);

    if (loading) {
        return (
            <Container maxWidth="xl">
                <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" height="60vh">
                    <CircularProgress size={60} thickness={4} />
                    <Typography variant="h6" sx={{ mt: 3, fontWeight: 500 }} color="primary.main">
                        📊 Loading Fund Details...
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Fetching latest NAV data and historical performance
                    </Typography>
                </Box>
            </Container>
        );
    }

    if (error) {
        return <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>;
    }

    if (!schemeData) {
        return <Alert severity="warning" sx={{ mt: 2 }}>No data found for this scheme.</Alert>;
    }
    
    const latestNAV = navChartData.navs.length > 0 ? navChartData.navs[navChartData.navs.length - 1] : 'N/A';
    const latestDate = navChartData.dates.length > 0 ? navChartData.dates[navChartData.dates.length - 1] : 'N/A';

    return (
        <Container maxWidth="xl">
            {/* Header and Metadata */}
            <Typography variant="h3" component="h1" gutterBottom fontWeight={800} color="primary.dark" sx={{ mb: 3 }}>
                {schemeData.schemeName}
            </Typography>
            
            <Card sx={{ mb: 4, borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                <CardContent sx={{ p: 3 }}>
                    <Grid container spacing={4}>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 2, borderRadius: 2, bgcolor: 'grey.50' }}>
                                <Typography variant="body2" color="text.secondary" fontWeight="500" gutterBottom>
                                    Fund House
                                </Typography>
                                <Typography variant="h6" fontWeight="bold" color="primary.main">
                                    {schemeData.fundHouse}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 2, borderRadius: 2, bgcolor: 'grey.50' }}>
                                <Typography variant="body2" color="text.secondary" fontWeight="500" gutterBottom>
                                    Category
                                </Typography>
                                <Typography variant="h6" fontWeight="bold" color="success.main">
                                    {schemeData.schemeCategory}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 2, borderRadius: 2, bgcolor: 'grey.50' }}>
                                <Typography variant="body2" color="text.secondary" fontWeight="500" gutterBottom>
                                    Scheme Type
                                </Typography>
                                <Typography variant="h6" fontWeight="bold" color="info.main">
                                    {schemeData.schemeType}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 2, borderRadius: 2, bgcolor: 'grey.50' }}>
                                <Typography variant="body2" color="text.secondary" fontWeight="500" gutterBottom>
                                    ISIN Growth
                                </Typography>
                                <Typography variant="body2" fontWeight="bold" color="text.primary" sx={{ fontSize: '0.9rem', wordBreak: 'break-all' }}>
                                    {schemeData.isinGrowth}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12}>
                             <Divider sx={{ my: 2 }} />
                            <Box sx={{ textAlign: 'center', p: 2, borderRadius: 2, bgcolor: 'primary.light', bgcolor: 'rgba(25, 118, 210, 0.1)' }}>
                                <Typography variant="h6" color="primary.main" fontWeight="700">
                                    Latest NAV: ₹{latestNAV}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    As of {latestDate}
                                </Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* NAV Chart and Standard Returns */}
            <Grid container spacing={4} sx={{ mb: 4 }}>
                {/* NAV Chart */}
                <Grid item xs={12} lg={8}>
                    <Card sx={{ height: 450, borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                        <CardContent sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom fontWeight="600" color="primary.main" sx={{ mb: 2 }}>
                                📈 NAV History (Last 1 Year)
                            </Typography>
                            {navChartData.navs.length > 0 ? (
                                <Box sx={{ height: 350, width: '100%', borderRadius: 1, bgcolor: 'grey.50', p: 1 }}>
                                    <LineChart
                                        series={[
                                            { data: navChartData.navs, label: 'NAV (₹)', color: '#1A73E8' },
                                        ]}
                                        xAxis={[{ scaleType: 'point', data: navChartData.dates.map(d => new Date(d).toLocaleDateString()) }]}
                                        yAxis={[{ label: 'NAV (₹)' }]}
                                        margin={{ left: 80 }}
                                    />
                                </Box>
                            ) : (
                                <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
                                    📊 No recent NAV data available for charting.
                                </Alert>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* Standard Returns Table */}
                <Grid item xs={12} lg={4}>
                    <ReturnsTable returnsData={standardReturns} />
                </Grid>
            </Grid>

            {/* SIP Calculator Section */}
            <Box sx={{ my: 6 }}>
                <SIPCalculator schemeCode={schemeCode} />
            </Box>

        </Container>
    );
}
