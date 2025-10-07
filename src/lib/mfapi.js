/**
 * src/lib/mfapi.js
 * Utility functions for fetching data from MFAPI.in with in-memory caching and error handling.
 */

// In-memory cache store
const cache = new Map();
// Cache duration (Time To Live - TTL): 12 hours in milliseconds
const CACHE_TTL = 1000 * 60 * 60 * 12;

/**
 * Generic function to fetch data from a URL and manage in-memory caching.
 * Now includes robust error handling.
 * @param {string} key - Unique key for caching (e.g., scheme_code or 'all_schemes').
 * @param {string} url - The external API URL to fetch from.
 * @returns {Promise<any | null>} The fetched data or null on failure.
 */
async function fetchDataAndCache(key, url) {
    const now = Date.now();

    // 1. Check Cache
    if (cache.has(key)) {
        const { data, expiry } = cache.get(key);
        if (expiry > now) {
            // console.log(`[Cache] HIT for key: ${key}`);
            return data;
        } else {
            console.log(`[Cache] EXPIRED for key: ${key}`);
            cache.delete(key);
        }
    }

    // 2. Fetch Data with Error Handling
    try {
        console.log(`[Fetch] Attempting fetch for key: ${key}`);
        const response = await fetch(url);

        if (!response.ok) {
            console.error(`[Fetch ERROR] HTTP Error ${response.status} for ${url}`);
            return null; // Return null gracefully on HTTP errors
        }

        const data = await response.json();

        // Check for common MFAPI.in failure patterns
        if (data && (data.status === 'FAIL' || data.error)) {
            console.error(`[Fetch ERROR] MFAPI.in returned failure status: ${data.message || data.error || 'Unknown Error'}`);
            return null; // Return null gracefully on API specific errors
        }
        
        // Check for specific structure indicating "not found" response
        if (data && (data.status === 'NOT_FOUND' || (data.meta && Object.keys(data.meta).length === 0 && (!data.data || data.data.length === 0)))) {
             console.warn(`[Fetch WARN] MFAPI.in returned empty data for key: ${key}`);
             return null;
        }


        // 3. Store in Cache
        const expiry = now + CACHE_TTL;
        cache.set(key, { data, expiry });
        console.log(`[Cache] Stored data for key: ${key}`);

        return data;

    } catch (error) {
        console.error(`[Network ERROR] Failed to fetch or process data for ${key}:`, error.message);
        return null; // Return null gracefully on network or JSON parsing errors
    }
}

/**
 * Fetches the list of all mutual fund schemes.
 * @returns {Promise<Array<Object>>} List of all schemes, or an empty array on failure.
 */
export async function getAllSchemes() {
    const data = await fetchDataAndCache('all_schemes', 'https://api.mfapi.in/mf');
    
    // The API response is sometimes wrapped in { data: [...] }
    const schemesData = data && data.data ? data.data : data;

    if (!Array.isArray(schemesData)) {
        console.error("[getAllSchemes] Received unexpected non-array data:", schemesData);
        return [];
    }

    // Normalize and add useful derived fields for easier processing on the frontend
    return schemesData.map(scheme => ({
        schemeCode: scheme.schemeCode,
        schemeName: scheme.schemeName,
        // Improved Fund House extraction: look for common separators and remove 'Mutual Fund'
        fundHouse: scheme.schemeName.includes('Mutual Fund') 
            ? scheme.schemeName.split('Mutual Fund')[0].trim() 
            : scheme.schemeName.split('(')[0].trim().split(' - ')[0].trim(),
        
        // Simplified category guess for the listing page
        category: scheme.schemeName.includes('Equity') ? 'Equity' : 
                  scheme.schemeName.includes('Debt') ? 'Debt' : 
                  scheme.schemeName.includes('Hybrid') ? 'Hybrid' : 'Other'
    }));
}

/**
 * Fetches detailed metadata and NAV history for a single scheme.
 * @param {string} code - The scheme code.
 * @returns {Promise<Object | null>} Scheme details or null on failure.
 */
export async function getSchemeDetails(code) {
    // Note: The NAV history data is heavy, so we keep the cache TTL long.
    const data = await fetchDataAndCache(`scheme_${code}_nav`, `https://api.mfapi.in/mf/${code}`);

    if (!data || !data.meta) {
        console.warn(`[getSchemeDetails] Failed to find meta data for scheme ${code}.`);
        return null; // Returns null if meta is missing, triggering 404 in API route
    }
    
    const metadata = data.meta || {}; // Ensure metadata is at least an empty object
    
    // Ensure data.data is an array, otherwise default to empty
    const rawHistory = Array.isArray(data.data) ? data.data : [];
    
    // Helper function to convert DD-MM-YYYY to YYYY-MM-DD
    const convertDateFormat = (dateStr) => {
        if (!dateStr) return dateStr;
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            // Convert DD-MM-YYYY to YYYY-MM-DD
            return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        }
        return dateStr;
    };

    // Process and sort NAV data
    const history = rawHistory
        .map(item => {
            const nav = parseFloat(item.nav);
            // CRITICAL CHECK: Ensure NAV is a positive number, skip if invalid
            if (isNaN(nav) || nav <= 0) return null; 
            return {
                date: convertDateFormat(item.date), // Convert date format
                nav: nav,
            };
        })
        .filter(item => item !== null) // Remove invalid NAV entries
        // Ensure data is sorted by date ascendingly, as required by calculations.js
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    // Return with proper structure that matches API route expectations
    return {
        meta: {
            schemeName: metadata.scheme_name || 'N/A',
            fundHouse: metadata.fund_house || 'N/A',
            schemeType: metadata.scheme_type || 'N/A',
            schemeCategory: metadata.scheme_category || 'N/A',
            isinGrowth: metadata.isin_growth || 'N/A',
            isinDividend: metadata.isin_dividend || 'N/A',
        },
        data: history, // This will become navHistory in the API response
    };
}
