import { NextRequest, NextResponse } from 'next/server';
import { coinGeckoService } from '@/lib/services/coingecko.service';
import { coinIdSchema, marketChartQuerySchema } from '@/lib/utils/validators';
import { ApiResponse } from '@/lib/types/api.types';
import { CoinDetail, MarketChartData } from '@/lib/types/coin.types';

interface RouteParams {
  params: {
    id: string;
  };
}

/**
 * GET /api/coins/[id]
 * Obtiene el detalle de una cryptocurrency específica
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = params;

    // Validar ID
    const validatedId = coinIdSchema.safeParse({ id });
    
    if (!validatedId.success) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          message: 'Invalid coin ID',
          code: 'VALIDATION_ERROR',
          status: 400,
        },
      };
      
      return NextResponse.json(response, { status: 400 });
    }

    // Verificar si se solicitan datos de gráfico
    const searchParams = request.nextUrl.searchParams;
    const includeChart = searchParams.get('chart') === 'true';

    // Obtener detalle del coin
    const coinDetail = await coinGeckoService.getCoinById(id);

    let chartData: MarketChartData | undefined;

    // Si se solicita el gráfico, obtenerlo en paralelo
    if (includeChart) {
      const chartParams = {
        days: searchParams.get('days') || '7',
        vs_currency: searchParams.get('vs_currency') || 'usd',
      };

      const validatedChartParams = marketChartQuerySchema.safeParse(chartParams);

      if (validatedChartParams.success) {
        try {
          chartData = await coinGeckoService.getMarketChart(
            id,
            validatedChartParams.data.days,
            validatedChartParams.data.vs_currency
          );
        } catch (error) {
          console.warn('Failed to fetch chart data:', error);
          // No fallar toda la request si el chart falla
        }
      }
    }

    const response: ApiResponse<{ coin: CoinDetail; chart?: MarketChartData }> = {
      success: true,
      data: {
        coin: coinDetail,
        chart: chartData,
      },
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=240',
      },
    });
  } catch (error) {
    console.error(`Error fetching coin ${params.id}:`, error);

    const response: ApiResponse<null> = {
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Failed to fetch coin details',
        code: 'INTERNAL_ERROR',
        status: 500,
      },
    };

    return NextResponse.json(response, { status: 500 });
  }
}