import { NextResponse } from 'next/server';
import { getSchemeDetails } from '@/lib/mfapi';
import { calculatePointToPointReturns } from '@/lib/calculations'; // IMPORTED

export async function GET(request, context) {
  try {
    const params = await context.params;
    const schemeCode = params.code;
    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get('period');
    
    console.log(`[API DEBUG] Calculating returns for scheme ${schemeCode}, period: ${period}`);
    
    // Validation
    if (!period) {
      return NextResponse.json(
        { error: 'Must provide period parameter (1m, 3m, 6m, 1y)' }, 
        { status: 400 }
      );
    }
    
    // Fetch data
    const schemeData = await getSchemeDetails(schemeCode);
    
    if (!schemeData || !schemeData.data || schemeData.data.length === 0) {
      return NextResponse.json(
        { error: 'Scheme not found or no historical NAV data available.' },
        { status: 404 }
      );
    }
    
    // Use the centralized and correct calculation logic
    const result = calculatePointToPointReturns(schemeData.data, period);

    // Check if the calculation returned an error object
    if (result.error) {
        return NextResponse.json(
            { error: result.error },
            { status: 400 }
        );
    }
    
    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error(`API Error:`, error);
    return NextResponse.json(
      { error: `An unexpected error occurred: ${error.message}` },
      { status: 500 }
    );
  }
}