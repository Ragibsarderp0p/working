
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Product } from '@/lib/types';
import { useCart } from '@/context/cart-context';
import { useWishlist } from '@/context/wishlist-context';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
  };
  
  const handleToggleWishlist = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  }

  return (
    <div className="group relative overflow-hidden rounded-lg border transition-all duration-300 ease-in-out hover:shadow-lg">
      <Link href={`/products/${product.id}`} className="block overflow-hidden aspect-[4/5] relative">
        <Image
          src={product.images[0].src}
          alt={product.images[0].alt}
          fill
          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          {...(product.images[0]['data-ai-hint'] && {'data-ai-hint': product.images[0]['data-ai-hint']})}
        />
      </Link>
      <Button
          size="icon"
          variant="secondary"
          className="absolute right-3 top-3 z-20 h-9 w-9 rounded-full bg-background/60 backdrop-blur-sm transition-all hover:bg-background"
          onClick={handleToggleWishlist}
        >
          <Heart className={cn("h-5 w-5", isInWishlist(product.id) ? 'fill-primary text-primary' : 'text-primary/70')} />
        </Button>

      <div className="p-4 bg-background">
        <h3 className="font-semibold text-base text-foreground mb-1 truncate">
           <Link href={`/products/${product.id}`} className="hover:underline">
            {product.name}
            </Link>
        </h3>
        <p className="text-sm text-muted-foreground mb-3">৳{product.price.toFixed(2)}</p>
         <Button
            className="w-full relative z-20"
            variant="outline"
            onClick={handleAddToCart}
          >
            <ShoppingBag className="mr-2 h-4 w-4" /> Add to Cart
          </Button>
      </div>
    </div>
  );
}
