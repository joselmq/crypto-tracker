import { z } from 'zod';

/**
 * Schema para validar parámetros de query de coins
 */
export const coinsQuerySchema = z.object({
  vs_currency: z.string().default('usd'),
  order: z.enum(['market_cap_desc', 'market_cap_asc', 'volume_desc', 'volume_asc']).default('market_cap_desc'),
  per_page: z.coerce.number().min(1).max(250).default(100),
  page: z.coerce.number().min(1).default(1),
  sparkline: z.boolean().default(false),
});

/**
 * Schema para validar ID de coin
 */
export const coinIdSchema = z.object({
  id: z.string().min(1).max(100),
});

/**
 * Schema para validar parámetros de búsqueda
 */
export const searchQuerySchema = z.object({
  q: z.string().min(1).max(100),
});

/**
 * Schema para validar parámetros de market chart
 */
export const marketChartQuerySchema = z.object({
  vs_currency: z.string().default('usd'),
  days: z.coerce.number().min(1).max(365).default(7),
  interval: z.enum(['daily', 'hourly']).optional(),
});

/**
 * Valida si una URL es válida
 */
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Valida si un coin ID es válido (alfanumérico con guiones)
 */
export const isValidCoinId = (id: string): boolean => {
  const coinIdRegex = /^[a-z0-9-]+$/;
  return coinIdRegex.test(id) && id.length > 0 && id.length <= 100;
};

/**
 * Sanitiza un string para evitar XSS
 */
export const sanitizeString = (str: string): string => {
  return str
    .replace(/[<>]/g, '')
    .trim()
    .substring(0, 1000);
};

/**
 * Valida y parsea parámetros de query de manera segura
 */
export const parseQueryParams = <T extends z.ZodSchema>(
  schema: T,
  params: unknown
): z.infer<T> | null => {
  try {
    return schema.parse(params);
  } catch (error) {
    console.error('Validation error:', error);
    return null;
  }
};