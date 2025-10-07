"use client";

import { BarChart } from '@mui/x-charts/BarChart';

export default function SimpleBarChart({ invested = 0, maturity = 0 }) {
  return (
    <BarChart
      height={240}
      series={[
        { data: [invested, maturity], label: 'Amount (₹)', color: '#1A73E8' },
      ]}
      xAxis={[{ scaleType: 'band', data: ['Invested', 'Maturity'] }]}
      margin={{ left: 80 }}
    />
  );
}


