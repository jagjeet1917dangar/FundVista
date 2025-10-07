/**
 * src/app/funds/page.js
 * Fund Search / Listing Page. Fetches all schemes and allows filtering/searching.
 */
'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Container, Typography, Grid, CircularProgress, Alert, Box, TextField, Card, CardContent, Button, Pagination, InputAdornment } from '@mui/material';
import FundCard from '@/components/FundCard';
import FundHouseFilter from '@/components/FundHouseFilter';
import { formatCurrency } from '@/lib/utils'; 

const SCHEMES_PER_PAGE = 25; // Constant to control pagination size

// --- Data Parsing and Utility Functions ---

/**
 * Parses the raw scheme data fetched from the API.
 */
const parseSchemes = (data) => {
    // Ensure data is an array before trying to map
    if (!Array.isArray(data)) {
        console.error("Parse Error: Expected an array but received:", data);
        return [];
    }

    return data.map(scheme => {
        return {
            schemeCode: scheme.schemeCode,
            schemeName: scheme.schemeName,
            fundHouse: scheme.fundHouse || 'Unknown',
            category: scheme.category || 'Other',
            // Defaulting mock 1Y returns for display on the list
            return1Y: (Math.random() * 20 - 5).toFixed(2), 
            aum: formatCurrency(Math.floor(Math.random() * 500000) * 100000, 0), // Mock AUM
        };
    });
};

// --- Main Page Component ---

export default function FundsPage() {
    const [rawSchemes, setRawSchemes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedHouse, setSelectedHouse] = useState('All');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [isDataLoaded, setIsDataLoaded] = useState(false);
    
    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);

    /**
     * Fetches fund data from the local Next.js API route.
     */
    const fetchFunds = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/mf');

            if (!response.ok) {
                throw new Error(`Failed to fetch funds: ${response.statusText}`);
            }

            const rawResponse = await response.json(); 
            
            let dataToParse;

            // Check for direct array or array nested in a 'data' key
            if (Array.isArray(rawResponse)) {
                dataToParse = rawResponse;
            } else if (rawResponse && typeof rawResponse === 'object' && Array.isArray(rawResponse.data)) {
                 dataToParse = rawResponse.data;
            } else {
                console.warn("API returned structure that is not a direct array or a {data: []} object. Attempting to use raw response as array.");
                // We will attempt to use the raw response as the source, if it's an object with schemes
                dataToParse = rawResponse; 
            }

            // CRITICAL DEBUGGING STEP
            console.log(`[DEBUG] Schemes fetched: ${Array.isArray(dataToParse) ? dataToParse.length : 'N/A'} items.`);
            if (!Array.isArray(dataToParse) || dataToParse.length === 0) {
                 console.warn("[DEBUG] API returned an empty or invalid scheme list. Check the /api/mf endpoint logs.");
            }
            
            const parsedSchemes = parseSchemes(dataToParse);
            setRawSchemes(parsedSchemes);
            setIsDataLoaded(true);

        } catch (err) {
            console.error('Error fetching fund data:', err);
            setError(err.message || 'Could not connect to the fund data service.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFunds();
    }, []);

    // --- Filtering Logic ---

    const uniqueFundHouses = useMemo(() => {
        if (!isDataLoaded) return [];
        const houses = [...new Set(rawSchemes.map(s => s.fundHouse))];
        return houses.sort();
    }, [rawSchemes, isDataLoaded]);

    const uniqueCategories = useMemo(() => {
        if (!isDataLoaded) return [];
        const categories = [...new Set(rawSchemes.map(s => s.category))];
        return categories.sort();
    }, [rawSchemes, isDataLoaded]);

    const filteredSchemes = useMemo(() => {
        // Reset page to 1 whenever filters or search change
        setCurrentPage(1); 
        
        let currentSchemes = rawSchemes;
        const lowerCaseSearch = searchTerm.toLowerCase();

        // 1. Search Filter
        if (lowerCaseSearch) {
            currentSchemes = currentSchemes.filter(scheme =>
                scheme.schemeName.toLowerCase().includes(lowerCaseSearch) ||
                scheme.fundHouse.toLowerCase().includes(lowerCaseSearch)
            );
        }

        // 2. Fund House Filter
        if (selectedHouse !== 'All') {
            currentSchemes = currentSchemes.filter(scheme => scheme.fundHouse === selectedHouse);
        }

        // 3. Category Filter
        if (selectedCategory !== 'All') {
            currentSchemes = currentSchemes.filter(scheme => scheme.category === selectedCategory);
        }

        return currentSchemes;
    }, [rawSchemes, searchTerm, selectedHouse, selectedCategory]);

    // --- Pagination Logic ---

    const pageCount = useMemo(() => {
        return Math.ceil(filteredSchemes.length / SCHEMES_PER_PAGE);
    }, [filteredSchemes.length]);

    const paginatedSchemes = useMemo(() => {
        const startIndex = (currentPage - 1) * SCHEMES_PER_PAGE;
        const endIndex = startIndex + SCHEMES_PER_PAGE;
        return filteredSchemes.slice(startIndex, endIndex);
    }, [filteredSchemes, currentPage]);

    const handlePageChange = (event, value) => {
        setCurrentPage(value);
        // Scroll to the top of the list when changing pages
        window.scrollTo({ top: 0, behavior: 'smooth' }); 
    };

    // --- Rendering Logic ---

    if (loading) {
        return (
            <Container sx={{ py: 8, textAlign: 'center' }}>
                <CircularProgress color="primary" size={60} />
                <Typography variant="h6" color="text.secondary" sx={{ mt: 3 }}>
                    Loading mutual fund list...
                </Typography>
            </Container>
        );
    }

    if (error) {
        return (
            <Container sx={{ py: 8 }}>
                <Alert severity="error">
                    <Typography variant="h6">Data Error</Typography>
                    <Typography>Failed to load scheme data. Please try again later. ({error})</Typography>
                </Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 6 }}>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography variant="h3" component="h1" sx={{ fontWeight: 800, color: 'primary.main' }}>
                    Mutual Fund Scheme Explorer
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                    Search, filter, and discover funds that match your goals.
                </Typography>
            </Box>

            <Grid container spacing={2} sx={{ mb: 3 }}>
                {/* Search Bar */}
                <Grid item xs={12} md={5}>
                    <TextField
                        fullWidth
                        label="Search by Scheme or Fund House"
                        variant="outlined"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="e.g., SBI Bluechip, HDFC"
                        InputProps={{
                            startAdornment: <InputAdornment position="start">🔎</InputAdornment>,
                        }}
                    />
                </Grid>

                {/* Filters */}
                <Grid item xs={12} md={7}>
                    <FundHouseFilter
                        houses={uniqueFundHouses}
                        categories={uniqueCategories}
                        selectedHouse={selectedHouse}
                        setSelectedHouse={setSelectedHouse}
                        selectedCategory={selectedCategory}
                        setSelectedCategory={setSelectedCategory}
                    />
                </Grid>
            </Grid>

            {/* Results Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" color="text.secondary">
                    Showing <b>{paginatedSchemes.length}</b> of <b>{filteredSchemes.length}</b> schemes
                </Typography>
                {searchTerm && (
                    <Button onClick={() => setSearchTerm('')} size="small" variant="text">
                        Clear search
                    </Button>
                )}
            </Box>

            {/* Fund List */}
            <Grid container spacing={3}>
                {paginatedSchemes.length > 0 ? (
                    paginatedSchemes.map((scheme) => (
                        <Grid item xs={12} sm={6} lg={4} key={scheme.schemeCode}>
                            <Link href={`/scheme/${scheme.schemeCode}`} passHref style={{ textDecoration: 'none' }}>
                                <FundCard schemeCode={scheme.schemeCode} name={scheme.schemeName} fundHouse={scheme.fundHouse} category={scheme.category} type={`1Y Ret: ${scheme.return1Y}%`} />
                            </Link>
                        </Grid>
                    ))
                ) : (
                    <Grid item xs={12}>
                        <Card variant="outlined" sx={{ backgroundColor: 'background.paper', p: 3, textAlign: 'center' }}>
                            <CardContent>
                                <Typography variant="h6" color="text.secondary">
                                    No funds matched your search or filters.
                                </Typography>
                                <Typography variant="body2" color="text.disabled">
                                    Try adjusting your search term or selecting "All" for the filters.
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                )}
            </Grid>

            {/* Pagination Controls */}
            {filteredSchemes.length > SCHEMES_PER_PAGE && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <Pagination 
                        count={pageCount} 
                        page={currentPage} 
                        onChange={handlePageChange} 
                        color="primary"
                        size="large"
                        showFirstButton 
                        showLastButton
                    />
                </Box>
            )}
        </Container>
    );
}
