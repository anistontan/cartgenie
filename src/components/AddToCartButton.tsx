'use client';

import { useState } from 'react';
import { getCartClient, addToCartClient, setCartClient } from '@/lib/cart-client';
import type { CartItem } from '@/types/cart';

interface AddToCartButtonProps {
  product: {
    id: string;
    title: string;
    priceCents: number;
    currency: string;
    slug: string;
    imageUrl?: string;
  };
  shopId: string;
  shopHandle: string;
}

export function AddToCartButton({ product, shopId, shopHandle }: AddToCartButtonProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleAddToCart = () => {
    setIsAdding(true);
    
    const item: CartItem = {
      productId: product.id,
      title: product.title,
      priceCents: product.priceCents,
      currency: product.currency,
      quantity: 1,
      slug: product.slug,
      imageUrl: product.imageUrl, // Include image in cart item
    };

    console.log('[AddToCartButton] Adding item to cart:', item);
    console.log('[AddToCartButton] Product imageUrl:', product.imageUrl);

    // Get current cart from browser cookies
    const currentCart = getCartClient();
    
    // Add item to cart
    const updatedCart = addToCartClient(currentCart, item, shopId, shopHandle);
    
    console.log('[AddToCartButton] Updated cart:', updatedCart);
    
    // Save back to cookies
    setCartClient(updatedCart);
    
    // Dispatch custom event to update cart icon
    window.dispatchEvent(new Event('cartUpdated'));
    
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
    setIsAdding(false);
  };

  return (
    <button
      onClick={handleAddToCart}
      disabled={isAdding}
      className="mt-6 w-full bg-gray-900 text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
    >
      {isAdding ? 'Adding...' : showSuccess ? '✓ Added to Cart!' : 'Add to Cart'}
    </button>
  );
}

