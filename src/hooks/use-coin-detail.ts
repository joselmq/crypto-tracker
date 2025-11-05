import { useEffect, useState } from 'react';
import { CoinDetail, MarketChartData } from '@/lib/types/coin.types';
import { ApiResponse } from '@/lib/types/api.types';

interface UseCoinDetailOptions {
  includeChart?: boolean;
  chartDays?: number;
}

interface UseCoinDetailReturn {
  coin: CoinDetail | null;
  chart: MarketChartData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook para obtener el detalle de una cryptocurrency
 */
export function useCoinDetail(
  coinId: string,
  options: UseCoinDetailOptions = {}
): UseCoinDetailReturn {
  const { includeChart = false, chartDays = 7 } = options;
  
  const [coin, setCoin] = useState<CoinDetail | null>(null);
  const [chart, setChart] = useState<MarketChartData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCoinDetail = async () => {
    if (!coinId) {
      setError('Coin ID is required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        chart: includeChart.toString(),
        days: chartDays.toString(),
      });

      const response = await fetch(`/api/coins/${coinId}?${params.toString()}`);
      const data: ApiResponse<{ coin: CoinDetail; chart?: MarketChartData }> = await response.json();

      if (!data.success || !data.data) {
        throw new Error(data.error?.message || 'Failed to fetch coin details');
      }

      setCoin(data.data.coin);
      setChart(data.data.chart || null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      console.error('Error fetching coin detail:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoinDetail();
  }, [coinId, includeChart, chartDays]);

  return {
    coin,
    chart,
    loading,
    error,
    refetch: fetchCoinDetail,
  };
}