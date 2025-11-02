'use client';

import { useState } from 'react';
import { removeFromCartAction, updateQuantityAction } from '@/server/cart-actions';
import type { Cart } from '@/types/cart';

interface CartItemsProps {
  cart: Cart;
  shopHandle: string;
}

export function CartItems({ cart, shopHandle }: CartItemsProps) {
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());

  const handleUpdateQuantity = async (productId: string, quantity: number, variantId?: string) => {
    const key = `${productId}-${variantId || ''}`;
    setUpdatingItems((prev) => new Set(prev).add(key));
    
    await updateQuantityAction(productId, quantity, variantId);
    
    setUpdatingItems((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  };

  const handleRemove = async (productId: string, variantId?: string) => {
    const key = `${productId}-${variantId || ''}`;
    setUpdatingItems((prev) => new Set(prev).add(key));
    
    await removeFromCartAction(productId, variantId);
  };

  return (
    <div className="space-y-4">
      {cart.items.map((item) => {
        const key = `${item.productId}-${item.variantId || ''}`;
        const isUpdating = updatingItems.has(key);
        
        return (
          <div
            key={key}
            className={`border rounded-lg p-4 flex gap-4 ${isUpdating ? 'opacity-50' : ''}`}
          >
            {/* Product Image */}
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-24 h-24 object-cover rounded flex-shrink-0"
              />
            ) : (
              <div className="w-24 h-24 bg-gray-200 rounded flex-shrink-0 flex items-center justify-center text-gray-400 text-xs">
                No Image
              </div>
            )}

            <div className="flex-1">
              <a
                href={`/${shopHandle}/p/${item.slug}`}
                className="font-semibold hover:underline"
              >
                {item.title}
              </a>
              
              <p className="text-gray-600 mt-1">
                ${(item.priceCents / 100).toFixed(2)} {item.currency}
              </p>

              <div className="mt-3 flex items-center gap-4">
                {/* Quantity Controls */}
                <div className="flex items-center border rounded">
                  <button
                    onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1, item.variantId)}
                    disabled={isUpdating || item.quantity <= 1}
                    className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    −
                  </button>
                  <span className="px-4 py-1 border-x">{item.quantity}</span>
                  <button
                    onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1, item.variantId)}
                    disabled={isUpdating}
                    className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => handleRemove(item.productId, item.variantId)}
                  disabled={isUpdating}
                  className="text-sm text-red-600 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Remove
                </button>
              </div>
            </div>

            {/* Item Total */}
            <div className="text-right font-semibold">
              ${((item.priceCents * item.quantity) / 100).toFixed(2)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

