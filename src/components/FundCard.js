// src/components/FundCard.js
'use client';

import { Card, CardContent, Typography, Box, Chip, CardActionArea } from '@mui/material';
import Link from 'next/link';

export default function FundCard({ schemeCode, name, fundHouse, category, type }) {
  return (
    <Card sx={{ 
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
      }
    }}>
      <CardActionArea component={Link} href={`/scheme/${schemeCode}`} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <CardContent sx={{ flexGrow: 1 }}>
          <Typography 
            variant="subtitle1" 
            fontWeight="bold" 
            color="primary.main" 
            gutterBottom
            sx={{ 
              fontSize: '1rem',
              lineHeight: 1.4,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {name}
          </Typography>
          
          <Box display="flex" flexWrap="wrap" gap={1} mt={1}>
            <Chip 
              label={fundHouse} 
              size="small" 
              variant="outlined" 
              color="primary" 
              sx={{ fontSize: '0.75rem' }}
            />
            <Chip 
              label={category} 
              size="small" 
              variant="outlined" 
              sx={{ 
                backgroundColor: category === 'Equity' ? '#e3f2fd' : 
                               category === 'Debt' ? '#f3e5f5' : 
                               category === 'Hybrid' ? '#e8f5e8' : '#fff3e0',
                color: category === 'Equity' ? '#1976d2' : 
                       category === 'Debt' ? '#7b1fa2' : 
                       category === 'Hybrid' ? '#388e3c' : '#f57c00'
              }} 
            />
          </Box>
          
          <Box mt={2}>
            <Typography variant="body2" fontWeight="medium" color="info.main">
              {type}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
              Code: {schemeCode}
            </Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
