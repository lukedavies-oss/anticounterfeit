'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { Marketplace } from '@/src/datasources/types';

export interface SearchFormValues {
  brand: string;
  marketplaces: Marketplace[];
  minPrice: string;
  maxPrice: string;
  minQty: string;
  maxQty: string;
  wordBoundary: boolean;
}

interface SearchFormProps {
  initialValues: SearchFormValues;
  defaultValues: SearchFormValues;
  onSearch: (values: SearchFormValues) => void;
  onReset: () => void;
  isLoading: boolean;
}

const MARKETPLACE_OPTIONS: { label: string; value: Marketplace }[] = [
  { label: 'Alibaba', value: 'alibaba' },
  { label: 'Lazada', value: 'lazada' }
];

export function SearchForm({ initialValues, defaultValues, onSearch, onReset, isLoading }: SearchFormProps) {
  const [values, setValues] = useState<SearchFormValues>(initialValues);
  const valuesRef = useRef(values);

  const initialKey = useMemo(() => JSON.stringify(initialValues), [initialValues]);

  useEffect(() => {
    setValues(initialValues);
  }, [initialKey]);

  useEffect(() => {
    valuesRef.current = values;
  }, [values]);

  useEffect(() => {
    if (!values.brand.trim()) {
      return;
    }
    const timeout = setTimeout(() => {
      onSearch(valuesRef.current);
    }, 400);

    return () => clearTimeout(timeout);
  }, [values.brand, onSearch]);

  const updateField = (field: keyof SearchFormValues, value: string | boolean) => {
    setValues((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const toggleMarketplace = (marketplace: Marketplace) => {
    setValues((prev) => {
      const isSelected = prev.marketplaces.includes(marketplace);
      if (isSelected) {
        const filtered = prev.marketplaces.filter((m) => m !== marketplace);
        return {
          ...prev,
          marketplaces: filtered.length > 0 ? filtered : prev.marketplaces
        };
      }
      return {
        ...prev,
        marketplaces: [...prev.marketplaces, marketplace]
      };
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!values.brand.trim()) {
      return;
    }
    onSearch(values);
  };

  const handleReset = () => {
    setValues(defaultValues);
    onReset();
  };

  const isSearchDisabled = !values.brand.trim();

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200"
      aria-label="Brand search filters"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">Brand</span>
          <input
            type="text"
            name="brand"
            value={values.brand}
            onChange={(event) => updateField('brand', event.target.value)}
            placeholder="Enter brand name"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base shadow-sm focus:border-primary-500"
          />
          <span className="text-xs text-slate-500">Results update automatically after a short pause.</span>
        </label>
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium text-slate-700">Marketplaces</legend>
          <div className="flex flex-wrap gap-3">
            {MARKETPLACE_OPTIONS.map((option) => {
              const checked = values.marketplaces.includes(option.value);
              return (
                <label key={option.value} className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMarketplace(option.value)}
                    className="h-4 w-4 rounded border-slate-300 text-primary-600"
                    aria-label={`Toggle ${option.label}`}
                  />
                  {option.label}
                </label>
              );
            })}
          </div>
          <span className="text-xs text-slate-500">
            At least one marketplace must remain selected.
          </span>
        </fieldset>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-slate-700">Min Price</span>
          <input
            type="number"
            inputMode="decimal"
            value={values.minPrice}
            onChange={(event) => updateField('minPrice', event.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2"
            placeholder="0"
            min={0}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-slate-700">Max Price</span>
          <input
            type="number"
            inputMode="decimal"
            value={values.maxPrice}
            onChange={(event) => updateField('maxPrice', event.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2"
            placeholder="No limit"
            min={0}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-slate-700">Min Quantity / MOQ</span>
          <input
            type="number"
            inputMode="numeric"
            value={values.minQty}
            onChange={(event) => updateField('minQty', event.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2"
            placeholder="0"
            min={0}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-slate-700">Max Quantity / MOQ</span>
          <input
            type="number"
            inputMode="numeric"
            value={values.maxQty}
            onChange={(event) => updateField('maxQty', event.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2"
            placeholder="No limit"
            min={0}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={values.wordBoundary}
            onChange={(event) => updateField('wordBoundary', event.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-primary-600"
          />
          Match whole words only
        </label>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSearchDisabled || isLoading}
          className={clsx(
            'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold text-white shadow-sm transition',
            isSearchDisabled || isLoading
              ? 'bg-primary-300 cursor-not-allowed'
              : 'bg-primary-600 hover:bg-primary-700'
          )}
        >
          {isLoading ? 'Searching…' : 'Search'}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
