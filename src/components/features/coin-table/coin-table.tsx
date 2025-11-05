import React from "react";
import Link from "next/link";
import { Coin } from "@/lib/types/coin.types";
import {
  formatCurrency,
  formatCompactNumber,
  formatPercentage,
  getChangeColorClass,
} from "@/lib/utils/formatters";

interface CoinTableProps {
  coins: Coin[];
  onAddToWatchlist?: (coin: Coin) => void;
  isInWatchlist?: (coinId: string) => boolean;
}

export function CoinTable({
  coins,
  onAddToWatchlist,
  isInWatchlist,
}: CoinTableProps) {
  if (coins.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No cryptocurrencies found</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              #
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Coin
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Price
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              24h %
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Market Cap
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Volume (24h)
            </th>
            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {coins.map((coin) => {
            const priceChange = coin.price_change_percentage_24h;
            const changeColorClass = getChangeColorClass(priceChange);
            const inWatchlist = isInWatchlist ? isInWatchlist(coin.id) : false;

            return (
              <tr key={coin.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {coin.market_cap_rank}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Link
                    href={`/coins/${coin.id}`}
                    className="flex items-center space-x-3 hover:opacity-75 transition-opacity"
                  >
                    <img
                      src={coin.image}
                      alt={coin.name}
                      className="w-8 h-8 rounded-full"
                      loading="lazy"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {coin.name}
                      </p>
                      <p className="text-xs text-gray-500 uppercase">
                        {coin.symbol}
                      </p>
                    </div>
                  </Link>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900">
                  {formatCurrency(coin.current_price)}
                </td>
                <td
                  className={`px-6 py-4 whitespace-nowrap text-right text-sm font-medium ${changeColorClass}`}
                >
                  {formatPercentage(priceChange)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                  {formatCompactNumber(coin.market_cap)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                  {formatCompactNumber(coin.total_volume)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <button
                    onClick={() => onAddToWatchlist && onAddToWatchlist(coin)}
                    className="text-gray-400 hover:text-yellow-500 transition-colors"
                    aria-label={
                      inWatchlist ? "Remove from watchlist" : "Add to watchlist"
                    }
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill={inWatchlist ? "currentColor" : "none"}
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
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
