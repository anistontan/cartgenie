'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getCartItemCountClient } from '@/lib/cart-client';

interface CartIconProps {
  shopHandle: string;
  shopId: string;
  primaryColor?: string;
}

export function CartIcon({ shopHandle, shopId, primaryColor = '#111827' }: CartIconProps) {
  const [itemCount, setItemCount] = useState(0);

  useEffect(() => {
    // Initial load
    updateCartCount();

    // Listen for custom cart update events
    const handleCartUpdate = () => {
      updateCartCount();
    };

    window.addEventListener('cartUpdated', handleCartUpdate);

    // Also check on visibility change (when user returns to tab)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        updateCartCount();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [shopId]);

  const updateCartCount = () => {
    const count = getCartItemCountClient();
    setItemCount(count);
  };

  return (
    <Link
      href={`/${shopHandle}/cart`}
      className="relative flex items-center gap-2 px-4 py-2 rounded-lg hover:opacity-80 transition"
      style={{ 
        backgroundColor: primaryColor, 
        color: '#ffffff',
        borderRadius: 'var(--radius, 0.5rem)'
      }}
    >
      <svg
        className="w-6 h-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
      {itemCount > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
          {itemCount}
        </span>
      )}
      
      <span className="hidden sm:inline">Cart</span>
    </Link>
  );
}


