/**
 * src/lib/calculations.js
 * Core utilities for calculating mutual fund returns (Point-to-Point and SIP).
 * NAV data is expected in the format: [{ date: 'YYYY-MM-DD', nav: number }, ...]
 */

// Simple date utilities without external dependencies
const parseISO = (dateString) => new Date(dateString);
const differenceInDays = (date1, date2) => Math.floor((date1 - date2) / (1000 * 60 * 60 * 24));
const addMonths = (date, months) => {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
};

// FIX: Use string comparison for 'YYYY-MM-DD' format, which is safe.
const isBefore = (dateString1, dateString2) => dateString1 < dateString2;
const isAfter = (dateString1, dateString2) => dateString1 > dateString2;

// Standard YYYY-MM-DD formatter.
const format = (date) => date.toISOString().split('T')[0];


/**
 * Finds the NAV for a specific date, or the closest available NAV on an earlier date.
 * @param {Array<Object>} navHistory - Sorted array of NAV objects.
 * @param {string} targetDate - The desired date ('YYYY-MM-DD').
 * @returns {{date: string, nav: number} | null} The NAV data object or null if not found.
 */
export function getNAVForDate(navHistory, targetDate) {
    // FIX: Use string comparison directly for safety and efficiency.
    
    // Iterate backward to find the closest NAV <= target date
    for (let i = navHistory.length - 1; i >= 0; i--) {
        const navItem = navHistory[i];
        const navDateStr = navItem.date;

        if (navDateStr <= targetDate) { // Direct string comparison (YYYY-MM-DD is lexicographically sortable)
            // Check for invalid NAV value (as specified in requirements)
            if (navItem.nav > 0) {
                return navItem;
            }
        }
    }
    return null; // No valid NAV found on or before the target date
}

/**
 * Finds the NAV on or after a specific date (next available NAV date).
 * Useful for SIP purchases scheduled on non-business days.
 * Assumes navHistory is sorted ascending by date.
 * @param {Array<Object>} navHistory
 * @param {string} targetDate
 * @returns {{date: string, nav: number} | null}
 */
export function getNAVOnOrAfterDate(navHistory, targetDate) {
    for (let i = 0; i < navHistory.length; i++) {
        const navItem = navHistory[i];
        if (navItem.date >= targetDate && navItem.nav > 0) {
            return navItem;
        }
    }
    return null;
}

/**
 * Calculates simple absolute return and annualized return (CAGR).
 * @param {number} startNAV
 * @param {number} endNAV
 * @param {number} days - Duration of investment in days.
 * @returns {{simpleReturn: number, annualizedReturn: number | null}}
 */
function calculateReturnsInternal(startNAV, endNAV, days) {
    if (startNAV <= 0 || endNAV <= 0) {
        return { simpleReturn: 0, annualizedReturn: null };
    }

    const simpleReturn = ((endNAV - startNAV) / startNAV) * 100;
    let annualizedReturn = null;

    // Annualized return is meaningful and calculated if the duration is 30 days or more
    if (days >= 30) {
        const years = days / 365.25;
        // Formula: ((End Value / Start Value)^(1/Years) - 1) * 100
        annualizedReturn = (Math.pow(endNAV / startNAV, 1 / years) - 1) * 100;
    }

    return { simpleReturn: simpleReturn, annualizedReturn: annualizedReturn };
}

/**
 * Calculates point-to-point returns over a specified period or custom dates.
 * @param {Array<Object>} navHistory - Sorted array of NAV data.
 * @param {string} [period] - Standard period (e.g., '1m', '1y').
 * @param {string} [from] - Custom start date ('YYYY-MM-DD').
 * @param {string} [to] - Custom end date ('YYYY-MM-DD'). Defaults to the latest NAV date if not provided.
 * @returns {{ startDate: string, endDate: string, startNAV: number, endNAV: number, simpleReturn: number, annualizedReturn: number | null } | { error: string }}
 */
export function calculatePointToPointReturns(navHistory, period, from, to) {
    // 1. Determine Start and End Dates based on 'period' or 'from/to'
    const latestNAVDateStr = navHistory.length > 0 ? navHistory[navHistory.length - 1].date : null;

    if (!latestNAVDateStr) {
        return { error: "NAV data is empty." };
    }
    
    // Default end date to the latest available NAV date
    let endDateStr = to || latestNAVDateStr;

    let startDateStr;

    if (period) {
        // Use the latest available NAV date as the definitive 'end date' when calculating standard periods
        const endDate = parseISO(latestNAVDateStr);
        let periodValue = parseInt(period.slice(0, -1));
        let periodUnit = period.slice(-1);
        let calculatedStartDate;

        if (periodUnit === 'm') {
            calculatedStartDate = addMonths(endDate, -periodValue);
        } else if (periodUnit === 'y') {
            calculatedStartDate = addMonths(endDate, -periodValue * 12);
        } else {
            return { error: `Invalid period unit: ${periodUnit}` };
        }
        startDateStr = format(calculatedStartDate); // Use new format helper
        endDateStr = latestNAVDateStr; // Ensure endpoint is latest NAV for standard periods

    } else if (from && to) {
        startDateStr = from;
    } else {
        return { error: "Invalid period or date range specified." };
    }
    
    // 2. Find NAVs for start and end dates
    const startNavData = getNAVForDate(navHistory, startDateStr);
    const endNavData = getNAVForDate(navHistory, endDateStr); // Use the resolved end date string

    if (!startNavData || !endNavData) {
        return { error: "Insufficient NAV data to cover the required period." };
    }

    // 3. Calculate duration and returns
    const durationDays = differenceInDays(parseISO(endNavData.date), parseISO(startNavData.date));

    if (durationDays < 0) {
        return { error: "Start date must be before end date." };
    }

    const returns = calculateReturnsInternal(startNavData.nav, endNavData.nav, durationDays);

    return {
        startDate: startNavData.date,
        endDate: endNavData.date,
        startNAV: startNavData.nav,
        endNAV: endNavData.nav,
        simpleReturn: parseFloat(returns.simpleReturn.toFixed(2)),
        annualizedReturn: returns.annualizedReturn !== null ? parseFloat(returns.annualizedReturn.toFixed(2)) : null,
    };
}


/**
 * Simulates a Systematic Investment Plan (SIP) and calculates total returns.
 * @param {Array<Object>} navHistory - Sorted array of NAV data.
 * @param {number} amount - Monthly SIP amount.
 * @param {string} fromDateStr - Start date ('YYYY-MM-DD').
 * @param {string} toDateStr - End date ('YYYY-MM-DD').
 * @returns {{ totalInvested: number, currentValue: number, totalUnits: number, absoluteReturn: number, annualizedReturn: number, valuationDate: string, chartData: Array }}
 */
export function calculateSIP(navHistory, amount, fromDateStr, toDateStr, sellDateStr) {
    // FIX: Ensure NAV history is sorted ascendingly using robust string comparison
    // We slice() to avoid modifying the original array from the API/cache.
    const sortedHistory = navHistory.slice().sort((a, b) => {
        if (a.date < b.date) return -1;
        if (a.date > b.date) return 1;
        return 0;
    });
    
    let totalInvested = 0;
    let totalUnits = 0;
    const chartData = []; // Data points for the growth chart
    let firstInvestmentMadeDateStr = null; // FIX: Track the date of the first *actual* SIP

    let currentDate = parseISO(fromDateStr);
    const endDate = parseISO(toDateStr);
    const sellDate = parseISO(sellDateStr || toDateStr);

    // Get the day of the month for the first SIP (e.g., 5th of the month)
    const initialDayOfMonth = currentDate.getDate();

    // 1. Perform monthly SIP simulation
    // Treat SIP End Date as an exclusive boundary for purchases to match official calculators
    while (currentDate < endDate) {
        
        // Find the NAV for the current SIP date using next available NAV on/after the date
        const sipDateStr = format(currentDate);
        const navItem = getNAVOnOrAfterDate(sortedHistory, sipDateStr);
        
        if (navItem && navItem.nav > 0) {
            const unitsPurchased = amount / navItem.nav;
            totalInvested += amount;
            totalUnits += unitsPurchased;

            // FIX: Record the date of the first actual SIP
            if (!firstInvestmentMadeDateStr) {
                firstInvestmentMadeDateStr = navItem.date;
            }

        } else {
            // Log that a SIP date was skipped due to missing/invalid NAV
            console.warn(`Skipped SIP on ${sipDateStr}: No valid NAV found.`);
        }

        // Calculate the current value for the chart data point using NAV on or before the chart date
        const valuationNavForPoint = getNAVForDate(sortedHistory, sipDateStr);
        const currentValue = valuationNavForPoint ? totalUnits * valuationNavForPoint.nav : totalInvested;
        
        // Only push if investment has started
        if (totalInvested > 0) {
            // FIX: Use robust formatting for chart labeling
            chartData.push({
                date: currentDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }), 
                invested: Math.round(totalInvested),
                currentValue: Math.round(currentValue),
            });
        }

        // Move to the next month for the next SIP
        let nextMonth = addMonths(currentDate, 1);
        
        // Adjust the date to keep the same day of the month (e.g., 5th), 
        // ensuring it doesn't overshoot the end of a short month (e.g., Feb 30 -> Mar 2)
        let nextSIPDate = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), initialDayOfMonth);
        
        // If the calculated day doesn't exist (e.g., trying to set day 31 in April), it will wrap to the next month.
        // We ensure we land in the intended month, setting it to the last day of the month if necessary.
        if (nextSIPDate.getMonth() !== nextMonth.getMonth()) {
            nextSIPDate = new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0); // Last day of target month
        }
        
        currentDate = nextSIPDate;
    }

    // Check if any investment was made
    if (totalInvested === 0) {
        throw new Error("CALC_ERROR: The selected date range yielded insufficient data for calculation. Ensure the start date is valid and try a different period.");
    }

    // 2. Final Valuation constrained to NAV at or before selected sell date
    const endValuationNav = getNAVForDate(sortedHistory, format(sellDate));
    if (!endValuationNav || endValuationNav.nav <= 0) {
        throw new Error("CALC_ERROR: Could not find a valid NAV on or before the end date for final valuation.");
    }

    const currentValue = totalUnits * endValuationNav.nav;
    const valuationDate = endValuationNav.date;

    // 3. Calculate Returns
    const absoluteReturn = ((currentValue - totalInvested) / totalInvested) * 100;
    
    // Calculate Annualized Return (CAGR) for SIP
    // FIX: Use the date of the first *actual* investment for accurate duration
    if (!firstInvestmentMadeDateStr) {
         // Should have been caught by totalInvested === 0 check, but a final safety check.
         throw new Error("CALC_ERROR: No valid investment dates were found for the period.");
    }
    
    const firstInvestmentDate = parseISO(firstInvestmentMadeDateStr);
    const durationDays = differenceInDays(parseISO(valuationDate), firstInvestmentDate);
    const years = durationDays / 365.25;

    let annualizedReturn = null;
    if (years >= 1 / 12) { // Minimum 30 days duration check
        annualizedReturn = (Math.pow(currentValue / totalInvested, 1 / years) - 1) * 100;
    }

    return {
        totalInvested: totalInvested,
        currentValue: currentValue,
        totalUnits: totalUnits,
        absoluteReturn: parseFloat(absoluteReturn.toFixed(2)),
        annualizedReturn: annualizedReturn !== null ? parseFloat(annualizedReturn.toFixed(2)) : null,
        valuationDate: valuationDate,
        chartData: chartData,
    };
}