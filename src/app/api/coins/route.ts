import { NextRequest, NextResponse } from 'next/server';
import { coinGeckoService } from '@/lib/services/coingecko.service';
import { coinsQuerySchema } from '@/lib/utils/validators';
import { ApiResponse } from '@/lib/types/api.types';
import { Coin } from '@/lib/types/coin.types';

/**
 * GET /api/coins
 * Obtiene la lista de cryptocurrencies con paginación y filtros
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    // Construir objeto de parámetros
    const params = {
      vs_currency: searchParams.get('vs_currency') || 'usd',
      order: searchParams.get('order') || 'market_cap_desc',
      per_page: searchParams.get('per_page') || '100',
      page: searchParams.get('page') || '1',
      sparkline: searchParams.get('sparkline') === 'true',
    };

    // Validar parámetros
    const validatedParams = coinsQuerySchema.safeParse(params);
    
    if (!validatedParams.success) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          message: 'Invalid query parameters',
          code: 'VALIDATION_ERROR',
          status: 400,
        },
      };
      
      return NextResponse.json(response, { status: 400 });
    }

    // Obtener datos del servicio
    const coins = await coinGeckoService.getCoins(validatedParams.data);

    const response: ApiResponse<Coin[]> = {
      success: true,
      data: coins,
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
  } catch (error) {
    console.error('Error fetching coins:', error);

    const response: ApiResponse<null> = {
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Failed to fetch coins',
        code: 'INTERNAL_ERROR',
        status: 500,
      },
    };

    return NextResponse.json(response, { status: 500 });
  }
}