import { Coin, CoinDetail, MarketChartData, SearchResult } from './coin.types';

export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
  success: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

export interface CoinsQueryParams {
  vs_currency?: string;
  order?: string;
  per_page?: number;
  page?: number;
  sparkline?: boolean;
  price_change_percentage?: string;
}

export interface CoinGeckoMarketResponse extends Array<Coin> {}

export interface CoinGeckoDetailResponse extends CoinDetail {}

export interface CoinGeckoChartResponse extends MarketChartData {}

export interface CoinGeckoSearchResponse {
  coins: SearchResult[];
}

export type SortOption = 'market_cap_desc' | 'market_cap_asc' | 'volume_desc' | 'volume_asc';

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}