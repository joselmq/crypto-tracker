import React from "react";
import Link from "next/link";
import { Coin } from "@/lib/types/coin.types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  formatCurrency,
  formatCompactNumber,
  formatPercentage,
  getChangeColorClass,
} from "@/lib/utils/formatters";

interface CoinCardProps {
  coin: Coin;
  onAddToWatchlist?: (coin: Coin) => void;
  isInWatchlist?: boolean;
}

export function CoinCard({
  coin,
  onAddToWatchlist,
  isInWatchlist = false,
}: CoinCardProps) {
  const priceChange = coin.price_change_percentage_24h;
  const changeColorClass = getChangeColorClass(priceChange);

  const handleWatchlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onAddToWatchlist) {
      onAddToWatchlist(coin);
    }
  };

  return (
    <Link href={`/coins/${coin.id}`}>
      <Card className="hover:shadow-md transition-shadow duration-200 cursor-pointer h-full">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-3">
              <img
                src={coin.image}
                alt={coin.name}
                className="w-10 h-10 rounded-full"
                loading="lazy"
              />
              <div>
                <h3 className="font-semibold text-gray-900">{coin.name}</h3>
                <p className="text-sm text-gray-500 uppercase">{coin.symbol}</p>
              </div>
            </div>
            <button
              onClick={handleWatchlistClick}
              className="text-gray-400 hover:text-yellow-500 transition-colors"
              aria-label={
                isInWatchlist ? "Remove from watchlist" : "Add to watchlist"
              }
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill={isInWatchlist ? "currentColor" : "none"}
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                />
              </svg>
            </button>
          </div>

          <div className="space-y-2">
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(coin.current_price)}
              </p>
              <p className={`text-sm font-medium ${changeColorClass}`}>
                {formatPercentage(priceChange)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
              <div>
                <p className="text-xs text-gray-500">Market Cap</p>
                <p className="text-sm font-medium text-gray-900">
                  {formatCompactNumber(coin.market_cap)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Volume 24h</p>
                <p className="text-sm font-medium text-gray-900">
                  {formatCompactNumber(coin.total_volume)}
                </p>
              </div>
            </div>

            {coin.market_cap_rank && (
              <div className="pt-2">
                <Badge variant="info">Rank #{coin.market_cap_rank}</Badge>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
