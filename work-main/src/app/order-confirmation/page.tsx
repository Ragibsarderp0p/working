
export const runtime = "edge";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CheckCircle2 } from 'lucide-react';

export default function OrderConfirmationPage() {
  return (
    <div className="container mx-auto flex min-h-[60vh] animate-fade-in flex-col items-center justify-center px-4 py-12 text-center">
      <CheckCircle2 className="h-20 w-20 text-green-500" />
      <h1 className="mt-6 text-3xl font-bold md:text-4xl">আপনার ক্রয়ের জন্য ধন্যবাদ।</h1>
      <p className="mt-3 max-w-prose text-lg text-muted-foreground">
        আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।
      </p>
      <div className="mt-8">
        <Button asChild size="lg">
          <Link href="/">Continue Shopping</Link>
        </Button>
      </div>
    </div>
  );
}
