import escapeStringRegexp from 'escape-string-regexp';

export interface BrandMatchOptions {
  wordBoundary?: boolean;
}

const cache = new Map<string, RegExp>();

function buildRegex(brand: string, { wordBoundary }: BrandMatchOptions): RegExp {
  const normalized = brand.trim();
  const key = `${normalized}|${wordBoundary ? 'wb' : 'nw'}`;
  const cached = cache.get(key);
  if (cached) {
    return cached;
  }

  const escaped = escapeStringRegexp(normalized);
  const pattern = wordBoundary ? `\\b${escaped}\\b` : escaped;
  const regex = new RegExp(pattern, 'i');
  cache.set(key, regex);
  return regex;
}

export function matchBrand(text: string | null | undefined, brand: string, options: BrandMatchOptions): boolean {
  if (!text || !brand.trim()) {
    return false;
  }

  const regex = buildRegex(brand, options);
  return regex.test(text);
}
