import { useEffect, useState } from 'react';
import { Coin } from '@/lib/types/coin.types';
import { ApiResponse } from '@/lib/types/api.types';

interface UseCoinsOptions {
  page?: number;
  perPage?: number;
  order?: string;
}

interface UseCoinsReturn {
  coins: Coin[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook para obtener la lista de cryptocurrencies
 */
export function useCoins(options: UseCoinsOptions = {}): UseCoinsReturn {
  const { page = 1, perPage = 100, order = 'market_cap_desc' } = options;
  
  const [coins, setCoins] = useState<Coin[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCoins = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString(),
        order,
      });

      const response = await fetch(`/api/coins?${params.toString()}`);
      const data: ApiResponse<Coin[]> = await response.json();

      if (!data.success || !data.data) {
        throw new Error(data.error?.message || 'Failed to fetch coins');
      }

      setCoins(data.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      console.error('Error fetching coins:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoins();
  }, [page, perPage, order]);

  return {
    coins,
    loading,
    error,
    refetch: fetchCoins,
  };
}