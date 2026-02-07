import type { User, Product, Category, CartItem, Order, AuthResponse } from './types.js';

const API_BASE_URL = 'http://localhost:4001/api';

class ApiService {
    private token: string | null = null;

    constructor() {
        this.token = localStorage.getItem('token');
    }

    private getHeaders(): HeadersInit {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
        const url = `${API_BASE_URL}${endpoint}`;
        const config: RequestInit = {
            ...options,
            headers: this.getHeaders(),
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'API request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth APIs
    async register(userData: {
        email: string;
        password: string;
        full_name: string;
        phone: string;
        address?: string;
    }): Promise<AuthResponse> {
        const response = await this.request<AuthResponse>('/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
        if (response.token) {
            this.token = response.token;
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
        }
        return response;
    }

    async login(email: string, password: string): Promise<AuthResponse> {
        const response = await this.request<AuthResponse>('/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        if (response.token) {
            this.token = response.token;
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
        }
        return response;
    }

    logout(): void {
        this.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }

    getCurrentUser(): User | null {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }

    isAuthenticated(): boolean {
        return !!this.token;
    }

    // Product APIs
    async getProducts(params?: { category?: number; search?: string }): Promise<Product[]> {
        let endpoint = '/products';
        if (params) {
            const queryParams = new URLSearchParams();
            if (params.category) queryParams.append('category', params.category.toString());
            if (params.search) queryParams.append('search', params.search);
            if (queryParams.toString()) endpoint += `?${queryParams.toString()}`;
        }
        return this.request<Product[]>(endpoint);
    }

    async getProductById(id: number): Promise<Product> {
        return this.request<Product>(`/products/${id}`);
    }

    async getFeaturedProducts(): Promise<Product[]> {
        return this.request<Product[]>('/products/featured');
    }

    // Category APIs
    async getCategories(): Promise<Category[]> {
        return this.request<Category[]>('/categories');
    }

    async getCategoryById(id: number): Promise<Category> {
        return this.request<Category>(`/categories/${id}`);
    }

    // Cart APIs
    async getCart(): Promise<CartItem[]> {
        return this.request<CartItem[]>('/cart');
    }

    async addToCart(productId: number, quantity: number = 1): Promise<CartItem> {
        return this.request<CartItem>('/cart', {
            method: 'POST',
            body: JSON.stringify({ product_id: productId, quantity }),
        });
    }

    async updateCartItem(itemId: number, quantity: number): Promise<CartItem> {
        return this.request<CartItem>(`/cart/${itemId}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity }),
        });
    }

    async removeFromCart(itemId: number): Promise<void> {
        return this.request<void>(`/cart/${itemId}`, {
            method: 'DELETE',
        });
    }

    async clearCart(): Promise<void> {
        return this.request<void>('/cart/clear', {
            method: 'DELETE',
        });
    }

    // Order APIs
    async createOrder(orderData: {
        shipping_address: string;
        items: { product_id: number; quantity: number; price: number }[];
    }): Promise<Order> {
        return this.request<Order>('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData),
        });
    }

    async getOrders(): Promise<Order[]> {
        return this.request<Order[]>('/orders');
    }

    async getOrderById(id: number): Promise<Order> {
        return this.request<Order>(`/orders/${id}`);
    }
}

export const api = new ApiService();
