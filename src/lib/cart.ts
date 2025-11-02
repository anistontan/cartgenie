import { cookies } from 'next/headers';
import type { Cart, CartItem } from '@/types/cart';

const CART_COOKIE_NAME = 'cartgenie_cart';
const CART_MAX_AGE = 7 * 24 * 60 * 60; // 7 days

export function getCart(): Cart | null {
  const cookieStore = cookies();
  const cartCookie = cookieStore.get(CART_COOKIE_NAME);
  if (!cartCookie) return null;
  
  try {
    return JSON.parse(cartCookie.value) as Cart;
  } catch {
    return null;
  }
}

export function setCart(cart: Cart): void {
  const cookieStore = cookies();
  cookieStore.set(CART_COOKIE_NAME, JSON.stringify(cart), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: CART_MAX_AGE,
    path: '/',
  });
}

export function clearCart(): void {
  const cookieStore = cookies();
  cookieStore.delete(CART_COOKIE_NAME);
}

export function addToCart(cart: Cart | null, item: CartItem, shopId: string, shopHandle: string): Cart {
  if (!cart || cart.shopId !== shopId) {
    // Create new cart if none exists or switching shops
    return {
      shopId,
      shopHandle,
      items: [item],
    };
  }

  // Check if item already in cart
  const existingIndex = cart.items.findIndex(
    (i) => i.productId === item.productId && i.variantId === item.variantId
  );

  if (existingIndex >= 0) {
    // Update quantity
    cart.items[existingIndex].quantity += item.quantity;
  } else {
    // Add new item
    cart.items.push(item);
  }

  return cart;
}

export function removeFromCart(cart: Cart, productId: string, variantId?: string): Cart {
  return {
    ...cart,
    items: cart.items.filter(
      (i) => !(i.productId === productId && i.variantId === variantId)
    ),
  };
}

export function updateQuantity(
  cart: Cart,
  productId: string,
  quantity: number,
  variantId?: string
): Cart {
  return {
    ...cart,
    items: cart.items.map((i) =>
      i.productId === productId && i.variantId === variantId
        ? { ...i, quantity: Math.max(1, quantity) }
        : i
    ),
  };
}

export function getCartTotal(cart: Cart): number {
  return cart.items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
}

export function getCartItemCount(cart: Cart): number {
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
}

