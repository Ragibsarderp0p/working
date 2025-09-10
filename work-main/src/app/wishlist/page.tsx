
export const runtime = "edge";

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';

import { useWishlist } from '@/context/wishlist-context';
import { useCart } from '@/context/cart-context';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function WishlistPage() {
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (product: any) => {
    addToCart(product);
    toggleWishlist(product);
  };

  return (
    <div className="container mx-auto animate-fade-in px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold md:text-4xl">My Wishlist</h1>
        <p className="mt-2 text-muted-foreground">Your collection of coveted treasures.</p>
      </div>

      {wishlist.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {wishlist.map(item => (
            <Card key={item.id} className="group relative overflow-hidden rounded-lg">
              <Link href={`/products/${item.id}`} className="block">
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  <Image
                    src={item.images[0].src}
                    alt={item.images[0].alt}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    {...(item.images[0]['data-ai-hint'] && {'data-ai-hint': item.images[0]['data-ai-hint']})}
                  />
                </div>
              </Link>
              <div className="p-4">
                <h3 className="font-semibold">{item.name}</h3>
                <p className="font-bold text-primary">৳{item.price.toFixed(2)}</p>
              </div>
              <div className="flex border-t">
                <Button
                  variant="ghost"
                  className="flex-1 rounded-none rounded-bl-lg"
                  onClick={() => toggleWishlist(item)}
                >
                  <Trash2 className="mr-2 h-4 w-4" /> Remove
                </Button>
                <div className="w-px bg-border" />
                <Button
                  variant="ghost"
                  className="flex-1 rounded-none rounded-br-lg"
                  onClick={() => handleMoveToCart(item)}
                >
                  <ShoppingBag className="mr-2 h-4 w-4" /> Move to Cart
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="py-24 text-center">
          <Heart className="mx-auto h-16 w-16 text-muted-foreground/50" />
          <h2 className="mt-4 text-2xl font-semibold">Your Wishlist is Empty</h2>
          <p className="mt-2 text-muted-foreground">
            Looks like you haven't added anything yet.
          </p>
          <Button asChild className="mt-6">
            <Link href="/#products">Start Exploring</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
