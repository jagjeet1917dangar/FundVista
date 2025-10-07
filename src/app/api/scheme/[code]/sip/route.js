// src/app/api/scheme/[code]/sip/route.js
// Handles POST /api/scheme/:code/sip for calculating SIP returns.

import { NextResponse } from 'next/server';
import { getSchemeDetails } from '@/lib/mfapi';
import { calculateSIP } from '@/lib/calculations';

/**
 * POST /api/scheme/:code/sip
 * Request body: { "amount": 5000, "frequency": "monthly", "from": "2020-01-01", "to": "2023-12-31" }
 * Calculates the SIP returns and growth data for charting.
 */
export async function POST(request, context) {
  const params = await context.params;
  const schemeCode = params.code;

  if (!schemeCode) {
    return NextResponse.json({ error: 'Scheme code is required.' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { amount, frequency, from, to, sellDate } = body;

    // 1. Basic Input Validation
    if (!amount || !from || !to) {
      return NextResponse.json({ error: 'SIP amount, start date ("from"), and end date ("to") are required.' }, { status: 400 });
    }
    
    // NOTE: The current implementation of calculateSIP in src/lib/calculations.js only supports 'monthly'.
    if (frequency !== 'monthly') {
         return NextResponse.json({ error: 'Unsupported SIP frequency. Only "monthly" is currently supported.' }, { status: 400 });
    }

    const startDate = new Date(from);
    const endDate = new Date(to);
    const sell = sellDate ? new Date(sellDate) : endDate;

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || startDate >= endDate) {
      return NextResponse.json({ error: 'Invalid or inverted date range (use YYYY-MM-DD).' }, { status: 400 });
    }

    if (isNaN(sell.getTime())) {
      return NextResponse.json({ error: 'Invalid sellDate (use YYYY-MM-DD).' }, { status: 400 });
    }

    if (sell < endDate) {
      return NextResponse.json({ error: 'Sell Date must be on or after SIP End Date.' }, { status: 400 });
    }

    // 2. Fetch data
    const schemeData = await getSchemeDetails(schemeCode);

    if (!schemeData || !schemeData.data || schemeData.data.length === 0) {
      return NextResponse.json(
        { error: 'Scheme not found or no historical data available.' },
        { status: 404 }
      );
    }
    
    // 3. Calculate SIP
    const result = calculateSIP(schemeData.data, amount, from, to, sellDate);

    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error(`API Error: Failed to calculate SIP for ${schemeCode}.`, error);
    if (error instanceof SyntaxError) {
       return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }
    return NextResponse.json(
      { error: `An unexpected error occurred while processing SIP calculation for scheme ${schemeCode}.` },
      { status: 500 }
    );
  }
}
