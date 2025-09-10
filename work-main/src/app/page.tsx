
export const runtime = "edge";

import { ProductCard } from '@/components/product-card';
import { getProducts } from '@/lib/products';

export default async function HomePage() {
  const products = await getProducts();

  return (
    <div className="flex flex-col animate-fade-in">
      <section id="products" className="w-full py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <h1 className="text-4xl font-bold md:text-5xl">Our Exquisite Collection</h1>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground md:text-lg">
              Each piece tells a story of craftsmanship and heritage, curated just for you.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
