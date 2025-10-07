/**
 * src/components/ReturnsTable.js
 * Component to display pre-calculated point-to-point returns (1m, 3m, 6m, 1y).
 */
'use client';

import { Card, CardContent, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Alert } from '@mui/material';
import { formatPercentage, getReturnColor } from '@/lib/utils'; // Assuming these helpers are available

/**
 * Maps period keys to user-friendly labels.
 */
const PERIOD_LABELS = {
    '1m': '1 Month',
    '3m': '3 Months',
    '6m': '6 Months',
    '1y': '1 Year',
};

/**
 * ReturnsTable Component
 * Displays the standard returns data for a scheme.
 * @param {Object} props
 * @param {Object} props.returnsData - Object containing return results keyed by period ('1m', '1y', etc.)
 */
export default function ReturnsTable({ returnsData }) {
    
    // Convert returns object into an array for easy iteration
    const dataArray = Object.keys(PERIOD_LABELS).map(key => ({
        period: key,
        label: PERIOD_LABELS[key],
        data: returnsData[key] || { simpleReturn: null, annualizedReturn: null, error: 'Loading...' },
    }));

    // Check if we have any valid data at all
    const hasData = dataArray.some(item => !item.data.error);

    return (
        <Card sx={{ height: 450 }}>
            <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={700} color="primary.main">
                    Standard Returns
                </Typography>
                <TableContainer>
                    <Table size="small">
                        <TableHead>
                            <TableRow sx={{ '& th': { fontWeight: 'bold' } }}>
                                <TableCell>Period</TableCell>
                                <TableCell align="right">Absolute %</TableCell>
                                <TableCell align="right">Annualized %</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {dataArray.map((item) => (
                                <TableRow key={item.period}>
                                    <TableCell component="th" scope="row">
                                        {item.label}
                                    </TableCell>
                                    <TableCell align="right">
                                        {item.data.error ? (
                                            <Chip label="N/A" size="small" />
                                        ) : (
                                            <Chip 
                                                label={formatPercentage(item.data.simpleReturn)}
                                                color={getReturnColor(item.data.simpleReturn)}
                                                size="small"
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell align="right">
                                         {/* Only show Annualized Return for 1 year or longer (or if available) */}
                                        {item.period === '1y' && !item.data.error && item.data.annualizedReturn !== null ? (
                                             <Chip 
                                                label={formatPercentage(item.data.annualizedReturn)}
                                                color={getReturnColor(item.data.annualizedReturn)}
                                                size="small"
                                            />
                                        ) : (
                                            item.period === '1y' ? '-' : 'N/A'
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                {!hasData && (
                     <Alert severity="warning" sx={{ mt: 2 }}>
                        Could not fetch standard return data. NAV history may be insufficient.
                    </Alert>
                )}
            </CardContent>
        </Card>
    );
}
