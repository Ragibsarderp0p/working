
'use client';

import { CartItem, Product } from "./types";

declare global {
    interface Window {
        ttq?: any;
    }
}

// Helper function to hash data using SHA-256
export const sha256 = async (str: string) => {
    if (!str || typeof window === 'undefined' || !window.crypto?.subtle) {
        return null;
    }
    try {
        const textAsBuffer = new TextEncoder().encode(str.trim().toLowerCase());
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', textAsBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashAsHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hashAsHex;
    } catch (error) {
        console.error("SHA-256 hashing failed:", error);
        return null;
    }
};

export const sendToTikTok = (eventName: string, data: any, external_id: string | null) => {
    if (typeof window !== 'undefined' && window.ttq) {
        const payload = { ...data };
        const context = external_id ? { user: { external_id } } : {};
        
        window.ttq.track(eventName, payload, context);
        console.log(`TikTok event sent: ${eventName}`, { payload, context });
    } else {
        console.warn(`TikTok Pixel not loaded. Event "${eventName}" not sent.`);
    }
};

export const identifyUser = async (params: { external_id: string; email?: string | null; phone?: string | null }) => {
    const { external_id, email, phone } = params;
    
    const payload: { [key: string]: string | null } = {};
    if (email) payload.email = await sha256(email);
    if (phone) payload.phone_number = await sha256(phone);

    // Filter out null values
    const filteredPayload = Object.fromEntries(Object.entries(payload).filter(([_, v]) => v != null));

    if (Object.keys(filteredPayload).length > 0) {
        if (typeof window !== 'undefined' && window.ttq) {
            window.ttq.identify({
                ...filteredPayload,
                external_id,
            });
            console.log('TikTok identify event sent:', { ...filteredPayload, external_id });
        } else {
             console.warn('TikTok Pixel not loaded. Identify event not sent.');
        }
    }
}

export const trackViewContent = (product: Product, external_id: string) => {
    sendToTikTok('ViewContent', {
        content_type: 'product',
        content_id: product.id,
        content_name: product.name,
        value: product.price,
        currency: 'BDT',
    }, external_id);
};

export const trackAddToCart = (cartItem: CartItem, external_id: string) => {
    sendToTikTok('AddToCart', {
        content_type: 'product',
        content_id: cartItem.id,
        content_name: cartItem.name,
        quantity: cartItem.quantity,
        value: cartItem.price,
        currency: 'BDT',
    }, external_id);
};

export const trackInitiateCheckout = (cart: CartItem[], total: number, external_id: string) => {
    sendToTikTok('InitiateCheckout', {
        contents: cart.map(item => ({
            content_id: item.id,
            content_type: 'product',
            quantity: item.quantity,
            price: item.price,
        })),
        value: total,
        currency: 'BDT',
    }, external_id);
};

interface PurchaseData {
    external_id: string;
    email: string | null;
    phone: string | null;
}

export const trackPurchase = (cart: CartItem[], total: number, userData: PurchaseData) => {
    const { external_id, email, phone } = userData;
    const payload = {
        contents: cart.map(item => ({
            content_id: item.id,
            content_type: 'product',
            quantity: item.quantity,
            price: item.price,
        })),
        value: total,
        currency: 'BDT',
    };
    
    const context: { user: { [key: string]: string | null } } = {
        user: { external_id }
    };
    if (email) context.user.email = email;
    if (phone) context.user.phone_number = phone;

    if (typeof window !== 'undefined' && window.ttq) {
        window.ttq.track('Purchase', payload, context);
        console.log(`TikTok event sent: Purchase`, { payload, context });
    } else {
        console.warn(`TikTok Pixel not loaded. Event "Purchase" not sent.`);
    }
};
