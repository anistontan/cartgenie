import { z } from 'zod';

export const createShopSchema = z.object({
  handle: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(80),
  currency: z.string().length(3),
  locale: z.string().min(2).max(10),
});

export const createProductSchema = z.object({
  shopId: z.string().cuid(),
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(5000),
  priceCents: z.number().int().nonnegative(),
  currency: z.string().length(3),
  status: z.enum(['draft', 'active']).default('draft'),
  skuBase: z.string().optional(),
});

export const cartItemSchema = z.object({
  productId: z.string().cuid(),
  variantId: z.string().cuid().optional(),
  qty: z.number().int().positive().max(20),
});

export const cartSchema = z.object({
  shopId: z.string().cuid(),
  items: z.array(cartItemSchema).min(1).max(50),
});

export type CreateShopInput = z.infer<typeof createShopSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;

