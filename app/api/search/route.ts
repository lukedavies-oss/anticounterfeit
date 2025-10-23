import { NextRequest, NextResponse } from 'next/server';
import { searchAlibaba } from '@/src/datasources/AlibabaAdapter';
import { searchLazada } from '@/src/datasources/LazadaAdapter';
import { Listing, Marketplace, SearchResponse } from '@/src/datasources/types';
import { consumeToken } from '@/src/lib/rateLimit';
import { clampFilters, searchParamsSchema } from '@/src/lib/validation';
import { sortListings } from '@/src/lib/normalizers';

function getClientKey(request: NextRequest): string {
  const header = request.headers.get('x-forwarded-for');
  if (header) {
    return header.split(',')[0]?.trim() ?? 'unknown';
  }
  return request.ip ?? 'unknown';
}

function handleValidationError(error: unknown) {
  if (error && typeof error === 'object' && 'issues' in (error as any)) {
    const { issues } = error as { issues: Array<{ path: (string | number)[]; message: string }> };
    return issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }));
  }
  return [{ path: 'unknown', message: 'Invalid query parameters' }];
}

export async function GET(request: NextRequest) {
  const rateKey = getClientKey(request);
  const rate = consumeToken(rateKey);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please try again later.',
        retryAfter: rate.retryAfter
      },
      {
        status: 429,
        headers: rate.retryAfter
          ? { 'Retry-After': Math.ceil(rate.retryAfter / 1000).toString() }
          : undefined
      }
    );
  }

  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = searchParamsSchema.safeParse(params);

  if (!parsed.success) {
    return NextResponse.json(
      {
        code: 'INVALID_PARAMS',
        message: 'Unable to process search parameters.',
        details: handleValidationError(parsed.error)
      },
      { status: 400 }
    );
  }

  const options = clampFilters(parsed.data);

  const totals: SearchResponse['totals'] = { alibaba: 0, lazada: 0 };
  const aggregated: Listing[] = [];
  const tasks: Promise<void>[] = [];

  const runAdapter = (marketplace: Marketplace, fn: typeof searchAlibaba | typeof searchLazada) => {
    tasks.push(
      fn(options)
        .then((result) => {
          totals[marketplace] = result.total;
          aggregated.push(...result.results);
        })
        .catch((error) => {
          console.error(`${marketplace} adapter error`, error);
          totals[marketplace] = 0;
        })
    );
  };

  if (options.marketplaces.includes('alibaba')) {
    runAdapter('alibaba', searchAlibaba);
  }

  if (options.marketplaces.includes('lazada')) {
    runAdapter('lazada', searchLazada);
  }

  await Promise.all(tasks);

  const sorted = sortListings(aggregated, options.sort);
  const start = (options.page - 1) * options.pageSize;
  const paginated = sorted.slice(start, start + options.pageSize);

  const response: SearchResponse = {
    totals,
    page: options.page,
    pageSize: options.pageSize,
    results: paginated
  };

  return NextResponse.json(response);
}
