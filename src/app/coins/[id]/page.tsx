"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useCoinDetail } from "@/hooks/use-coin-detail";
import { useWatchlist } from "@/hooks/use-watchlist";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { PriceChart } from "@/components/features/price-chart/price-chart";
import {
  formatCurrency,
  formatCompactNumber,
  formatPercentage,
  formatSupply,
  formatDate,
  getChangeColorClass,
  truncateText,
} from "@/lib/utils/formatters";

export default function CoinDetailPage() {
  const params = useParams();
  const coinId = params.id as string;
  const { coin, chart, loading, error } = useCoinDetail(coinId, {
    includeChart: true,
    chartDays: 7,
  });
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !coin) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-12 h-12 text-red-600 mx-auto mb-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
          <h2 className="text-xl font-semibold text-red-900 mb-2">
            Failed to load coin details
          </h2>
          <p className="text-red-700 mb-4">{error || "Coin not found"}</p>
          <Link href="/">
            <Button>Back to Markets</Button>
          </Link>
        </div>
      </div>
    );
  }

  const priceUsd = coin.market_data?.current_price?.usd || 0;
  const marketCapUsd = coin.market_data?.current_price?.usd || 0;
  const volumeUsd = coin.market_data?.total_volume?.usd || 0;
  const priceChange24h = coin.market_data?.price_change_percentage_24h || 0;
  const priceChange7d = coin.market_data?.price_change_percentage_7d || 0;
  const priceChange30d = coin.market_data?.price_change_percentage_30d || 0;
  const priceChange1y = coin.market_data?.price_change_percentage_1y || 0;

  const inWatchlist = isInWatchlist(coin.id);

  const handleToggleWatchlist = () => {
    if (inWatchlist) {
      removeFromWatchlist(coin.id);
    } else {
      addToWatchlist({
        id: coin.id,
        symbol: coin.symbol,
        name: coin.name,
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Link href="/" className="text-blue-600 hover:underline text-sm">
          ← Back to Markets
        </Link>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center space-x-4">
          <img
            src={coin.image}
            alt={coin.name}
            className="w-16 h-16 rounded-full"
          />
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-bold text-gray-900">{coin.name}</h1>
              <span className="text-xl text-gray-500 uppercase">
                {coin.symbol}
              </span>
              {coin.market_cap_rank && (
                <Badge variant="info">Rank #{coin.market_cap_rank}</Badge>
              )}
            </div>
            <div className="flex items-center space-x-4 mt-2">
              <span className="text-3xl font-bold text-gray-900">
                {formatCurrency(priceUsd)}
              </span>
              <span
                className={`text-lg font-medium ${getChangeColorClass(
                  priceChange24h
                )}`}
              >
                {formatPercentage(priceChange24h)}
              </span>
            </div>
          </div>
        </div>
        <Button
          variant={inWatchlist ? "primary" : "outline"}
          onClick={handleToggleWatchlist}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill={inWatchlist ? "currentColor" : "none"}
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-5 h-5 mr-2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
            />
          </svg>
          {inWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
        </Button>
      </div>

      {/* Price Changes */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500 mb-1">24h</p>
            <p
              className={`text-lg font-semibold ${getChangeColorClass(
                priceChange24h
              )}`}
            >
              {formatPercentage(priceChange24h)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500 mb-1">7d</p>
            <p
              className={`text-lg font-semibold ${getChangeColorClass(
                priceChange7d
              )}`}
            >
              {formatPercentage(priceChange7d)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500 mb-1">30d</p>
            <p
              className={`text-lg font-semibold ${getChangeColorClass(
                priceChange30d
              )}`}
            >
              {formatPercentage(priceChange30d)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500 mb-1">1y</p>
            <p
              className={`text-lg font-semibold ${getChangeColorClass(
                priceChange1y
              )}`}
            >
              {formatPercentage(priceChange1y)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart */}
          {chart && <PriceChart data={chart} coinName={coin.name} />}

          {/* Description */}
          {coin.description?.en && (
            <Card>
              <CardHeader>
                <CardTitle>About {coin.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className="text-gray-700 prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: truncateText(coin.description.en, 500),
                  }}
                />
              </CardContent>
            </Card>
          )}

          {/* Links */}
          {coin.links && (
            <Card>
              <CardHeader>
                <CardTitle>Links</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {coin.links.homepage[0] && (
                    <a
                      href={coin.links.homepage[0]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Website ↗
                    </a>
                  )}
                  {coin.links.twitter_screen_name && (
                    <a
                      href={`https://twitter.com/${coin.links.twitter_screen_name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Twitter ↗
                    </a>
                  )}
                  {coin.links.subreddit_url && (
                    <a
                      href={coin.links.subreddit_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Reddit ↗
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Stats */}
        <div className="space-y-6">
          {/* Market Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Market Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Market Cap</p>
                <p className="text-lg font-semibold text-gray-900">
                  {formatCompactNumber(marketCapUsd)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Volume (24h)</p>
                <p className="text-lg font-semibold text-gray-900">
                  {formatCompactNumber(volumeUsd)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Circulating Supply</p>
                <p className="text-lg font-semibold text-gray-900">
                  {formatSupply(
                    coin.market_data?.circulating_supply,
                    coin.market_data?.total_supply,
                    coin.market_data?.max_supply
                  )}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* All Time High/Low */}
          <Card>
            <CardHeader>
              <CardTitle>All Time High & Low</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">All Time High</p>
                <p className="text-lg font-semibold text-gray-900">
                  {formatCurrency(coin.ath)}
                </p>
                <p className="text-xs text-gray-400">
                  {formatDate(coin.ath_date)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">All Time Low</p>
                <p className="text-lg font-semibold text-gray-900">
                  {formatCurrency(coin.atl)}
                </p>
                <p className="text-xs text-gray-400">
                  {formatDate(coin.atl_date)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
