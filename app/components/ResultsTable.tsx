'use client';

import clsx from 'clsx';
import { Listing, SortOption } from '@/src/datasources/types';

interface ResultsTableProps {
  results: Listing[];
  isLoading: boolean;
  isValidating: boolean;
  error: Error | null;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}

const SORT_CONFIG: Record<string, { asc: SortOption; desc: SortOption }> = {
  title: { asc: 'title_asc', desc: 'title_desc' },
  price: { asc: 'price_asc', desc: 'price_desc' },
  quantity: { asc: 'qty_asc', desc: 'qty_desc' }
};

function getSortDirection(current: SortOption, column: keyof typeof SORT_CONFIG): 'asc' | 'desc' | null {
  const config = SORT_CONFIG[column];
  if (current === config.asc) return 'asc';
  if (current === config.desc) return 'desc';
  return null;
}

function nextSort(current: SortOption, column: keyof typeof SORT_CONFIG): SortOption {
  const config = SORT_CONFIG[column];
  const direction = getSortDirection(current, column);
  if (direction === 'asc') return config.desc;
  return config.asc;
}

function formatPrice(price: number | null, currency: string | null): string {
  if (price === null) {
    return '—';
  }
  if (currency) {
    return `${currency} ${price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  }
  return price.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function formatQuantity(value: number | null): string {
  if (value === null) {
    return '—';
  }
  return value.toLocaleString();
}

function directionToAria(direction: 'asc' | 'desc' | null): 'ascending' | 'descending' | 'none' {
  if (direction === 'asc') return 'ascending';
  if (direction === 'desc') return 'descending';
  return 'none';
}

export function ResultsTable({
  results,
  isLoading,
  isValidating,
  error,
  sort,
  onSortChange,
  page,
  pageCount,
  onPageChange,
  onRetry
}: ResultsTableProps) {
  const handleSort = (column: keyof typeof SORT_CONFIG) => {
    onSortChange(nextSort(sort, column));
  };

  const titleDirection = getSortDirection(sort, 'title');
  const priceDirection = getSortDirection(sort, 'price');
  const qtyDirection = getSortDirection(sort, 'quantity');

  if (error) {
    const message = (error as any)?.info?.message ?? 'Unable to load results.';
    const details = (error as any)?.info?.details;
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-rose-800">
        <p className="font-semibold">{message}</p>
        {details ? (
          <ul className="mt-2 list-disc pl-5 text-sm">
            {Array.isArray(details) &&
              details.map((item: any, index: number) => (
                <li key={index}>{item.message ?? JSON.stringify(item)}</li>
              ))}
          </ul>
        ) : null}
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-md bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!isLoading && results.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-slate-600">
        <p className="font-semibold">No results</p>
        <p className="mt-1 text-sm">Try adjusting your filters or searching a different brand.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr className="sticky top-0 z-10">
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600"
                aria-sort={directionToAria(titleDirection)}
              >
                <button type="button" onClick={() => handleSort('title')} className="flex items-center gap-2">
                  Title
                  <SortIndicator direction={titleDirection} />
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                Seller
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600"
                aria-sort={directionToAria(priceDirection)}
              >
                <button type="button" onClick={() => handleSort('price')} className="flex items-center gap-2">
                  Price
                  <SortIndicator direction={priceDirection} />
                </button>
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600"
                aria-sort={directionToAria(qtyDirection)}
              >
                <button type="button" onClick={() => handleSort('quantity')} className="flex items-center gap-2">
                  Quantity / MOQ
                  <SortIndicator direction={qtyDirection} />
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                Marketplace
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {isLoading
              ? Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index} className="animate-pulse">
                    <td className="px-4 py-4">
                      <div className="h-4 rounded bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 rounded bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 rounded bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 rounded bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-6 w-20 rounded-full bg-slate-200" />
                    </td>
                  </tr>
                ))
              : results.map((listing) => (
                  <tr key={listing.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4 text-sm font-medium text-primary-600">
                      <a href={listing.url} target="_blank" rel="noreferrer" className="hover:underline">
                        {listing.title}
                      </a>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-700">{listing.seller}</td>
                    <td className="px-4 py-4 text-sm text-slate-700">
                      {formatPrice(listing.price, listing.currency)}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-700">{formatQuantity(listing.quantity)}</td>
                    <td className="px-4 py-4">
                      <span
                        className={clsx(
                          'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
                          listing.marketplace === 'alibaba'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-blue-100 text-blue-700'
                        )}
                      >
                        {listing.marketplace === 'alibaba' ? 'Alibaba' : 'Lazada'}
                      </span>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
        <div>{isValidating ? 'Updating…' : `Page ${page} of ${Math.max(pageCount, 1)}`}</div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(page - 1, 1))}
            disabled={page <= 1}
            className="rounded-md border border-slate-300 px-3 py-1 font-medium disabled:cursor-not-allowed disabled:opacity-60"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(page + 1, Math.max(pageCount, 1)))}
            disabled={page >= pageCount}
            className="rounded-md border border-slate-300 px-3 py-1 font-medium disabled:cursor-not-allowed disabled:opacity-60"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

interface SortIndicatorProps {
  direction: 'asc' | 'desc' | null;
}

function SortIndicator({ direction }: SortIndicatorProps) {
  return (
    <span aria-hidden="true" className="text-xs text-slate-500">
      {direction === 'asc' ? '▲' : direction === 'desc' ? '▼' : '↕'}
    </span>
  );
}
