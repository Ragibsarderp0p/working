
'use client';

import { useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';

const CITIES = ['Dhaka', 'Chittagong', 'New York', 'London', 'Tokyo', 'Sydney', 'Dubai'];

export function PurchaseNotification({ productName }: { productName: string }) {
  const [isVisible, setIsVisible] = useState(false);
  const [city, setCity] = useState('');

  useEffect(() => {
    const showRandomNotification = () => {
      // Show a notification between 5 and 15 seconds after component mounts
      const showTimeout = setTimeout(() => {
        setCity(CITIES[Math.floor(Math.random() * CITIES.length)]);
        setIsVisible(true);

        // Hide it after 6 seconds
        const hideTimeout = setTimeout(() => {
          setIsVisible(false);
        }, 6000);

        return () => clearTimeout(hideTimeout);
      }, 5000 + Math.random() * 10000);

      return () => clearTimeout(showTimeout);
    };

    const clearTimers = showRandomNotification();

    return clearTimers;
  }, [productName]); // Rerun effect if product changes

  return (
    <div
      className={cn(
        'fixed bottom-5 left-5 z-50 flex items-center gap-4 rounded-lg bg-background p-4 shadow-lg border transition-transform duration-500 ease-in-out',
        isVisible ? 'translate-x-0' : '-translate-x-[calc(100%+2.5rem)]'
      )}
    >
      <div className="flex-shrink-0 rounded-full bg-primary/10 p-3 text-primary">
        <ShoppingCart className="h-6 w-6" />
      </div>
      <div>
        <p className="font-semibold text-sm">Someone in {city} just purchased this!</p>
        <p className="text-muted-foreground text-sm truncate">{productName}</p>
      </div>
    </div>
  );
}
