/**
 * src/app/api/mf/route.js
 * API Route to fetch all mutual fund schemes from the external MFAPI.in source.
 */
import { NextResponse } from 'next/server';
import { getAllSchemes } from '@/lib/mfapi'; // Import the caching function

export async function GET(request) {
    try {
        console.log("[API DEBUG] Attempting to fetch all schemes...");
        
        // getAllSchemes handles the external fetch and caching logic
        const schemes = await getAllSchemes();
        
        // CRITICAL DEBUGGING LOG for server-side
        if (schemes.length === 0) {
            console.error("[API DEBUG] getAllSchemes returned 0 schemes. The external MFAPI.in might be temporarily unavailable or data failed to process.");
        } else {
            console.log(`[API DEBUG] Successfully fetched ${schemes.length} schemes from external source/cache.`);
        }

        // Return a direct array response to the client
        return NextResponse.json(schemes, { status: 200 });
        
    } catch (error) {
        console.error('Error fetching schemes in API route (Catch Block):', error);
        // Return an empty array on severe failure, but maintain a 200 status code 
        // to prevent the client side from crashing with a 500 error.
        return NextResponse.json([], { status: 200 }); 
    }
}
