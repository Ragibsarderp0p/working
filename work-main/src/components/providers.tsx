
'use client';

import React, { ReactNode } from 'react';
import { CartProvider } from '@/context/cart-context';
import { WishlistProvider } from '@/context/wishlist-context';
import { AuthProvider } from '@/context/auth-context';
import { TrackingProvider } from '@/context/tracking-context';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <TrackingProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>{children}</WishlistProvider>
          </CartProvider>
        </AuthProvider>
    </TrackingProvider>
  );
}
