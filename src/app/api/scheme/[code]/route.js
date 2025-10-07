// src/app/api/scheme/[code]/route.js
// Handles GET /api/scheme/:code to retrieve metadata and full NAV history for a scheme.

import { NextResponse } from 'next/server';
import { getSchemeDetails } from '@/lib/mfapi';

/**
 * GET /api/scheme/:code
 * @param {Request} request - The incoming request object.
 * @param {{ params: { code: string } }} context - The context object containing route parameters.
 * @returns {Response} JSON response containing scheme metadata and NAV history.
 */
export async function GET(request, context) {
  const params = await context.params;
  const schemeCode = params.code;

  if (!schemeCode) {
    return NextResponse.json(
      { error: 'Scheme code is required.' },
      { status: 400 }
    );
  }

  try {
    const data = await getSchemeDetails(schemeCode);

    if (!data || !data.meta || !data.data || data.data.length === 0) {
      return NextResponse.json(
        { error: 'Scheme not found or no historical data available.' },
        { status: 404 }
      );
    }
    
    // Structure the response to include meta and data fields
    const responseData = {
      meta: data.meta,
      navHistory: data.data,
    };

    return NextResponse.json(responseData, { status: 200 });

  } catch (error) {
    console.error(`API Error: Failed to fetch scheme details for ${schemeCode}.`, error);
    return NextResponse.json(
      { error: `An error occurred while fetching data for scheme ${schemeCode}.` },
      { status: 500 }
    );
  }
}
