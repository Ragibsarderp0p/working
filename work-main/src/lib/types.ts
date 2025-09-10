
export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: {
    src: string;
    alt: string;
    'data-ai-hint'?: string;
  }[];
  category?: string;
  rating?: number;
  reviews?: Review[];
}

export interface CartItem extends Product {
  quantity: number;
}

export type WishlistItem = Product;

// Added User type for custom authentication
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface PurchaseItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image: string;
}


export interface Purchase {
    items: PurchaseItem[];
    total: number;
    date: string;
    status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
}
