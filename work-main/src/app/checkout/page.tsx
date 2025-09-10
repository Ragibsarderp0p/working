
export const runtime = "edge";

'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useEffect, useState, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { useCart } from '@/context/cart-context';
import Link from 'next/link';
import { useAuth } from '@/context/auth-context';
import { toast } from '@/hooks/use-toast';
import { useTracking } from '@/context/tracking-context';
import { trackInitiateCheckout, trackPurchase, sha256 } from '@/lib/tiktok';


const checkoutSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }).optional().or(z.literal('')),
  fullName: z.string().min(1, 'Full name is required'),
  address: z.string().min(1, 'Address is required'),
  phone: z.string().min(11, 'Please enter a valid 11-digit phone number.'),
  paymentMethod: z.enum(['bkash', 'nagad', 'cod'], {
    required_error: "You need to select a payment method.",
  }),
  paymentNumber: z.string().optional(),
  password: z.string().optional(),
}).superRefine((data, ctx) => {
    if ((data.paymentMethod === 'bkash' || data.paymentMethod === 'nagad') && (!data.paymentNumber || data.paymentNumber.length < 11)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['paymentNumber'],
            message: 'A valid payment number is required for this payment method.',
        });
    }
});


type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const { cart, getCartTotal, clearCart, getCartCount } = useCart();
  const router = useRouter();
  const { user, signup } = useAuth();
  const { externalId } = useTracking();
  const total = getCartTotal();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const initiateCheckoutFired = useRef(false);


  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: user?.email || '',
      fullName: user?.name || '',
      address: '',
      phone: user?.phone || '',
      paymentMethod: 'bkash',
      paymentNumber: '',
      password: ''
    },
  });

  const selectedPaymentMethod = form.watch('paymentMethod');
  
  useEffect(() => {
    if (user) {
        form.setValue('email', user.email || '');
        form.setValue('fullName', user.name || '');
        form.setValue('phone', user.phone || '');
    }
  }, [user, form]);
  
  useEffect(() => {
    if (cart.length > 0 && !initiateCheckoutFired.current && externalId) {
        trackInitiateCheckout(cart, total, externalId);
        initiateCheckoutFired.current = true;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalId, cart.length, total]);

  const placeOrder = async (data: CheckoutFormValues) => {
    setIsPlacingOrder(true);
     try {
        const hashedEmail = data.email ? await sha256(data.email) : null;
        const hashedPhone = data.phone ? await sha256(data.phone) : null;

        if (hashedEmail && hashedPhone && externalId) {
          trackPurchase(cart, total, { external_id: externalId, email: hashedEmail, phone: hashedPhone });
        } else if (hashedPhone && externalId) {
          trackPurchase(cart, total, { external_id: externalId, email: null, phone: hashedPhone });
        }
        
        try {
            const searchResponse = await fetch(`https://purchase.bdbrain.workers.dev/?phone=${data.phone}`);
            
            let existingData = {};
            if (searchResponse.ok) {
                const responseText = await searchResponse.text();
                if (responseText && responseText !== '0') {
                    try {
                        existingData = JSON.parse(responseText);
                    } catch(e) {
                       console.error("Failed to parse existing user data before saving", e)
                       existingData = {}
                    }
                }
            }
            
            const newPurchase = {
                items: cart.map(item => ({ 
                  id: item.id, 
                  name: item.name, 
                  quantity: item.quantity, 
                  price: item.price,
                  image: item.images[0].src
                })),
                total: getCartTotal(),
                date: new Date().toISOString(),
                status: 'Pending',
            };

            const existingPurchases = (existingData as any).purchases || [];

            const userSavePayload = {
                action: 'save',
                phone: data.phone,
                name: data.fullName,
                email: data.email || (existingData as any).email || '',
                address: data.address,
                password: data.password ? data.password : (existingData as any).password,
                purchases: [...existingPurchases, newPurchase]
            };

            await fetch(`https://purchase.bdbrain.workers.dev/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userSavePayload),
            });
        } catch (error) {
            console.error("Failed to save purchase history:", error);
            toast({
                variant: 'destructive',
                title: 'Order Save Failed',
                description: 'We could not save this order to your account history, but the order was placed successfully. Contact support if this persists.',
            });
        }

        setTimeout(() => {
            clearCart();
            router.push('/order-confirmation');
            setIsPlacingOrder(false);
        }, 1500);

    } catch (error: any) {
         console.error("Failed to process order:", error);
         toast({
             variant: 'destructive',
             title: 'Order Processing Failed',
             description: error.message || 'There was a problem processing your order. Please try again.',
         });
         setIsPlacingOrder(false);
    }
  }

  const onSubmit = async (data: CheckoutFormValues) => {
    setIsPlacingOrder(true);
    if (!user) { // Only perform checks if user is not logged in
        try {
            const searchResponse = await fetch(`https://purchase.bdbrain.workers.dev/?phone=${data.phone}`);
            const responseText = await searchResponse.text();

            if (searchResponse.ok && responseText && responseText !== '0') {
                // User exists, just place the order, no password needed.
                 toast({ title: 'Welcome Back!', description: 'Placing order for your existing account.' });
            } else {
                // User does not exist, proceed to create account
                if (!data.password || data.password.length < 6) {
                    form.setError('password', { message: 'Password must be at least 6 characters.' });
                    setIsPlacingOrder(false);
                    return;
                }
                try {
                    // This signup now just creates the user record, doesn't log them in.
                    await signup(data.phone, data.password, data.fullName, data.email || '');
                    toast({ title: 'Account Created', description: 'Your account has been created successfully.' });
                } catch (signupError: any) {
                    toast({
                        variant: 'destructive',
                        title: 'Signup Failed',
                        description: signupError.message || 'Could not create an account.',
                    });
                    setIsPlacingOrder(false);
                    return;
                }
            }

        } catch (error) {
            console.error("Error during account check:", error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Could not verify your account status. Please try again.',
            });
            setIsPlacingOrder(false);
            return;
        }
    }
    
    // If user is logged in, or has just been found/created, place the order.
    await placeOrder(data);
  };
  
  if (getCartCount() === 0 && !isPlacingOrder) {
      return (
          <div className="container mx-auto flex flex-col items-center justify-center gap-4 py-24 text-center">
              <h1 className="text-2xl font-semibold">Your cart is empty</h1>
              <p className="text-muted-foreground">You can't proceed to checkout with an empty cart.</p>
              <Button asChild>
                  <Link href="/#products">Continue Shopping</Link>
              </Button>
          </div>
      )
  }

  return (
    <>
      <div className="container mx-auto max-w-5xl animate-fade-in px-4 py-12">
          <h1 className="mb-8 text-center text-3xl font-bold md:text-4xl">Checkout</h1>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            <div className="order-2 lg:order-1">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  <Card>
                    <CardHeader>
                      <CardTitle>Customer Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="fullName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Your full name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                       <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input placeholder="Your phone number" {...field} readOnly={!!user} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="you@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Shipping Address</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Address</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Street, City, Postal Code" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>

                  {!user && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Create Your Account</CardTitle>
                        <CardDescription>An account will be created with your phone number. If you already have an account, your order will be added to it automatically.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                          <FormField
                              control={form.control}
                              name="password"
                              render={({ field }) => (
                                  <FormItem>
                                      <FormLabel>Password (for new accounts only)</FormLabel>
                                      <FormControl>
                                          <Input type="password" placeholder="Choose a strong password (min. 6 characters)" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                   </FormItem>
                              )}
                          />
                      </CardContent>
                    </Card>
                  )}
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Payment Method</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <FormField
                          control={form.control}
                          name="paymentMethod"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  value={field.value}
                                  className="flex flex-col space-y-1"
                                >
                                  <FormItem className="rounded-md border p-4 data-[state=checked]:border-primary">
                                     <div className="flex items-center space-x-3">
                                          <FormControl>
                                              <RadioGroupItem value="bkash" />
                                          </FormControl>
                                          <FormLabel className="font-normal flex-1 cursor-pointer">
                                              Bkash
                                          </FormLabel>
                                     </div>
                                     {selectedPaymentMethod === 'bkash' && (
                                         <div className="mt-4 space-y-2 pt-4 border-t">
                                             <FormField
                                                 control={form.control}
                                                 name="paymentNumber"
                                                 render={({ field }) => (
                                                     <FormItem>
                                                         <FormLabel>Bkash Payment Number</FormLabel>
                                                         <FormControl>
                                                             <Input placeholder="e.g., 01xxxxxxxxx" {...field} />
                                                         </FormControl>
                                                         <FormMessage />
                                                     </FormItem>
                                                 )}
                                             />
                                         </div>
                                     )}
                                  </FormItem>
                                  <FormItem className="rounded-md border p-4 data-[state=checked]:border-primary">
                                    <div className="flex items-center space-x-3">
                                      <FormControl>
                                          <RadioGroupItem value="nagad" />
                                      </FormControl>
                                      <FormLabel className="font-normal flex-1 cursor-pointer">
                                          Nagad
                                      </FormLabel>
                                    </div>
                                    {selectedPaymentMethod === 'nagad' && (
                                        <div className="mt-4 space-y-2 pt-4 border-t">
                                            <FormField
                                                control={form.control}
                                                name="paymentNumber"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Nagad Payment Number</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="e.g., 01xxxxxxxxx" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    )}
                                  </FormItem>
                                  <FormItem className="rounded-md border p-4 data-[state=checked]:border-primary">
                                    <div className="flex items-center space-x-3">
                                        <FormControl>
                                            <RadioGroupItem value="cod" />
                                        </FormControl>
                                        <FormLabel className="font-normal flex-1 cursor-pointer">
                                            Cash on Delivery (COD)
                                        </FormLabel>
                                    </div>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                    </CardContent>
                  </Card>

                  <Button type="submit" size="lg" className="w-full" disabled={isPlacingOrder}>
                    {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                  </Button>
                </form>
              </Form>
            </div>
            <div className="order-1 lg:order-2">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {cart.map(item => (
                    <div key={item.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="relative h-16 w-16 overflow-hidden rounded-md">
                          <Image src={item.images[0].src} alt={item.images[0].alt} fill className="object-cover" />
                        </div>
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="font-medium">৳{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                  <Separator />
                  <div className="space-y-2 text-lg">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>৳{total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span>Free</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold">
                      <span>Total</span>
                      <span>৳{total.toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </>
  );
}

    