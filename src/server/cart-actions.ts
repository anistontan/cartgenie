'use server';

import { revalidatePath } from 'next/cache';
import { getCart, setCart, addToCart as addToCartUtil, removeFromCart as removeFromCartUtil, updateQuantity as updateQuantityUtil, clearCart } from '@/lib/cart';
import type { CartItem } from '@/types/cart';

export async function addToCartAction(item: CartItem, shopId: string, shopHandle: string) {
  const cart = getCart();
  const updatedCart = addToCartUtil(cart, item, shopId, shopHandle);
  setCart(updatedCart);
  revalidatePath(`/${shopHandle}`);
  return { success: true, itemCount: updatedCart.items.reduce((sum, i) => sum + i.quantity, 0) };
}

export async function removeFromCartAction(productId: string, variantId?: string) {
  const cart = getCart();
  if (!cart) return { success: false };
  
  const updatedCart = removeFromCartUtil(cart, productId, variantId);
  setCart(updatedCart);
  revalidatePath(`/${cart.shopHandle}/cart`);
  return { success: true };
}

export async function updateQuantityAction(productId: string, quantity: number, variantId?: string) {
  const cart = getCart();
  if (!cart) return { success: false };
  
  const updatedCart = updateQuantityUtil(cart, productId, quantity, variantId);
  setCart(updatedCart);
  revalidatePath(`/${cart.shopHandle}/cart`);
  return { success: true };
}

export async function clearCartAction() {
  clearCart();
  return { success: true };
}

