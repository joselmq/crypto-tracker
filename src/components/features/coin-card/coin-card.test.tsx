import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CoinCard } from "./coin-card";
import { Coin } from "@/lib/types/coin.types";

// Mock Next.js Link
vi.mock("next/link", () => ({
  default: ({ children, href }: any) => <a href={href}>{children}</a>,
}));

const mockCoin: Coin = {
  id: "bitcoin",
  symbol: "btc",
  name: "Bitcoin",
  image: "https://example.com/bitcoin.png",
  current_price: 50000,
  market_cap: 1000000000000,
  market_cap_rank: 1,
  fully_diluted_valuation: 1050000000000,
  total_volume: 50000000000,
  high_24h: 51000,
  low_24h: 49000,
  price_change_24h: 1000,
  price_change_percentage_24h: 2.5,
  market_cap_change_24h: 10000000000,
  market_cap_change_percentage_24h: 1.5,
  circulating_supply: 19000000,
  total_supply: 21000000,
  max_supply: 21000000,
  ath: 69000,
  ath_change_percentage: -27.5,
  ath_date: "2021-11-10",
  atl: 67.81,
  atl_change_percentage: 73625.5,
  atl_date: "2013-07-06",
  last_updated: "2024-01-01",
};

describe("CoinCard", () => {
  it("should render coin information correctly", () => {
    render(<CoinCard coin={mockCoin} />);

    expect(screen.getByText("Bitcoin")).toBeInTheDocument();
    expect(screen.getByText(/btc/i)).toBeInTheDocument(); // Case insensitive
    expect(screen.getByText("$50,000.00")).toBeInTheDocument();
    expect(screen.getByText("+2.50%")).toBeInTheDocument();
    expect(screen.getByText("Rank #1")).toBeInTheDocument();
  });

  it("should display market cap and volume", () => {
    render(<CoinCard coin={mockCoin} />);

    expect(screen.getByText("Market Cap")).toBeInTheDocument();
    expect(screen.getByText("Volume 24h")).toBeInTheDocument();
    expect(screen.getByText("1T")).toBeInTheDocument();
    expect(screen.getByText("50B")).toBeInTheDocument();
  });

  it("should render coin image with correct alt text", () => {
    render(<CoinCard coin={mockCoin} />);

    const image = screen.getByRole("img", {
      name: /bitcoin/i,
    }) as HTMLImageElement;
    expect(image).toBeInTheDocument();
    expect(image.src).toContain("bitcoin.png");
  });

  it("should call onAddToWatchlist when star button is clicked", async () => {
    const user = userEvent.setup();
    const handleAddToWatchlist = vi.fn();

    render(
      <CoinCard coin={mockCoin} onAddToWatchlist={handleAddToWatchlist} />
    );

    const watchlistButton = screen.getByRole("button", {
      name: /add to watchlist/i,
    });

    await user.click(watchlistButton);

    expect(handleAddToWatchlist).toHaveBeenCalledWith(mockCoin);
    expect(handleAddToWatchlist).toHaveBeenCalledTimes(1);
  });

  it("should show filled star when coin is in watchlist", () => {
    render(<CoinCard coin={mockCoin} isInWatchlist={true} />);

    const watchlistButton = screen.getByRole("button", {
      name: /remove from watchlist/i,
    });

    expect(watchlistButton).toBeInTheDocument();
  });

  it("should apply correct color class for positive price change", () => {
    render(<CoinCard coin={mockCoin} />);

    const priceChange = screen.getByText("+2.50%");
    expect(priceChange).toHaveClass("text-green-600");
  });

  it("should apply correct color class for negative price change", () => {
    const negativeCoin = { ...mockCoin, price_change_percentage_24h: -5.5 };
    render(<CoinCard coin={negativeCoin} />);

    const priceChange = screen.getByText("-5.50%");
    expect(priceChange).toHaveClass("text-red-600");
  });

  it("should link to coin detail page", () => {
    render(<CoinCard coin={mockCoin} />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/coins/bitcoin");
  });
});
