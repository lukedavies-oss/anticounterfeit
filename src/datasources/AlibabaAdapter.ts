import { SearchOptions, SearchResult } from './types';
import { filterListings, sortListings } from '../lib/normalizers';
import { hashListingId } from '../lib/hashId';
import { matchBrand } from '../lib/brandMatch';

interface RawAlibabaItem {
  title: string;
  url: string;
  seller: string;
  price: number | null;
  currency: string | null;
  quantity: number | null;
}

const MOCK_DATA: RawAlibabaItem[] = [
  {
    title: 'Acme Deluxe Widget 1000',
    url: 'https://www.alibaba.com/product-detail/acme-deluxe-widget-1000_1.html',
    seller: 'Acme Manufacturing Co.',
    price: 2.5,
    currency: 'USD',
    quantity: 500
  },
  {
    title: 'Acme Compact Widget',
    url: 'https://www.alibaba.com/product-detail/acme-compact-widget_2.html',
    seller: 'Shenzhen Acme Traders',
    price: 1.75,
    currency: 'USD',
    quantity: 1000
  },
  {
    title: 'Generic Replacement Parts',
    url: 'https://www.alibaba.com/product-detail/generic-replacement-parts_3.html',
    seller: 'Parts Hub',
    price: 0.75,
    currency: 'USD',
    quantity: 2000
  },
  {
    title: 'Acme Pro Widget Bundle',
    url: 'https://www.alibaba.com/product-detail/acme-pro-widget-bundle_4.html',
    seller: 'Acme Pro Stores',
    price: 3.2,
    currency: 'USD',
    quantity: 250
  },
  {
    title: 'Globex Premium Widget',
    url: 'https://www.alibaba.com/product-detail/globex-premium-widget_5.html',
    seller: 'Globex Trading',
    price: 4.1,
    currency: 'USD',
    quantity: 150
  }
];

function isApiConfigured(): boolean {
  return Boolean(process.env.ALIBABA_APP_KEY && process.env.ALIBABA_APP_SECRET);
}

async function mockSearch(options: SearchOptions): Promise<SearchResult> {
  const listings = MOCK_DATA.map((item) => ({
    id: hashListingId('alibaba', item.url),
    marketplace: 'alibaba' as const,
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
  // TODO: Implement integration with Alibaba's official API or approved partner SDK.
  // Reference documentation: https://open.alibaba.com/.
  // Use the credentials provided via ALIBABA_APP_KEY and ALIBABA_APP_SECRET to authenticate
  // requests. Ensure all requests comply with Alibaba's policies, and avoid scraping.
  console.warn('Alibaba API credentials detected but API integration is not yet implemented.');
  return mockSearch(options);
}

export async function searchAlibaba(options: SearchOptions): Promise<SearchResult> {
  if (isApiConfigured()) {
    return apiSearch(options);
  }
  return mockSearch(options);
}
