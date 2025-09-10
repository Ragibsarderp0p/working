
export const runtime = "edge";

'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';


interface PurchaseItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
    image: string;
}

interface Purchase {
    items: PurchaseItem[];
    total: number;
    date: string;
    status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
}

interface UserData {
    name: string;
    email: string;
    phone: string;
    purchases?: Purchase[];
}


export default function ProfilePage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [userData, setUserData] = useState<UserData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (authLoading) {
            return;
        }

        if (!user) {
            router.replace('/login');
            return;
        }
        
        const fetchUserData = async () => {
             if (!user?.phone) {
                 setError("Could not find user phone number to fetch data.");
                 setIsLoading(false);
                 return;
            }

            setIsLoading(true);
            setError(null);
            try {
                const response = await fetch(`https://purchase.bdbrain.workers.dev/?phone=${user.phone}`);
                
                if (!response.ok) {
                     if(response.status === 404) {
                        // User exists in auth but not in purchase DB, show profile without history.
                        setUserData({ name: user.name, email: user.email, phone: user.phone, purchases: [] });
                        return;
                    }
                    throw new Error('Failed to fetch user data.');
                }
                
                const responseText = await response.text();

                // If worker returns "0", it means no record found.
                if (responseText === '0' || !responseText) {
                    setUserData({ name: user.name, email: user.email, phone: user.phone, purchases: [] });
                    return;
                }
                
                // Try to parse the data, if it fails, it might be corrupted.
                const data = JSON.parse(responseText);

                if (data) {
                     setUserData({
                        name: data.name || user.name,
                        email: data.email || user.email,
                        phone: data.phone || user.phone,
                        purchases: data.purchases || [],
                    });
                } else {
                   // This case might be redundant if parsing fails, but as a fallback.
                   throw new Error('User data not found in response.');
                }
            } catch (err: any) {
                console.error("Error fetching or parsing user data:", err);
                setError('Could not load purchase history. Please try again later.');
                // Still show basic user info from auth context on error
                setUserData({ name: user.name, email: user.email, phone: user.phone, purchases: [] });
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserData();
    }, [user, authLoading, router]);

    if (authLoading || isLoading) {
        return (
            <div className="container mx-auto max-w-4xl animate-fade-in px-4 py-12">
                <div className="flex flex-col items-center gap-4 md:flex-row">
                    <Skeleton className="h-24 w-24 rounded-full" />
                    <div className="space-y-2 text-center md:text-left">
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-6 w-64" />
                    </div>
                </div>
                <Separator className="my-8" />
                <Skeleton className="h-10 w-40" />
                <div className="mt-6 space-y-6">
                    <Skeleton className="h-40 w-full rounded-lg" />
                    <Skeleton className="h-40 w-full rounded-lg" />
                </div>
            </div>
        )
    }

    if (!userData) {
         return (
             <div className="container flex min-h-[60vh] items-center justify-center text-center">
                 <div>
                    <p className="text-xl font-semibold">Could not load user profile.</p>
                    {error && <p className="text-destructive mt-2">{error}</p>}
                 </div>
             </div>
         );
    }

    const getInitials = (name: string) => {
        if (!name) return '';
        const names = name.split(' ');
        const initials = names.map(n => n[0]).join('');
        return initials.slice(0, 2).toUpperCase();
    }
    
    const getStatusVariant = (status: Purchase['status']) => {
        switch (status) {
            case 'Delivered':
                return 'default';
            case 'Shipped':
                return 'secondary';
            case 'Cancelled':
                return 'destructive';
            case 'Pending':
            default:
                return 'outline';
        }
    };

    return (
        <div className="container mx-auto max-w-4xl animate-fade-in px-4 py-12">
            <div className="flex flex-col items-center gap-4 md:flex-row">
                <Avatar className="h-24 w-24">
                    <AvatarFallback>{getInitials(userData.name)}</AvatarFallback>
                </Avatar>
                <div className="text-center md:text-left">
                    <h1 className="text-3xl font-bold">{userData.name}</h1>
                    <p className="text-muted-foreground">{userData.phone}</p>
                    {userData.email && <p className="text-sm text-muted-foreground">{userData.email}</p>}
                </div>
            </div>

            <Separator className="my-8" />

            <h2 className="text-2xl font-bold">Purchase History</h2>
            
            {error && <p className="text-destructive text-sm mt-4">{error}</p>}

            <div className="mt-6 space-y-6">
                {userData.purchases && userData.purchases.length > 0 ? (
                    userData.purchases.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((purchase, index) => (
                        <Card key={index} className="overflow-hidden">
                            <CardHeader className="bg-muted/50">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <CardTitle className="text-lg">Order #{userData.purchases!.length - index}</CardTitle>
                                        <CardDescription>
                                            Placed on {new Date(purchase.date).toLocaleDateString()} &bull; Total: ৳{purchase.total.toFixed(2)}
                                        </CardDescription>
                                    </div>
                                    <Badge variant={getStatusVariant(purchase.status)} className="mt-2 sm:mt-0 w-fit text-sm">
                                        {purchase.status}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <ul className="divide-y divide-border">
                                    {purchase.items.map(item => (
                                        <li key={item.id} className="flex items-center gap-4 p-4">
                                            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md">
                                                <Image 
                                                    src={item.image} 
                                                    alt={item.name} 
                                                    fill 
                                                    className="object-cover" 
                                                    sizes="80px"
                                                />
                                            </div>
                                            <div className="flex-grow">
                                                <p className="font-semibold">{item.name}</p>
                                                <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                                            </div>
                                            <p className="font-semibold">৳{(item.price * item.quantity).toFixed(2)}</p>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <div className="py-16 text-center border rounded-lg bg-card">
                        <h3 className="text-xl font-semibold">No Purchases Yet</h3>
                        <p className="mt-2 text-muted-foreground">
                            You haven't made any purchases. Let's change that!
                        </p>
                        <Button asChild className="mt-6">
                            <Link href="/#products">Start Shopping</Link>
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
