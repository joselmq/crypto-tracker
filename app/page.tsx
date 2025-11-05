"use client";

import { useState } from "react";
import { useCoins } from "@/hooks/use-coins";
import { useWatchlist } from "@/hooks/use-watchlist";
import { CoinTable } from "@/components/features/coin-table/coin-table";
import { CoinCard } from "@/components/features/coin-card/coin-card";
import { SearchBar } from "@/components/features/search-bar/search-bar";
import { Button } from "@/components/ui/button";
import { SkeletonTable, SkeletonCard } from "@/components/ui/skeleton";
import { Coin } from "@/lib/types/coin.types";

type ViewMode = "table" | "grid";

export default function Home() {
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [page] = useState(1);
  const { coins, loading, error, refetch } = useCoins({ page, perPage: 50 });
  const { watchlist, addToWatchlist, removeFromWatchlist, isInWatchlist } =
    useWatchlist();

  const handleToggleWatchlist = (coin: Coin) => {
    if (isInWatchlist(coin.id)) {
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
      {/* Hero Section */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Cryptocurrency Prices
        </h1>
        <p className="text-gray-600">
          Track the latest cryptocurrency prices and market data in real-time
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <SearchBar />
      </div>

      {/* Watchlist Section */}
      {watchlist.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            My Watchlist ({watchlist.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {watchlist.map((item) => {
              const coin = coins.find((c) => c.id === item.id);
              if (!coin) return null;
              return (
                <CoinCard
                  key={coin.id}
                  coin={coin}
                  onAddToWatchlist={handleToggleWatchlist}
                  isInWatchlist={true}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          All Cryptocurrencies
        </h2>
        <div className="flex items-center space-x-2">
          <Button
            variant={viewMode === "table" ? "primary" : "outline"}
            size="sm"
            onClick={() => setViewMode("table")}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-4 h-4 mr-1"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z"
              />
            </svg>
            Table
          </Button>
          <Button
            variant={viewMode === "grid" ? "primary" : "outline"}
            size="sm"
            onClick={() => setViewMode("grid")}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-4 h-4 mr-1"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
              />
            </svg>
            Grid
          </Button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5 text-red-600 mr-2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                />
              </svg>
              <p className="text-red-800">{error}</p>
            </div>
            <Button variant="outline" size="sm" onClick={refetch}>
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div>
          {viewMode === "table" ? (
            <SkeletonTable rows={10} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Content */}
      {!loading && !error && (
        <>
          {viewMode === "table" ? (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <CoinTable
                coins={coins}
                onAddToWatchlist={handleToggleWatchlist}
                isInWatchlist={isInWatchlist}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {coins.map((coin) => (
                <CoinCard
                  key={coin.id}
                  coin={coin}
                  onAddToWatchlist={handleToggleWatchlist}
                  isInWatchlist={isInWatchlist(coin.id)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
