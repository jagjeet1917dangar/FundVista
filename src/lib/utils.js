/**
 * src/lib/utils.js
 * General utility functions for formatting and common tasks.
 */

// Global options for currency formatting (Indian Rupee, no decimals for large sums)
const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0, // Usually better for large sums like investments
});

const detailedCurrencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
});

/**
 * Formats a number into Indian Rupee currency string.
 * @param {number | string} value - The value to format.
 * @param {boolean} detailed - If true, formats with two decimal places.
 * @returns {string} Formatted currency string (e.g., "₹5,00,000").
 */
export const formatCurrency = (value, detailed = false) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue === null) {
        return 'N/A';
    }
    return detailed ? detailedCurrencyFormatter.format(numValue) : currencyFormatter.format(numValue);
};

/**
 * Formats a number as a percentage string.
 * @param {number} value - The percentage value (e.g., 15.25).
 * @returns {string} Formatted percentage string (e.g., "15.25%").
 */
export const formatPercentage = (value) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue === null) {
        return '-';
    }
    return `${numValue.toFixed(2)}%`;
};

/**
 * Helper to determine the color of a Chip or text based on a positive/negative return value.
 * @param {number} value - The return percentage.
 * @returns {'success' | 'error' | 'default'} The MUI color variant.
 */
export const getReturnColor = (value) => {
    const numValue = parseFloat(value);
    if (numValue > 0) return 'success';
    if (numValue < 0) return 'error';
    return 'default';
};

/**
 * Formats a raw date string (YYYY-MM-DD) into a more readable format.
 * Note: For complex date manipulations, dedicated libraries like date-fns are preferred.
 * @param {string} dateString - The raw date string.
 * @returns {string} Formatted date (e.g., "Jan 1, 2023").
 */
export const formatDateReadable = (dateString) => {
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    } catch (e) {
        return dateString || '-';
    }
};
