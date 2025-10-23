import { z } from 'zod';
import { Marketplace, SearchOptions, SortOption } from '../datasources/types';

const sortOptions: SortOption[] = [
  'price_asc',
  'price_desc',
  'qty_asc',
  'qty_desc',
  'title_asc',
  'title_desc'
];

const marketplacesEnum = z.enum(['alibaba', 'lazada']);

const numeric = z
  .string()
  .trim()
  .regex(/^-?\d*(?:\.\d+)?$/, 'Must be a number')
  .transform((value) => (value === '' ? undefined : Number(value)))
  .refine((value) => value === undefined || !Number.isNaN(value), {
    message: 'Invalid number'
  });

const positiveInt = z
  .string()
  .trim()
  .transform((value) => (value === '' ? 1 : Number(value)))
  .refine((value) => Number.isInteger(value) && value > 0, {
    message: 'Must be a positive integer'
  });

export const searchParamsSchema = z
  .object({
    brand: z.string().trim().min(1, 'Brand is required'),
    marketplaces: z.string().optional(),
    minPrice: numeric.optional(),
    maxPrice: numeric.optional(),
    minQty: numeric.optional(),
    maxQty: numeric.optional(),
    page: positiveInt.optional(),
    sort: z.string().optional(),
    wordBoundary: z
      .string()
      .transform((value) => value !== 'false')
      .optional()
  })
  .transform((value) => {
    const marketplacesList = value.marketplaces
      ? value.marketplaces
          .split(',')
          .map((m) => m.trim())
          .filter((m): m is Marketplace => marketplacesEnum.safeParse(m).success)
      : (['alibaba', 'lazada'] as Marketplace[]);

    const sort = sortOptions.includes(value.sort as SortOption)
      ? (value.sort as SortOption)
      : 'title_asc';

    return {
      brand: value.brand,
      marketplaces: marketplacesList.length > 0 ? marketplacesList : (['alibaba', 'lazada'] as Marketplace[]),
      minPrice: value.minPrice,
      maxPrice: value.maxPrice,
      minQty: value.minQty,
      maxQty: value.maxQty,
      page: value.page ?? 1,
      pageSize: 25,
      sort,
      wordBoundary: value.wordBoundary ?? true
    } satisfies SearchOptions;
  });

export type ParsedSearchParams = z.infer<typeof searchParamsSchema>;

export function clampFilters(options: ParsedSearchParams): ParsedSearchParams {
  const normalizeRange = (min?: number, max?: number) => {
    if (min !== undefined && max !== undefined && min > max) {
      return { min: max, max: min };
    }
    return { min, max };
  };

  const priceRange = normalizeRange(options.minPrice, options.maxPrice);
  const qtyRange = normalizeRange(options.minQty, options.maxQty);

  return {
    ...options,
    minPrice: priceRange.min,
    maxPrice: priceRange.max,
    minQty: qtyRange.min,
    maxQty: qtyRange.max
  };
}
