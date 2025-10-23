import { Listing, SearchOptions, SortOption } from '../datasources/types';
import { matchBrand } from './brandMatch';

export function ensureBrandMatch(listings: Listing[], brand: string, wordBoundary: boolean): Listing[] {
  return listings.map((listing) => ({
    ...listing,
    brandMatched:
      listing.brandMatched ||
      matchBrand(listing.title, brand, { wordBoundary }) ||
      matchBrand(listing.seller, brand, { wordBoundary })
  }));
}

export function filterListings(listings: Listing[], options: SearchOptions): Listing[] {
  const { minPrice, maxPrice, minQty, maxQty, brand, wordBoundary } = options;
  return ensureBrandMatch(listings, brand, wordBoundary).filter((listing) => {
    if (!listing.brandMatched) {
      return false;
    }
    if (minPrice !== undefined && listing.price !== null && listing.price < minPrice) {
      return false;
    }
    if (maxPrice !== undefined && listing.price !== null && listing.price > maxPrice) {
      return false;
    }
    if (minQty !== undefined && listing.quantity !== null && listing.quantity < minQty) {
      return false;
    }
    if (maxQty !== undefined && listing.quantity !== null && listing.quantity > maxQty) {
      return false;
    }
    return true;
  });
}

export function sortListings(listings: Listing[], sort: SortOption): Listing[] {
  const sorted = [...listings];
  const compareNumber = (a: number | null, b: number | null, direction: 'asc' | 'desc') => {
    if (a === null && b === null) return 0;
    if (a === null) return 1;
    if (b === null) return -1;
    return direction === 'asc' ? a - b : b - a;
  };

  sorted.sort((a, b) => {
    switch (sort) {
      case 'price_asc':
        return compareNumber(a.price, b.price, 'asc');
      case 'price_desc':
        return compareNumber(a.price, b.price, 'desc');
      case 'qty_asc':
        return compareNumber(a.quantity, b.quantity, 'asc');
      case 'qty_desc':
        return compareNumber(a.quantity, b.quantity, 'desc');
      case 'title_desc':
        return b.title.localeCompare(a.title);
      case 'title_asc':
      default:
        return a.title.localeCompare(b.title);
    }
  });

  return sorted;
}
