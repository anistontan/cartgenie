'use client';

import { useState, useEffect } from 'react';
import { getCartClient, updateQuantityClient, removeFromCartClient, setCartClient } from '@/lib/cart-client';
import type { Cart } from '@/types/cart';
import Link from 'next/link';

interface CartDisplayProps {
  shopHandle: string;
  pageTitle?: string;
  checkoutButtonText?: string;
}

export function CartDisplay({ shopHandle, pageTitle = 'Shopping Cart', checkoutButtonText = 'Proceed to Checkout' }: CartDisplayProps) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load cart from browser cookies
    const loadCart = () => {
      const currentCart = getCartClient();
      console.log('[CartDisplay] Loading cart:', currentCart);
      setCart(currentCart);
      setIsLoading(false);
    };

    loadCart();

    // Also listen for cart updates
    const handleCartUpdate = () => {
      console.log('[CartDisplay] Cart updated, reloading...');
      const currentCart = getCartClient();
      setCart(currentCart);
    };

    window.addEventListener('cartUpdated', handleCartUpdate);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
    };
  }, []);

  const handleUpdateQuantity = (productId: string, quantity: number, variantId?: string) => {
    if (quantity < 1) return;
    if (!cart) return;
    
    const updatedCart = updateQuantityClient(cart, productId, quantity, variantId);
    setCartClient(updatedCart);
    setCart(updatedCart);
    
    // Notify cart icon to update
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const handleRemove = (productId: string, variantId?: string) => {
    if (!cart) return;
    
    const updatedCart = removeFromCartClient(cart, productId, variantId);
    setCartClient(updatedCart);
    setCart(updatedCart);
    
    // Notify cart icon to update
    window.dispatchEvent(new Event('cartUpdated'));
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8">{pageTitle}</h1>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-center text-gray-500">Loading cart...</p>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-8">{pageTitle}</h1>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">Your cart is empty</p>
            <Link
              href={`/${shopHandle}`}
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const subtotal = cart.items.reduce((sum, item) => sum + (item.priceCents * item.quantity), 0);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-bold mb-8">{pageTitle}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => {
            console.log('[CartDisplay] Rendering item:', item);
            console.log('[CartDisplay] Item imageUrl:', item.imageUrl);
            return (
            <div key={`${item.productId}-${item.variantId || 'default'}`} className="bg-white rounded-lg shadow-md p-6 flex gap-4">
              {/* Product Image */}
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                />
              ) : (
                <div className="w-24 h-24 bg-gray-200 rounded-lg flex-shrink-0 flex items-center justify-center text-gray-400 text-xs">
                  No Image
                </div>
              )}

              {/* Product Info */}
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{item.title}</h3>
                {item.variantTitle && (
                  <p className="text-sm text-gray-600">{item.variantTitle}</p>
                )}
                <p className="text-gray-900 font-medium mt-2">
                  ${(item.priceCents / 100).toFixed(2)}
                </p>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3 mt-4">
                  <button
                    onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1, item.variantId)}
                    className="w-8 h-8 rounded border border-gray-300 hover:bg-gray-100 flex items-center justify-center"
                    disabled={item.quantity <= 1}
                  >
                    −
                  </button>
                  <span className="w-12 text-center font-medium">{item.quantity}</span>
                  <button
                    onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1, item.variantId)}
                    className="w-8 h-8 rounded border border-gray-300 hover:bg-gray-100 flex items-center justify-center"
                  >
                    +
                  </button>

                  <button
                    onClick={() => handleRemove(item.productId, item.variantId)}
                    className="ml-auto text-red-600 hover:text-red-700 text-sm font-medium"
                  >
                    Remove
                  </button>
                </div>
              </div>

              {/* Line Total */}
              <div className="text-right">
                <p className="font-bold text-lg">
                  ${((item.priceCents * item.quantity) / 100).toFixed(2)}
                </p>
              </div>
            </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            
            <div className="space-y-2 mb-4 pb-4 border-b">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">${(subtotal / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Items</span>
                <span className="font-medium">{cart.items.reduce((sum, i) => sum + i.quantity, 0)}</span>
              </div>
            </div>

            <div className="flex justify-between text-lg font-bold mb-6">
              <span>Total</span>
              <span>${(subtotal / 100).toFixed(2)}</span>
            </div>

            <Link
              href={`/${shopHandle}/checkout`}
              className="block w-full bg-blue-600 text-white text-center py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              {checkoutButtonText}
            </Link>

            <Link
              href={`/${shopHandle}`}
              className="block w-full text-center text-blue-600 hover:underline mt-4"
            >
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

