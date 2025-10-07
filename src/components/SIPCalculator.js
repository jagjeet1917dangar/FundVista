// src/components/SIPCalculator.js
'use client';

import { useState } from 'react';
import { Card, CardContent, Typography, TextField, Button, Grid, Box, CircularProgress, Alert, FormControl, InputLabel, Select, MenuItem, Chip } from '@mui/material';
import { LineChart } from '@mui/x-charts/LineChart';
// Define today's date and a common default start date (5 years ago)
const today = new Date().toISOString().split('T')[0];
const fiveYearsAgo = new Date(new Date().setFullYear(new Date().getFullYear() - 5)).toISOString().split('T')[0];

// Helper function for currency formatting (Indian format, no decimal digits)
const formatCurrency = (value) => {
    if (value === null || value === undefined) return 'N/A';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
};

// Helper function for return percentage formatting
const formatReturn = (value) => {
    if (value === null || value === undefined) return '-';
    return `${value.toFixed(2)}%`;
};

// Helper function to determine chip color based on return value
const getReturnColor = (value) => {
    if (value > 0) return 'success';
    if (value < 0) return 'error';
    return 'default';
};

/**
 * SIPCalculator Component
 * Fetches and displays SIP calculation results for a given scheme.
 * @param {Object} props
 * @param {string} props.schemeCode - The code of the mutual fund scheme.
 */
export default function SIPCalculator({ schemeCode }) {
    const [formData, setFormData] = useState({
        amount: 5000,
        frequency: 'monthly',
        from: fiveYearsAgo,
        to: today,
        sellDate: today,
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCalculate = async () => {
        setLoading(true);
        setResult(null);
        setError(null);

        // Basic client-side validation
        if (formData.amount <= 0 || !formData.from || !formData.to) {
            setError('Please ensure SIP amount and valid dates are provided.');
            setLoading(false);
            return;
        }

        if (formData.sellDate && new Date(formData.sellDate) < new Date(formData.to)) {
            setError('Sell Date must be on or after SIP End Date.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`/api/scheme/${schemeCode}/sip`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount: parseInt(formData.amount),
                    frequency: formData.frequency,
                    from: formData.from,
                    to: formData.to,
                    sellDate: formData.sellDate,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                // If the response is not ok, the backend should have provided an error message
                throw new Error(data.error || 'Failed to calculate SIP due to an unknown error.');
            }

            setResult(data);
        } catch (err) {
            console.error('SIP Calculation Error:', err);
            // Customize error message for better user experience
            const userError = err.message.includes('insufficient data') 
                ? 'Insufficient NAV data to cover the selected investment period. Try a shorter period.' 
                : `Calculation failed: ${err.message}`;

            setError(userError);
        } finally {
            setLoading(false);
        }
    };

    const chartData = result?.chartData || [];
    // Extract data points for the MUI Chart
    const dates = chartData.map(d => d.date);
    const investedValues = chartData.map(d => d.invested);
    const currentValues = chartData.map(d => d.currentValue);

    return (
        <Card>
            <CardContent>
                <Typography variant="h5" component="h2" gutterBottom fontWeight={800} color="primary.dark">
                    Systematic Investment Plan (SIP) Calculator
                </Typography>

                {/* Input Form */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {/* SIP Amount */}
                    <Grid item xs={12} sm={6} md={3}>
                        <TextField
                            fullWidth
                            label="SIP Amount (₹)"
                            name="amount"
                            type="number"
                            value={formData.amount}
                            onChange={handleChange}
                            InputProps={{ inputProps: { min: 100 } }}
                            required
                        />
                    </Grid>
                    {/* Frequency */}
                    <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth>
                            <InputLabel id="frequency-label">Frequency</InputLabel>
                            <Select
                                labelId="frequency-label"
                                name="frequency"
                                value={formData.frequency}
                                label="Frequency"
                                onChange={handleChange}
                            >
                                <MenuItem value="monthly">Monthly</MenuItem>
                                {/* Quarterly/Annually can be added if backend supports */}
                            </Select>
                        </FormControl>
                    </Grid>
                    {/* Start Date */}
                    <Grid item xs={12} sm={6} md={3}>
                        <TextField
                            fullWidth
                            label="Start Date"
                            name="from"
                            type="date"
                            value={formData.from}
                            onChange={handleChange}
                            InputLabelProps={{ shrink: true }}
                            inputProps={{ max: today }}
                            required
                        />
                    </Grid>
                    {/* End Date */}
                    <Grid item xs={12} sm={6} md={3}>
                        <TextField
                            fullWidth
                            label="End Date"
                            name="to"
                            type="date"
                            value={formData.to}
                            onChange={handleChange}
                            InputLabelProps={{ shrink: true }}
                            inputProps={{ max: today }}
                            required
                        />
                    </Grid>
                    {/* Sell Date */}
                    <Grid item xs={12} sm={6} md={3}>
                        <TextField
                            fullWidth
                            label="Sell Date"
                            name="sellDate"
                            type="date"
                            value={formData.sellDate}
                            onChange={handleChange}
                            InputLabelProps={{ shrink: true }}
                            inputProps={{ max: today, min: formData.to }}
                        />
                    </Grid>
                </Grid>

                <Button 
                    variant="contained" 
                    color="primary" 
                    onClick={handleCalculate} 
                    disabled={loading}
                    size="large"
                    sx={{ py: 1.5, fontWeight: 700 }}
                >
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Calculate SIP Returns'}
                </Button>

                {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}

                {/* Results Section */}
                {result && (
                    <Box sx={{ mt: 4 }}>
                        <Typography variant="h6" gutterBottom>Calculation Summary (as of {result.valuationDate})</Typography>
                        <Grid container spacing={3}>
                            {/* Total Invested */}
                            <Grid item xs={12} sm={6} md={3}>
                                <Card variant="outlined" sx={{ bgcolor: 'background.default', height: '100%' }}>
                                    <CardContent>
                                        <Typography variant="body2" color="text.secondary">Total Invested</Typography>
                                        <Typography variant="h5" fontWeight="bold" color="primary.main" sx={{ mt: 1 }}>
                                            {formatCurrency(result.totalInvested)}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            {/* Current Value */}
                            <Grid item xs={12} sm={6} md={3}>
                                <Card variant="outlined" sx={{ bgcolor: 'background.default', height: '100%' }}>
                                    <CardContent>
                                        <Typography variant="body2" color="text.secondary">Current Value</Typography>
                                        <Typography variant="h5" fontWeight="bold" color="success.dark" sx={{ mt: 1 }}>
                                            {formatCurrency(result.currentValue)}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            {/* Absolute Return */}
                            <Grid item xs={12} sm={6} md={3}>
                                <Card variant="outlined" sx={{ bgcolor: 'background.default', height: '100%' }}>
                                    <CardContent>
                                        <Typography variant="body2" color="text.secondary">Absolute Return</Typography>
                                        <Chip
                                            label={formatReturn(result.absoluteReturn)}
                                            color={getReturnColor(result.absoluteReturn)}
                                            size="medium"
                                            sx={{ mt: 1, fontSize: '1rem', height: 'auto', p: 1 }}
                                        />
                                    </CardContent>
                                </Card>
                            </Grid>
                             {/* Annualized Return (CAGR) */}
                             <Grid item xs={12} sm={6} md={3}>
                                <Card variant="outlined" sx={{ bgcolor: 'background.default', height: '100%' }}>
                                    <CardContent>
                                        <Typography variant="body2" color="text.secondary">Annualized Return (CAGR)</Typography>
                                        <Chip
                                            label={formatReturn(result.annualizedReturn)}
                                            color={getReturnColor(result.annualizedReturn)}
                                            size="medium"
                                            sx={{ mt: 1, fontSize: '1rem', height: 'auto', p: 1 }}
                                        />
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>
                        
                        {/* Investment Growth Chart */}
                        <Box sx={{ mt: 4, height: 350, width: '100%', bgcolor: 'background.paper', p: 2, borderRadius: 2, boxShadow: 1 }}>
                             <Typography variant="subtitle1" fontWeight="600" mb={1}>Investment Growth Over Time</Typography>
                             <LineChart
                                series={[
                                    { data: currentValues, label: 'Current Value', area: true, stack: 'total', color: '#4CAF50' },
                                    { data: investedValues, label: 'Total Invested', color: '#1A73E8' },
                                ]}
                                xAxis={[{ scaleType: 'point', data: dates, label: 'Date of SIP' }]}
                                yAxis={[{ label: 'Value (₹)' }]}
                                margin={{ left: 80 }}
                                slotProps={{
                                    legend: { hidden: false },
                                }}
                            />
                        </Box>
                        
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                            Total Units Purchased: {result.totalUnits.toFixed(4)}
                        </Typography>
                    </Box>
                )}
            </CardContent>
        </Card>
    );
}
