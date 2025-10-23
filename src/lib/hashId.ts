import { createHash } from 'crypto';

export function hashListingId(marketplace: string, url: string): string {
  return createHash('sha256').update(`${marketplace}:${url}`).digest('hex');
}
