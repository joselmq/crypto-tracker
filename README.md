# 🪙 Crypto Tracker

A modern, real-time cryptocurrency tracking application built with Next.js 14, TypeScript, and Tailwind CSS. Track prices, market caps, and compare your favorite cryptocurrencies with a clean, responsive interface.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38bdf8)
![Vitest](https://img.shields.io/badge/Vitest-Testing-green)

## ✨ Features

- **Real-time Price Tracking**: Live cryptocurrency prices from CoinGecko API
- **Interactive Charts**: 7-day price history with SVG-based charts
- **Search Functionality**: Fast, debounced search across all cryptocurrencies
- **Watchlist**: Save your favorite coins for quick access
- **Comparison Tool**: Compare two cryptocurrencies side-by-side
- **Responsive Design**: Fully responsive UI that works on all devices
- **Dark Mode Ready**: Built with Tailwind CSS for easy theming

## 🏗️ Architecture

This project follows a clean, scalable architecture with clear separation of concerns:

```
src/
├── app/                      # Next.js 14 App Router
│   ├── api/                 # Backend API routes
│   │   ├── coins/          # Cryptocurrency endpoints
│   │   └── search/         # Search endpoint
│   ├── coins/[id]/         # Dynamic coin detail pages
│   ├── compare/            # Comparison page
│   └── page.tsx            # Home page
├── components/
│   ├── ui/                 # Reusable UI components
│   └── features/           # Feature-specific components
├── hooks/                   # Custom React hooks
├── lib/
│   ├── services/           # Business logic layer
│   ├── types/              # TypeScript definitions
│   └── utils/              # Helper functions
└── __tests__/              # Unit and integration tests
```

### Key Design Decisions

1. **Service Layer Pattern**: All API interactions go through dedicated service classes
2. **Custom Hooks**: Business logic separated from UI components
3. **Type Safety**: Strict TypeScript throughout the application
4. **Caching Strategy**: In-memory cache with TTL to reduce API calls
5. **Component Composition**: Reusable UI components with proper prop interfaces

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone https://github.com/yourusername/crypto-tracker.git
cd crypto-tracker
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
COINGECKO_API_URL=https://api.coingecko.com/api/v3
```

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## 🧪 Testing

The project uses Vitest with React Testing Library for comprehensive test coverage.

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Coverage

- ✅ Unit tests for utility functions
- ✅ Service layer tests with mocked API calls
- ✅ Custom hooks testing with React Testing Library
- ✅ Component integration tests

## 📦 Building for Production

```bash
npm run build
npm start
```

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Testing**: Vitest + React Testing Library
- **API**: CoinGecko API (free tier)
- **Validation**: Zod
- **State Management**: React Hooks (useState, useEffect, custom hooks)

## 🎨 Features Breakdown

### Service Layer (`lib/services/`)

- **CoinGeckoService**: Handles all API interactions with error handling
- **CacheService**: In-memory caching with TTL to optimize API usage

### Custom Hooks (`hooks/`)

- **useCoins**: Fetches and manages cryptocurrency list
- **useCoinDetail**: Fetches detailed coin information with optional chart data
- **useWatchlist**: Manages user's favorite coins with localStorage persistence
- **useDebounce**: Debounces rapid input changes for search

### API Routes (`app/api/`)

- `GET /api/coins` - List cryptocurrencies with pagination
- `GET /api/coins/[id]` - Get detailed coin information
- `GET /api/search?q=query` - Search cryptocurrencies

## 🔒 Environment Variables

| Variable                   | Description            | Required |
| -------------------------- | ---------------------- | -------- |
| `COINGECKO_API_URL`        | CoinGecko API base URL | Yes      |
| `NEXT_PUBLIC_API_BASE_URL` | Internal API base URL  | Yes      |

## 📝 Code Quality

- **ESLint**: Configured for Next.js and TypeScript
- **TypeScript Strict Mode**: Enabled for type safety
- **Consistent Formatting**: Clean, readable code structure
- **Error Boundaries**: Graceful error handling throughout

**Note**: This project uses the free tier of CoinGecko API. Rate limits apply (50 calls/minute). The caching layer helps minimize API calls.
