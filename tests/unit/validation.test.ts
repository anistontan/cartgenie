import { describe, it, expect } from 'vitest';
import { createShopSchema, cartSchema } from '@/lib/validation';

describe('validation schemas', () => {
  it('validates shop creation', () => {
    const parsed = createShopSchema.parse({
      handle: 'my-shop',
      name: 'My Shop',
      currency: 'USD',
      locale: 'en-US',
    });
    expect(parsed.handle).toBe('my-shop');
  });

  it('rejects bad cart', () => {
    expect(() => cartSchema.parse({ shopId: 'bad', items: [] })).toThrow();
  });
});

