import { SearchOptions, SearchResult } from './types';
import { filterListings, sortListings } from '../lib/normalizers';
import { hashListingId } from '../lib/hashId';
import { matchBrand } from '../lib/brandMatch';

interface RawLazadaItem {
  title: string;
  url: string;
  seller: string;
  price: number | null;
  currency: string | null;
  quantity: number | null;
}

const MOCK_DATA: RawLazadaItem[] = [
  {
    title: 'Acme Widget Starter Pack',
    url: 'https://www.lazada.sg/products/acme-widget-starter-pack_1.html',
    seller: 'Acme Official Store',
    price: 25.9,
    currency: 'SGD',
    quantity: 50
  },
  {
    title: 'Acme Widget Limited Edition',
    url: 'https://www.lazada.sg/products/acme-widget-limited-edition_2.html',
    seller: 'Acme Official Store',
    price: 32.5,
    currency: 'SGD',
    quantity: 20
  },
  {
    title: 'Budget Widget Combo',
    url: 'https://www.lazada.sg/products/budget-widget-combo_3.html',
    seller: 'Budget Gadgets',
    price: 15.0,
    currency: 'SGD',
    quantity: 80
  },
  {
    title: 'Acme Widget Refills',
    url: 'https://www.lazada.sg/products/acme-widget-refills_4.html',
    seller: 'Acme Accessories',
    price: 12.9,
    currency: 'SGD',
    quantity: 120
  }
];

function isApiConfigured(): boolean {
  return Boolean(process.env.LAZADA_APP_KEY && process.env.LAZADA_APP_SECRET);
}

async function mockSearch(options: SearchOptions): Promise<SearchResult> {
  const listings = MOCK_DATA.map((item) => ({
    id: hashListingId('lazada', item.url),
    marketplace: 'lazada' as const,
    title: item.title,
    url: item.url,
    seller: item.seller,
    price: item.price,
    currency: item.currency,
    quantity: item.quantity,
    brandMatched:
      matchBrand(item.title, options.brand, { wordBoundary: options.wordBoundary }) ||
      matchBrand(item.seller, options.brand, { wordBoundary: options.wordBoundary })
  }));

  const filtered = filterListings(listings, options);
  const total = filtered.length;
  const sorted = sortListings(filtered, options.sort);

  return { total, results: sorted };
}

async function apiSearch(options: SearchOptions): Promise<SearchResult> {
  // TODO: Integrate with Lazada Open Platform APIs for authorized sellers.
  // Documentation: https://open.lazada.com/.
  // Use LAZADA_APP_KEY and LAZADA_APP_SECRET for authentication and avoid scraping pages.
  console.warn('Lazada API credentials detected but API integration is not yet implemented.');
  return mockSearch(options);
}

export async function searchLazada(options: SearchOptions): Promise<SearchResult> {
  if (isApiConfigured()) {
    return apiSearch(options);
  }
  return mockSearch(options);
}
