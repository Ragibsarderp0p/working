
export const runtime = "edge";

'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Star, Minus, Plus, Heart } from 'lucide-react';
import { notFound, useParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { getProductById } from '@/lib/products';
import { Product } from '@/lib/types';
import { useCart } from '@/context/cart-context';
import { useWishlist } from '@/context/wishlist-context';
import { cn } from '@/lib/utils';
import { PurchaseNotification } from '@/components/purchase-notification';
import { trackViewContent } from '@/lib/tiktok';
import { useTracking } from '@/context/tracking-context';

export default function ProductPage() {
    const params = useParams();
    const id = params.id as string;
    const [product, setProduct] = useState<Product | null>(null);
    const [quantity, setQuantity] = useState(1);
    
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();
    const { externalId } = useTracking();

    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            const productData = await getProductById(id);

            if (!productData) {
                notFound();
            } else {
                setProduct(productData);
                if (externalId) {
                    trackViewContent(productData, externalId);
                }
            }
        };
        fetchData();
    }, [id, externalId]);


    const handleQuantityChange = (amount: number) => {
        setQuantity(prev => Math.max(1, prev + amount));
    };

    if (!product) {
        return (
            <div className="container mx-auto flex min-h-[60vh] items-center justify-center">
                {/* Add a skeleton loader here */}
                <p>Loading...</p>
            </div>
        )
    }

    const isProductInWishlist = isInWishlist(product.id);

  return (
    <div className="animate-fade-in">
        <PurchaseNotification productName={product.name} />
        <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:gap-16">
            <div>
                <Carousel className="w-full">
                    <CarouselContent>
                        {product.images.map((image, index) => (
                        <CarouselItem key={index}>
                            <Card className="overflow-hidden rounded-lg">
                                <CardContent className="relative aspect-[2/3] p-0">
                                    <Image
                                        src={image.src}
                                        alt={image.alt}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        priority={index === 0}
                                        {...(image['data-ai-hint'] && {'data-ai-hint': image['data-ai-hint']})}
                                    />
                                </CardContent>
                            </Card>
                        </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious className="left-4" />
                    <CarouselNext className="right-4" />
                </Carousel>
            </div>

            <div className="flex flex-col justify-center">
                <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{product.name}</h1>
                <div className="mt-3 flex items-center gap-2">
                    <div className="flex items-center">
                        {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                            key={i}
                            className={cn(
                            'h-5 w-5',
                            product.rating && product.rating > i ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                            )}
                        />
                        ))}
                    </div>
                    <span className="text-sm text-muted-foreground">({product.reviews?.length || 0} reviews)</span>
                </div>
                <p className="mt-4 text-3xl font-bold text-primary">৳{product.price.toFixed(2)}</p>
                <p className="mt-6 text-base leading-relaxed text-muted-foreground">{product.description}</p>
                
                <Separator className="my-8" />

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 rounded-md border p-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(-1)}>
                            <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center text-lg font-semibold">{quantity}</span>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(1)}>
                            <Plus className="h-4 w-4" />
                        </Button>
                    </div>
                    <Button size="lg" className="flex-1 bg-primary text-primary-foreground" onClick={() => addToCart(product, quantity)}>
                        Add to Cart
                    </Button>
                    <Button size="lg" variant="outline" onClick={() => toggleWishlist(product)}>
                        <Heart className={cn('mr-2 h-5 w-5', isProductInWishlist && 'fill-red-500 text-red-500')} />
                        {isProductInWishlist ? 'Wishlisted' : 'Wishlist'}
                    </Button>
                </div>
            </div>
        </div>

        <Separator className="my-16" />

        <div>
            <h2 className="mb-6 text-2xl font-bold md:text-3xl">Customer Reviews</h2>
            <div className="space-y-6">
                {product.reviews && product.reviews.length > 0 ? product.reviews.map(review => (
                <div key={review.id} className="rounded-lg border bg-card p-4">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="font-semibold">{review.author}</p>
                             <div className="mt-1 flex items-center">
                                {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                    key={i}
                                    className={cn(
                                    'h-4 w-4',
                                    review.rating > i ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                                    )}
                                />
                                ))}
                            </div>
                        </div>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{review.text}</p>
                </div>
                )) : <p className="text-muted-foreground">No reviews yet for this product.</p>}
            </div>
        </div>
        
        </div>
    </div>
  );
}
