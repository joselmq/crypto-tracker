import {
  Coin,
  CoinDetail,
  MarketChartData,
  SearchResult,
} from '../types/coin.types';
import {
  ApiError,
  CoinsQueryParams,
  CoinGeckoMarketResponse,
  CoinGeckoDetailResponse,
  CoinGeckoChartResponse,
  CoinGeckoSearchResponse,
} from '../types/api.types';
import { cacheService, generateCacheKey } from './cache.service';

/**
 * Servicio para interactuar con la API de CoinGecko
 */
class CoinGeckoService {
  private baseUrl: string;
  private defaultParams: CoinsQueryParams;

  constructor() {
    this.baseUrl = process.env.COINGECKO_API_URL || 'https://api.coingecko.com/api/v3';
    this.defaultParams = {
      vs_currency: 'usd',
      order: 'market_cap_desc',
      per_page: 100,
      page: 1,
      sparkline: false,
    };
  }

  /**
   * Maneja errores de fetch de manera consistente
   */
  private handleFetchError(error: unknown): ApiError {
    if (error instanceof Error) {
      return {
        message: error.message,
        code: 'FETCH_ERROR',
      };
    }

    return {
      message: 'An unknown error occurred',
      code: 'UNKNOWN_ERROR',
    };
  }

  /**
   * Realiza una petición GET con manejo de errores
   */
  private async fetchWithErrorHandling<T>(url: string): Promise<T> {
    try {
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
        },
        next: { revalidate: 60 }, // ISR: revalidar cada 60 segundos
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data as T;
    } catch (error) {
      throw this.handleFetchError(error);
    }
  }

  /**
   * Obtiene la lista de coins con paginación y filtros
   */
  async getCoins(params?: Partial<CoinsQueryParams>): Promise<Coin[]> {
    const mergedParams = { ...this.defaultParams, ...params };
    const cacheKey = generateCacheKey('coins', mergedParams);

    // Intentar obtener del caché
    const cached = cacheService.get<Coin[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const queryString = new URLSearchParams(
      Object.entries(mergedParams).map(([key, value]) => [key, String(value)])
    ).toString();

    const url = `${this.baseUrl}/coins/markets?${queryString}`;
    const data = await this.fetchWithErrorHandling<CoinGeckoMarketResponse>(url);

    // Guardar en caché por 2 minutos
    cacheService.set(cacheKey, data, 2 * 60 * 1000);

    return data;
  }

  /**
   * Obtiene el detalle de un coin específico
   */
  async getCoinById(id: string): Promise<CoinDetail> {
    const cacheKey = generateCacheKey('coin-detail', { id });

    // Intentar obtener del caché
    const cached = cacheService.get<CoinDetail>(cacheKey);
    if (cached) {
      return cached;
    }

    const url = `${this.baseUrl}/coins/${id}?localization=false&tickers=false&community_data=false&developer_data=false`;
    const data = await this.fetchWithErrorHandling<CoinGeckoDetailResponse>(url);

    // Guardar en caché por 5 minutos
    cacheService.set(cacheKey, data, 5 * 60 * 1000);

    return data;
  }

  /**
   * Obtiene datos históricos de mercado para gráficos
   */
  async getMarketChart(
    id: string,
    days: number = 7,
    currency: string = 'usd'
  ): Promise<MarketChartData> {
    const cacheKey = generateCacheKey('market-chart', { id, days, currency });

    // Intentar obtener del caché
    const cached = cacheService.get<MarketChartData>(cacheKey);
    if (cached) {
      return cached;
    }

    const url = `${this.baseUrl}/coins/${id}/market_chart?vs_currency=${currency}&days=${days}`;
    const data = await this.fetchWithErrorHandling<CoinGeckoChartResponse>(url);

    // Guardar en caché por 10 minutos
    cacheService.set(cacheKey, data, 10 * 60 * 1000);

    return data;
  }

  /**
   * Busca coins por nombre o símbolo
   */
  async searchCoins(query: string): Promise<SearchResult[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const cacheKey = generateCacheKey('search', { q: query.toLowerCase() });

    // Intentar obtener del caché
    const cached = cacheService.get<SearchResult[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const url = `${this.baseUrl}/search?query=${encodeURIComponent(query)}`;
    const data = await this.fetchWithErrorHandling<CoinGeckoSearchResponse>(url);

    // Guardar en caché por 15 minutos (las búsquedas cambian menos)
    cacheService.set(cacheKey, data.coins, 15 * 60 * 1000);

    return data.coins;
  }

  /**
   * Obtiene múltiples coins por sus IDs (útil para comparación)
   */
  async getCoinsByIds(ids: string[]): Promise<Coin[]> {
    if (ids.length === 0) {
      return [];
    }

    // Hacer peticiones en paralelo para mejor performance
    const promises = ids.map(id => 
      this.getCoinById(id).catch(() => null)
    );

    const results = await Promise.all(promises);
    
    // Filtrar resultados nulos (coins que fallaron)
    return results.filter((coin): coin is CoinDetail => coin !== null);
  }

  /**
   * Limpia el caché del servicio
   */
  clearCache(): void {
    cacheService.clear();
  }

  /**
   * Obtiene estadísticas del caché
   */
  getCacheStats() {
    return cacheService.getStats();
  }
}

// Singleton instance
export const coinGeckoService = new CoinGeckoService();