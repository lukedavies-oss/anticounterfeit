import { beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/search/route';
import { resetRateLimits, consumeToken } from '@/src/lib/rateLimit';

const BASE_URL = 'http://localhost/api/search';

describe('GET /api/search', () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it('returns combined results and totals', async () => {
    const request = new NextRequest(`${BASE_URL}?brand=Acme&marketplaces=alibaba,lazada`, {
      headers: { 'x-forwarded-for': '1.2.3.4' }
    });
    const response = await GET(request);
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.totals.alibaba).toBeGreaterThan(0);
    expect(json.totals.lazada).toBeGreaterThan(0);
    expect(Array.isArray(json.results)).toBe(true);
    expect(json.page).toBe(1);
  });

  it('validates parameters and returns 400 for missing brand', async () => {
    const request = new NextRequest(BASE_URL, { headers: { 'x-forwarded-for': '5.6.7.8' } });
    const response = await GET(request);
    expect(response.status).toBe(400);
    const json = await response.json();
    expect(json.code).toBe('INVALID_PARAMS');
  });

  it('applies rate limiting', async () => {
    const ip = '9.9.9.9';
    for (let i = 0; i < 60; i += 1) {
      consumeToken(ip);
    }
    const request = new NextRequest(`${BASE_URL}?brand=Acme`, { headers: { 'x-forwarded-for': ip } });
    const response = await GET(request);
    expect(response.status).toBe(429);
    const json = await response.json();
    expect(json.code).toBe('RATE_LIMITED');
  });
});
