import { NextRequest, NextResponse } from 'next/server';
import { coinGeckoService } from '@/lib/services/coingecko.service';
import { searchQuerySchema } from '@/lib/utils/validators';
import { ApiResponse } from '@/lib/types/api.types';
import { SearchResult } from '@/lib/types/coin.types';

/**
 * GET /api/search?q=bitcoin
 * Busca cryptocurrencies por nombre o símbolo
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');

    // Validar parámetro de búsqueda
    const validatedQuery = searchQuerySchema.safeParse({ q: query });
    
    if (!validatedQuery.success) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          message: 'Search query is required and must be between 1-100 characters',
          code: 'VALIDATION_ERROR',
          status: 400,
        },
      };
      
      return NextResponse.json(response, { status: 400 });
    }

    // Buscar coins
    const results = await coinGeckoService.searchCoins(validatedQuery.data.q);

    // Limitar resultados a 10 para mejor UX
    const limitedResults = results.slice(0, 10);

    const response: ApiResponse<SearchResult[]> = {
      success: true,
      data: limitedResults,
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error searching coins:', error);

    const response: ApiResponse<null> = {
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Failed to search coins',
        code: 'INTERNAL_ERROR',
        status: 500,
      },
    };

    return NextResponse.json(response, { status: 500 });
  }
}