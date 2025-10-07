/**
 * src/components/FundHouseFilter.js
 * Component for selecting Fund House and Category filters.
 */
'use client';

import { FormControl, Select, MenuItem, InputLabel, Box, Grid, Typography } from '@mui/material';

export default function FundHouseFilter({
    houses = [], // Default to empty array for safety
    categories = [], // Default to empty array for safety
    selectedHouse,
    setSelectedHouse,
    selectedCategory,
    setSelectedCategory,
}) {

    // Ensure houses and categories are arrays before rendering to prevent the TypeError
    const fundHouses = Array.isArray(houses) ? houses : [];
    const fundCategories = Array.isArray(categories) ? categories : [];

    const handleHouseChange = (event) => {
        setSelectedHouse(event.target.value);
    };

    const handleCategoryChange = (event) => {
        setSelectedCategory(event.target.value);
    };

    return (
        <Grid container spacing={2}>
            {/* Fund House Filter */}
            <Grid item xs={12} sm={6}>
                <FormControl fullWidth variant="outlined" size="medium">
                    <InputLabel id="fund-house-select-label">Fund House</InputLabel>
                    <Select
                        labelId="fund-house-select-label"
                        value={selectedHouse}
                        onChange={handleHouseChange}
                        label="Fund House"
                    >
                        <MenuItem value="All">
                            <Typography sx={{ fontWeight: 'bold' }}>All Fund Houses ({fundHouses.length})</Typography>
                        </MenuItem>
                        {fundHouses.map((house) => (
                            <MenuItem key={house} value={house}>
                                {house}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Grid>

            {/* Category Filter */}
            <Grid item xs={12} sm={6}>
                <FormControl fullWidth variant="outlined" size="medium">
                    <InputLabel id="category-select-label">Category</InputLabel>
                    <Select
                        labelId="category-select-label"
                        value={selectedCategory}
                        onChange={handleCategoryChange}
                        label="Category"
                    >
                        <MenuItem value="All">
                            <Typography sx={{ fontWeight: 'bold' }}>All Categories ({fundCategories.length})</Typography>
                        </MenuItem>
                        {fundCategories.map((category) => (
                            <MenuItem key={category} value={category}>
                                {category}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Grid>
        </Grid>
    );
}
