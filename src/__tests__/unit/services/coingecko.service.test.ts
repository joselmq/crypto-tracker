import { describe, it, expect, vi, beforeEach } from 'vitest';
import { coinGeckoService } from '@/lib/services/coingecko.service';

// Mock global fetch
global.fetch = vi.fn();

describe('CoinGeckoService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    coinGeckoService.clearCache();
  });

  describe('getCoins', () => {
    it('should fetch coins successfully', async () => {
      const mockCoins = [
        { id: 'bitcoin', name: 'Bitcoin', symbol: 'btc', current_price: 50000 },
        { id: 'ethereum', name: 'Ethereum', symbol: 'eth', current_price: 3000 },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCoins,
      });

      const result = await coinGeckoService.getCoins();

      expect(result).toEqual(mockCoins);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('should use cache on subsequent calls', async () => {
      const mockCoins = [
        { id: 'bitcoin', name: 'Bitcoin', symbol: 'btc', current_price: 50000 },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCoins,
      });

      // Primera llamada
      await coinGeckoService.getCoins();
      
      // Segunda llamada (debe usar caché)
      const result = await coinGeckoService.getCoins();

      expect(result).toEqual(mockCoins);
      expect(global.fetch).toHaveBeenCalledTimes(1); // Solo una llamada al API
    });

    it('should handle API errors', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      await expect(coinGeckoService.getCoins()).rejects.toThrow();
    });

    it('should accept custom parameters', async () => {
      const mockCoins = [{ id: 'bitcoin', name: 'Bitcoin' }];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCoins,
      });

      await coinGeckoService.getCoins({ per_page: 50, page: 2 });

      const callUrl = (global.fetch as any).mock.calls[0][0];
      expect(callUrl).toContain('per_page=50');
      expect(callUrl).toContain('page=2');
    });
  });

  describe('getCoinById', () => {
    it('should fetch coin detail successfully', async () => {
      const mockCoin = {
        id: 'bitcoin',
        name: 'Bitcoin',
        description: { en: 'Bitcoin is...' },
        market_data: { current_price: { usd: 50000 } },
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCoin,
      });

      const result = await coinGeckoService.getCoinById('bitcoin');

      expect(result).toEqual(mockCoin);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('should use cache for same coin', async () => {
      const mockCoin = { id: 'bitcoin', name: 'Bitcoin' };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCoin,
      });

      await coinGeckoService.getCoinById('bitcoin');
      const result = await coinGeckoService.getCoinById('bitcoin');

      expect(result).toEqual(mockCoin);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('searchCoins', () => {
    it('should search coins successfully', async () => {
      const mockResults = {
        coins: [
          { id: 'bitcoin', name: 'Bitcoin', symbol: 'btc' },
          { id: 'bitcoin-cash', name: 'Bitcoin Cash', symbol: 'bch' },
        ],
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResults,
      });

      const result = await coinGeckoService.searchCoins('bitcoin');

      expect(result).toEqual(mockResults.coins);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    it('should return empty array for empty query', async () => {
      const result = await coinGeckoService.searchCoins('');
      expect(result).toEqual([]);
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should encode search query properly', async () => {
      const mockResults = { coins: [] };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResults,
      });

      await coinGeckoService.searchCoins('bitcoin cash');

      const callUrl = (global.fetch as any).mock.calls[0][0];
      expect(callUrl).toContain('bitcoin%20cash');
    });
  });

  describe('getMarketChart', () => {
    it('should fetch market chart data', async () => {
      const mockChart = {
        prices: [[1234567890, 50000], [1234567900, 50100]],
        market_caps: [[1234567890, 1000000], [1234567900, 1000100]],
        total_volumes: [[1234567890, 50000], [1234567900, 50100]],
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockChart,
      });

      const result = await coinGeckoService.getMarketChart('bitcoin', 7);

      expect(result).toEqual(mockChart);
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('getCoinsByIds', () => {
    it('should fetch multiple coins in parallel', async () => {
      const mockBitcoin = { id: 'bitcoin', name: 'Bitcoin' };
      const mockEthereum = { id: 'ethereum', name: 'Ethereum' };

      (global.fetch as any)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockBitcoin,
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockEthereum,
        });

      const result = await coinGeckoService.getCoinsByIds(['bitcoin', 'ethereum']);

      expect(result).toHaveLength(2);
      expect(result).toEqual([mockBitcoin, mockEthereum]);
    });

    it('should filter out failed requests', async () => {
      const mockBitcoin = { id: 'bitcoin', name: 'Bitcoin' };

      (global.fetch as any)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockBitcoin,
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 404,
        });

      const result = await coinGeckoService.getCoinsByIds(['bitcoin', 'invalid-coin']);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockBitcoin);
    });

    it('should return empty array for empty input', async () => {
      const result = await coinGeckoService.getCoinsByIds([]);
      expect(result).toEqual([]);
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });
});