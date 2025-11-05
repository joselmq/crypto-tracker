import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatCompactNumber,
  formatPercentage,
  formatNumber,
  formatRelativeTime,
  formatDate,
  truncateText,
  getChangeColorClass,
  formatSupply,
} from '@/lib/utils/formatters';

describe('formatters', () => {
  describe('formatCurrency', () => {
    it('should format positive numbers correctly', () => {
      expect(formatCurrency(1234.56)).toBe('$1,234.56');
      expect(formatCurrency(1000000)).toBe('$1,000,000.00');
    });

    it('should format negative numbers correctly', () => {
      expect(formatCurrency(-1234.56)).toBe('-$1,234.56');
    });

    it('should handle zero', () => {
      expect(formatCurrency(0)).toBe('$0.00');
    });

    it('should handle null/undefined/NaN', () => {
      expect(formatCurrency(null as any)).toBe('$0.00');
      expect(formatCurrency(undefined as any)).toBe('$0.00');
      expect(formatCurrency(NaN)).toBe('$0.00');
    });

    it('should respect custom decimals', () => {
      expect(formatCurrency(1234.5678, 4)).toBe('$1,234.5678');
      expect(formatCurrency(1234.5, 0)).toBe('$1,235');
    });
  });

  describe('formatCompactNumber', () => {
    it('should format thousands correctly', () => {
      expect(formatCompactNumber(1500)).toBe('1.5K');
      expect(formatCompactNumber(999)).toBe('999');
    });

    it('should format millions correctly', () => {
      expect(formatCompactNumber(1500000)).toBe('1.5M');
      expect(formatCompactNumber(2340000)).toBe('2.34M');
    });

    it('should format billions correctly', () => {
      expect(formatCompactNumber(1500000000)).toBe('1.5B');
    });

    it('should format trillions correctly', () => {
      expect(formatCompactNumber(1500000000000)).toBe('1.5T');
    });

    it('should handle null/undefined/NaN', () => {
      expect(formatCompactNumber(null as any)).toBe('0');
      expect(formatCompactNumber(undefined as any)).toBe('0');
      expect(formatCompactNumber(NaN)).toBe('0');
    });
  });

  describe('formatPercentage', () => {
    it('should format positive percentages with + sign', () => {
      expect(formatPercentage(5.25)).toBe('+5.25%');
      expect(formatPercentage(10)).toBe('+10.00%');
    });

    it('should format negative percentages with - sign', () => {
      expect(formatPercentage(-5.25)).toBe('-5.25%');
      expect(formatPercentage(-10)).toBe('-10.00%');
    });

    it('should format zero without sign', () => {
      expect(formatPercentage(0)).toBe('0.00%');
    });

    it('should respect custom decimals', () => {
      expect(formatPercentage(5.2567, 4)).toBe('+5.2567%');
      expect(formatPercentage(5.2567, 0)).toBe('+5%');
    });

    it('should handle null/undefined/NaN', () => {
      expect(formatPercentage(null as any)).toBe('0.00%');
      expect(formatPercentage(undefined as any)).toBe('0.00%');
      expect(formatPercentage(NaN)).toBe('0.00%');
    });
  });

  describe('formatNumber', () => {
    it('should format numbers with thousand separators', () => {
      expect(formatNumber(1234567)).toBe('1,234,567');
      expect(formatNumber(1000)).toBe('1,000');
    });

    it('should respect decimals parameter', () => {
      expect(formatNumber(1234.5678, 2)).toBe('1,234.57');
      expect(formatNumber(1234.5678, 4)).toBe('1,234.5678');
    });

    it('should handle null/undefined/NaN', () => {
      expect(formatNumber(null as any)).toBe('0');
      expect(formatNumber(undefined as any)).toBe('0');
      expect(formatNumber(NaN)).toBe('0');
    });
  });

  describe('formatRelativeTime', () => {
    const now = Date.now();

    it('should format seconds correctly', () => {
      const thirtySecondsAgo = now - 30 * 1000;
      expect(formatRelativeTime(thirtySecondsAgo)).toBe('hace un momento');
    });

    it('should format minutes correctly', () => {
      const fiveMinutesAgo = now - 5 * 60 * 1000;
      expect(formatRelativeTime(fiveMinutesAgo)).toBe('hace 5 minutos');
      
      const oneMinuteAgo = now - 60 * 1000;
      expect(formatRelativeTime(oneMinuteAgo)).toBe('hace 1 minuto');
    });

    it('should format hours correctly', () => {
      const threeHoursAgo = now - 3 * 60 * 60 * 1000;
      expect(formatRelativeTime(threeHoursAgo)).toBe('hace 3 horas');
      
      const oneHourAgo = now - 60 * 60 * 1000;
      expect(formatRelativeTime(oneHourAgo)).toBe('hace 1 hora');
    });

    it('should format days correctly', () => {
      const fiveDaysAgo = now - 5 * 24 * 60 * 60 * 1000;
      expect(formatRelativeTime(fiveDaysAgo)).toBe('hace 5 días');
    });

    it('should accept string dates', () => {
      const dateString = new Date(now - 2 * 60 * 60 * 1000).toISOString();
      expect(formatRelativeTime(dateString)).toBe('hace 2 horas');
    });
  });

  describe('truncateText', () => {
    it('should truncate long text', () => {
      const longText = 'This is a very long text that needs to be truncated';
      expect(truncateText(longText, 20)).toBe('This is a very long ...');
    });

    it('should not truncate short text', () => {
      const shortText = 'Short';
      expect(truncateText(shortText, 20)).toBe('Short');
    });

    it('should handle exact length', () => {
      const text = 'Exactly twenty chars';
      expect(truncateText(text, 20)).toBe('Exactly twenty chars');
    });
  });

  describe('getChangeColorClass', () => {
    it('should return green for positive values', () => {
      expect(getChangeColorClass(5.5)).toBe('text-green-600');
      expect(getChangeColorClass(0.01)).toBe('text-green-600');
    });

    it('should return red for negative values', () => {
      expect(getChangeColorClass(-5.5)).toBe('text-red-600');
      expect(getChangeColorClass(-0.01)).toBe('text-red-600');
    });

    it('should return gray for zero', () => {
      expect(getChangeColorClass(0)).toBe('text-gray-600');
    });
  });

  describe('formatSupply', () => {
    it('should format with max supply', () => {
      expect(formatSupply(18000000, 21000000, 21000000)).toBe('18M / 21M');
    });

    it('should format with total supply when no max', () => {
      expect(formatSupply(18000000, 21000000, null)).toBe('18M / 21M');
    });

    it('should format circulating only when no total or max', () => {
      expect(formatSupply(18000000, null, null)).toBe('18M');
    });

    it('should return N/A when no circulating supply', () => {
      expect(formatSupply(null, 1000, 1000)).toBe('N/A');
      expect(formatSupply(undefined, 1000, 1000)).toBe('N/A');
    });
  });
});