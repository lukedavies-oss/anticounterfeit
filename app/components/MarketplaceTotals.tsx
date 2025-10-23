'use client';

import clsx from 'clsx';
import { Totals, Marketplace } from '@/src/datasources/types';

interface MarketplaceTotalsProps {
  totals: Totals | null;
  selectedMarketplaces: Marketplace[];
  isLoading: boolean;
}

const LABELS: Record<Marketplace, string> = {
  alibaba: 'Alibaba',
  lazada: 'Lazada'
};

export function MarketplaceTotals({ totals, selectedMarketplaces, isLoading }: MarketplaceTotalsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {selectedMarketplaces.map((marketplace) => {
        const total = totals?.[marketplace] ?? 0;
        return (
          <div
            key={marketplace}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            aria-live="polite"
          >
            <p className="text-sm font-medium text-slate-600">{LABELS[marketplace]}</p>
            <p className={clsx('text-2xl font-bold', isLoading ? 'animate-pulse text-slate-300' : 'text-primary-600')}>
              {isLoading ? '…' : total.toLocaleString()}
            </p>
          </div>
        );
      })}
    </div>
  );
}
