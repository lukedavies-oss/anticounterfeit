'use client';

import { useCallback, useMemo } from 'react';
import useSWR from 'swr';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Marketplace, SearchResponse, SortOption } from '@/src/datasources/types';
import { SearchForm, SearchFormValues } from './components/SearchForm';
import { MarketplaceTotals } from './components/MarketplaceTotals';
import { ResultsTable } from './components/ResultsTable';

const DEFAULT_MARKETPLACES: Marketplace[] = ['alibaba', 'lazada'];
const DEFAULT_SORT: SortOption = 'title_asc';
const DEFAULT_FORM_VALUES: SearchFormValues = {
  brand: '',
  marketplaces: DEFAULT_MARKETPLACES,
  minPrice: '',
  maxPrice: '',
  minQty: '',
  maxQty: '',
  wordBoundary: true
};

interface QueryState extends SearchFormValues {
  page: number;
  sort: SortOption;
}

const fetcher = async (url: string): Promise<SearchResponse> => {
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data?.message ?? 'Failed to fetch results');
    (error as any).info = data;
    throw error;
  }
  return data;
};

function serializeState(state: QueryState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.brand.trim()) {
    params.set('brand', state.brand.trim());
  }
  if (state.marketplaces.length && state.marketplaces.length < DEFAULT_MARKETPLACES.length) {
    const ordered = DEFAULT_MARKETPLACES.filter((marketplace) => state.marketplaces.includes(marketplace));
    params.set('marketplaces', ordered.join(','));
  }
  if (state.minPrice) {
    params.set('minPrice', state.minPrice);
  }
  if (state.maxPrice) {
    params.set('maxPrice', state.maxPrice);
  }
  if (state.minQty) {
    params.set('minQty', state.minQty);
  }
  if (state.maxQty) {
    params.set('maxQty', state.maxQty);
  }
  if (state.page > 1) {
    params.set('page', state.page.toString());
  }
  if (state.sort !== DEFAULT_SORT) {
    params.set('sort', state.sort);
  }
  if (!state.wordBoundary) {
    params.set('wordBoundary', 'false');
  }
  return params;
}

function sanitizeMarketplaces(value: string | null): Marketplace[] {
  if (!value) {
    return DEFAULT_MARKETPLACES;
  }
  const parsed = value
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry): entry is Marketplace => entry === 'alibaba' || entry === 'lazada');
  const unique = Array.from(new Set(parsed));
  return unique.length ? (unique as Marketplace[]) : DEFAULT_MARKETPLACES;
}

function toCsvValue(value: string | number | null): string {
  if (value === null || value === undefined) {
    return '""';
  }
  const stringValue = String(value).replace(/"/g, '""');
  return `"${stringValue}"`;
}

export default function HomePage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const state = useMemo<QueryState>(() => {
    const brand = searchParams.get('brand') ?? '';
    const marketplaces = sanitizeMarketplaces(searchParams.get('marketplaces'));
    const minPrice = searchParams.get('minPrice') ?? '';
    const maxPrice = searchParams.get('maxPrice') ?? '';
    const minQty = searchParams.get('minQty') ?? '';
    const maxQty = searchParams.get('maxQty') ?? '';
    const page = Math.max(parseInt(searchParams.get('page') ?? '1', 10) || 1, 1);
    const sortParam = searchParams.get('sort') as SortOption | null;
    const sort = sortParam && ['price_asc', 'price_desc', 'qty_asc', 'qty_desc', 'title_asc', 'title_desc'].includes(sortParam)
      ? sortParam
      : DEFAULT_SORT;
    const wordBoundaryParam = searchParams.get('wordBoundary');
    const wordBoundary = wordBoundaryParam === null ? true : wordBoundaryParam !== 'false';

    return {
      brand,
      marketplaces,
      minPrice,
      maxPrice,
      minQty,
      maxQty,
      page,
      sort,
      wordBoundary
    };
  }, [searchParams]);

  const queryKey = useMemo(() => {
    if (!state.brand.trim()) {
      return null;
    }
    const params = serializeState(state);
    return `/api/search?${params.toString()}`;
  }, [state]);

  const { data, error, isLoading, isValidating, mutate } = useSWR<SearchResponse>(queryKey, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 1000
  });

  const selectedMarketplaces = state.marketplaces;
  const results = data?.results ?? [];
  const totals = data?.totals ?? null;
  const pageSize = data?.pageSize ?? 25;
  const totalSelectedResults = selectedMarketplaces.reduce(
    (count, marketplace) => count + (totals ? totals[marketplace] ?? 0 : 0),
    0
  );
  const pageCount = Math.max(1, Math.ceil(totalSelectedResults / pageSize));

  const updateState = useCallback(
    (updates: Partial<QueryState>) => {
      const next: QueryState = {
        ...state,
        ...updates
      };

      if (!next.brand.trim()) {
        router.push(pathname);
        return;
      }

      const params = serializeState(next);
      const query = params.toString();
      const target = query ? `${pathname}?${query}` : pathname;
      router.push(target);
    },
    [pathname, router, state]
  );

  const handleSearch = useCallback(
    (values: SearchFormValues) => {
      updateState({
        brand: values.brand,
        marketplaces: values.marketplaces,
        minPrice: values.minPrice,
        maxPrice: values.maxPrice,
        minQty: values.minQty,
        maxQty: values.maxQty,
        wordBoundary: values.wordBoundary,
        page: 1
      });
    },
    [updateState]
  );

  const handleReset = useCallback(() => {
    router.push(pathname);
  }, [pathname, router]);

  const handlePageChange = useCallback(
    (page: number) => {
      updateState({ page });
    },
    [updateState]
  );

  const handleSortChange = useCallback(
    (sort: SortOption) => {
      updateState({ sort, page: 1 });
    },
    [updateState]
  );

  const handleExportCsv = useCallback(() => {
    if (!results.length) {
      return;
    }
    const headers = ['Title', 'Seller', 'Price', 'Quantity', 'Marketplace', 'URL'];
    const rows = results.map((listing) => [
      toCsvValue(listing.title),
      toCsvValue(listing.seller),
      toCsvValue(listing.price ?? ''),
      toCsvValue(listing.quantity ?? ''),
      toCsvValue(listing.marketplace),
      toCsvValue(listing.url)
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `brand-results-page-${state.page}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [results, state.page]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-slate-900">Brand Search &amp; Count</h1>
        <p className="text-slate-600">
          Enter a brand name to compare listing counts across Alibaba and Lazada. Adjust filters to refine
          pricing and quantity thresholds, and download the current page as CSV when needed.
        </p>
      </div>

      <SearchForm
        initialValues={{
          brand: state.brand,
          marketplaces: state.marketplaces,
          minPrice: state.minPrice,
          maxPrice: state.maxPrice,
          minQty: state.minQty,
          maxQty: state.maxQty,
          wordBoundary: state.wordBoundary
        }}
        defaultValues={DEFAULT_FORM_VALUES}
        onSearch={handleSearch}
        onReset={handleReset}
        isLoading={Boolean(isLoading && queryKey)}
      />

      {state.brand.trim() ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <MarketplaceTotals
              totals={totals}
              selectedMarketplaces={selectedMarketplaces}
              isLoading={Boolean(isLoading)}
            />
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!results.length}
              className="inline-flex items-center rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Export CSV
            </button>
          </div>

          <ResultsTable
            results={results}
            isLoading={Boolean(isLoading)}
            isValidating={isValidating}
            error={error as Error | null}
            sort={state.sort}
            onSortChange={handleSortChange}
            page={state.page}
            pageCount={pageCount}
            onPageChange={handlePageChange}
            onRetry={() => mutate()}
          />
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Enter a brand to begin searching authorised marketplace data sources.
        </div>
      )}
    </div>
  );
}
