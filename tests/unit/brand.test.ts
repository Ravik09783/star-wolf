import { describe, expect, it } from 'vitest';
import { BRAND_NAME, brandName } from '@/lib/brand';

describe('brandName', () => {
  it('uses the saved name', () => {
    expect(brandName('Star Wolf Garments')).toBe('Star Wolf Garments');
    expect(brandName('  Acme  ')).toBe('Acme');
  });
  it('falls back to the emblem brand while settings hold the placeholder', () => {
    expect(BRAND_NAME).toBe('Star Wolf');
    expect(brandName('Your Brand')).toBe(BRAND_NAME);
    expect(brandName('Anything', true)).toBe(BRAND_NAME);
    expect(brandName('')).toBe(BRAND_NAME);
    expect(brandName(null)).toBe(BRAND_NAME);
    expect(brandName(undefined)).toBe(BRAND_NAME);
  });
});
