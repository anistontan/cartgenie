// Client-side cart utilities (for use in 'use client' components)
import type { Cart, CartItem } from '@/types/cart';

const CART_COOKIE_NAME = 'cartgenie_cart';
const CART_STORAGE_KEY = 'cartgenie_cart'; // localStorage fallback

// Get cart from browser (tries localStorage first, then cookies)
export function getCartClient(): Cart | null {
  if (typeof window === 'undefined') return null;
  
  // Try localStorage first (more reliable)
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (stored) {
      const cart = JSON.parse(stored);
      console.log('[Cart] Cart loaded from localStorage:', cart);
      return cart;
    }
  } catch (error) {
    console.error('[Cart] Error reading from localStorage:', error);
  }
  
  // Fallback to cookies
  const cookieValue = document.cookie
    .split('; ')
    .find(row => row.startsWith(`${CART_COOKIE_NAME}=`));
  
  if (!cookieValue) {
    console.log('[Cart] No cart found in localStorage or cookies');
    return null;
  }
  
  try {
    const value = decodeURIComponent(cookieValue.split('=')[1]);
    const cart = JSON.parse(value);
    console.log('[Cart] Cart loaded from cookie:', cart);
    return cart;
  } catch (error) {
    console.error('[Cart] Error parsing cart cookie:', error);
    return null;
  }
}

// Set cart in browser cookies
export function setCartClient(cart: Cart | null): void {
  if (typeof window === 'undefined') return;
  
  if (!cart || cart.items.length === 0) {
    // Clear cart
    console.log('[Cart] Clearing cart cookie');
    document.cookie = `${CART_COOKIE_NAME}=; path=/; max-age=0`;
    return;
  }
  
  const value = encodeURIComponent(JSON.stringify(cart));
  // Set cookie for 7 days
  const maxAge = 7 * 24 * 60 * 60;
  
  // For localhost, don't set domain or secure flags
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  
  if (isLocalhost) {
    document.cookie = `${CART_COOKIE_NAME}=${value}; path=/; max-age=${maxAge}; samesite=lax`;
  } else {
    document.cookie = `${CART_COOKIE_NAME}=${value}; path=/; max-age=${maxAge}; samesite=lax; secure`;
  }
  
  console.log('[Cart] Cart saved to cookie:', cart);
  
  // Also save to localStorage (more reliable)
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    console.log('[Cart] ✅ Cart also saved to localStorage');
  } catch (error) {
    console.error('[Cart] Error saving to localStorage:', error);
  }
  
  // Verify cookie was set
  const verification = document.cookie.split('; ').find(row => row.startsWith(`${CART_COOKIE_NAME}=`));
  if (!verification) {
    console.warn('[Cart] ⚠️ Cookie was not set (using localStorage fallback)');
  } else {
    console.log('[Cart] ✅ Cookie also verified');
  }
}

// Add item to cart
export function addToCartClient(cart: Cart | null, item: CartItem, shopId: string, shopHandle: string): Cart {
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

// Remove item from cart
export function removeFromCartClient(cart: Cart, productId: string, variantId?: string): Cart {
  return {
    ...cart,
    items: cart.items.filter(
      (item) => !(item.productId === productId && item.variantId === variantId)
    ),
  };
}

// Update item quantity
export function updateQuantityClient(cart: Cart, productId: string, quantity: number, variantId?: string): Cart {
  return {
    ...cart,
    items: cart.items.map((item) =>
      item.productId === productId && item.variantId === variantId
        ? { ...item, quantity }
        : item
    ),
  };
}

// Clear entire cart
export function clearCartClient(): void {
  if (typeof window === 'undefined') return;
  document.cookie = `${CART_COOKIE_NAME}=; path=/; max-age=0`;
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
  } catch (error) {
    console.error('[Cart] Error clearing localStorage:', error);
  }
}

// Get cart item count
export function getCartItemCountClient(): number {
  const cart = getCartClient();
  if (!cart) return 0;
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
}

// Get cart total
export function getCartTotalClient(): number {
  const cart = getCartClient();
  if (!cart) return 0;
  return cart.items.reduce((sum, item) => sum + (item.priceCents * item.quantity), 0);
}

