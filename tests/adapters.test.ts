import { describe, expect, it } from 'vitest';
import { searchAlibaba } from '@/src/datasources/AlibabaAdapter';
import { searchLazada } from '@/src/datasources/LazadaAdapter';
import { SearchOptions } from '@/src/datasources/types';

const baseOptions: SearchOptions = {
  brand: 'Acme',
  marketplaces: ['alibaba', 'lazada'],
  minPrice: undefined,
  maxPrice: undefined,
  minQty: undefined,
  maxQty: undefined,
  page: 1,
  pageSize: 25,
  sort: 'title_asc',
  wordBoundary: true
};

describe('Marketplace adapters (mock mode)', () => {
  it('returns deterministic mock results for Alibaba', async () => {
    const result = await searchAlibaba(baseOptions);
    expect(result.total).toBe(3);
    expect(result.results).toHaveLength(3);
    expect(result.results[0].title).toContain('Acme');
  });

  it('applies price filters for Alibaba', async () => {
    const result = await searchAlibaba({ ...baseOptions, minPrice: 3 });
    expect(result.total).toBe(1);
    expect(result.results[0].price).toBeGreaterThanOrEqual(3);
  });

  it('returns deterministic mock results for Lazada', async () => {
    const result = await searchLazada(baseOptions);
    expect(result.total).toBe(3);
    expect(result.results).toHaveLength(3);
    expect(result.results[0].marketplace).toBe('lazada');
  });

  it('applies quantity filters for Lazada', async () => {
    const result = await searchLazada({ ...baseOptions, maxQty: 60 });
    expect(result.total).toBe(2);
    expect(result.results.every((listing) => (listing.quantity ?? 0) <= 60)).toBe(true);
  });
});
