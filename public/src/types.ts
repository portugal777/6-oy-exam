export interface User {
    id: number;
    email: string;
    full_name: string;
    phone: string;
    address?: string;
    role: 'customer' | 'admin';
}

export interface Product {
    id: number;
    name: string;
    description?: string;
    price: number;
    discount_price?: number;
    stock: number;
    category_id: number;
    images: string[];
    brand?: string;
    rating?: number;
    reviews_count?: number;
    createdAt: string;
    updatedAt: string;
}

export interface Category {
    id: number;
    name: string;
    description?: string;
    icon?: string;
}

export interface CartItem {
    id: number;
    user_id: number;
    product_id: number;
    quantity: number;
    product?: Product;
}

export interface Order {
    id: number;
    user_id: number;
    total_amount: number;
    status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    shipping_address: string;
    createdAt: string;
    updatedAt: string;
}

export interface AuthResponse {
    message: string;
    user: User;
    token: string;
}

export interface ApiResponse<T> {
    data?: T;
    message?: string;
    error?: string;
}
