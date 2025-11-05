import { useState, useEffect, useCallback } from 'react';
import { WatchlistItem } from '@/lib/types/coin.types';

const STORAGE_KEY = 'crypto-watchlist';

interface UseWatchlistReturn {
  watchlist: WatchlistItem[];
  addToWatchlist: (item: Omit<WatchlistItem, 'addedAt'>) => void;
  removeFromWatchlist: (coinId: string) => void;
  isInWatchlist: (coinId: string) => boolean;
  clearWatchlist: () => void;
}

/**
 * Hook para manejar la watchlist de cryptocurrencies
 * Usa localStorage para persistencia
 */
export function useWatchlist(): UseWatchlistReturn {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [mounted, setMounted] = useState(false);

  // Cargar watchlist del localStorage al montar
  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setWatchlist(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error('Error loading watchlist:', error);
    }
  }, []);

  // Guardar watchlist en localStorage cuando cambie
  useEffect(() => {
    if (mounted) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(watchlist));
      } catch (error) {
        console.error('Error saving watchlist:', error);
      }
    }
  }, [watchlist, mounted]);

  const addToWatchlist = useCallback((item: Omit<WatchlistItem, 'addedAt'>) => {
    setWatchlist(prev => {
      // Evitar duplicados
      if (prev.some(w => w.id === item.id)) {
        return prev;
      }

      const newItem: WatchlistItem = {
        ...item,
        addedAt: Date.now(),
      };

      return [...prev, newItem];
    });
  }, []);

  const removeFromWatchlist = useCallback((coinId: string) => {
    setWatchlist(prev => prev.filter(item => item.id !== coinId));
  }, []);

  const isInWatchlist = useCallback((coinId: string): boolean => {
    return watchlist.some(item => item.id === coinId);
  }, [watchlist]);

  const clearWatchlist = useCallback(() => {
    setWatchlist([]);
  }, []);

  return {
    watchlist,
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist,
    clearWatchlist,
  };
}