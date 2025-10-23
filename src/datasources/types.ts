export type Marketplace = 'alibaba' | 'lazada';

export type SortOption =
  | 'price_asc'
  | 'price_desc'
  | 'qty_asc'
  | 'qty_desc'
  | 'title_asc'
  | 'title_desc';

export interface SearchFilters {
  minPrice?: number;
  maxPrice?: number;
  minQty?: number;
  maxQty?: number;
}

export interface SearchOptions extends SearchFilters {
  brand: string;
  marketplaces: Marketplace[];
  page: number;
  pageSize: number;
  sort: SortOption;
  wordBoundary: boolean;
}

export interface Listing {
  id: string;
  marketplace: Marketplace;
  title: string;
  url: string;
  seller: string;
  price: number | null;
  currency: string | null;
  quantity: number | null;
  brandMatched: boolean;
}

export interface SearchResult {
  total: number;
  results: Listing[];
}

export interface Totals {
  alibaba: number;
  lazada: number;
}

export interface SearchResponse {
  totals: Totals;
  page: number;
  pageSize: number;
  results: Listing[];
}
