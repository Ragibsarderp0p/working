import Link from 'next/link';
import { Logo } from '@/components/icons';
import { Facebook, Instagram, Twitter } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="w-full border-t bg-card text-card-foreground">
      <div className="container mx-auto grid grid-cols-1 gap-8 px-4 py-12 md:grid-cols-4">
        <div className="flex flex-col items-start">
          <Link href="/" className="mb-4">
            <Logo className="h-10 w-auto" />
          </Link>
          <p className="text-sm text-muted-foreground">
            Curating the finest handcrafted sarees with a touch of modern elegance.
          </p>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/#products" className="text-muted-foreground hover:text-foreground">New Arrivals</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">About Us</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="#" className="text-muted-foreground hover:text-foreground">Our Story</Link></li>
            <li><Link href="#" className="text-muted-foreground hover:text-foreground">Contact</Link></li>
            <li><Link href="#" className="text-muted-foreground hover:text-foreground">FAQs</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider">Follow Us</h4>
          <div className="flex space-x-4">
            <Link href="#" className="text-muted-foreground hover:text-accent"><Twitter size={20} /></Link>
            <Link href="#" className="text-muted-foreground hover:text-accent"><Instagram size={20} /></Link>
            <Link href="#" className="text-muted-foreground hover:text-accent"><Facebook size={20} /></Link>
          </div>
        </div>
      </div>
      <div className="border-t">
        <div className="container mx-auto flex flex-col items-center justify-between px-4 py-6 text-sm text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} SilkRoad Elegance. All rights reserved.</p>
          <div className="mt-4 flex space-x-4 sm:mt-0">
            <Link href="#" className="hover:text-foreground">Terms of Service</Link>
            <Link href="#" className="hover:text-foreground">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
