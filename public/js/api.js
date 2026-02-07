const API_BASE_URL = 'http://localhost:4001/api';
class ApiService {
    constructor() {
        this.token = null;
        this.token = localStorage.getItem('token');
    }
    getHeaders() {
        const headers = {
            'Content-Type': 'application/json',
        };
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        return headers;
    }
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const config = {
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
        }
        catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
    // Auth APIs
    async register(userData) {
        const response = await this.request('/register', {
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
    async login(email, password) {
        const response = await this.request('/login', {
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
    logout() {
        this.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }
    getCurrentUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }
    isAuthenticated() {
        return !!this.token;
    }
    // Product APIs
    async getProducts(params) {
        let endpoint = '/products';
        if (params) {
            const queryParams = new URLSearchParams();
            if (params.category)
                queryParams.append('category', params.category.toString());
            if (params.search)
                queryParams.append('search', params.search);
            if (queryParams.toString())
                endpoint += `?${queryParams.toString()}`;
        }
        return this.request(endpoint);
    }
    async getProductById(id) {
        return this.request(`/products/${id}`);
    }
    async getFeaturedProducts() {
        return this.request('/products/featured');
    }
    // Category APIs
    async getCategories() {
        return this.request('/categories');
    }
    async getCategoryById(id) {
        return this.request(`/categories/${id}`);
    }
    // Cart APIs
    async getCart() {
        return this.request('/cart');
    }
    async addToCart(productId, quantity = 1) {
        return this.request('/cart', {
            method: 'POST',
            body: JSON.stringify({ product_id: productId, quantity }),
        });
    }
    async updateCartItem(itemId, quantity) {
        return this.request(`/cart/${itemId}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity }),
        });
    }
    async removeFromCart(itemId) {
        return this.request(`/cart/${itemId}`, {
            method: 'DELETE',
        });
    }
    async clearCart() {
        return this.request('/cart/clear', {
            method: 'DELETE',
        });
    }
    // Order APIs
    async createOrder(orderData) {
        return this.request('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData),
        });
    }
    async getOrders() {
        return this.request('/orders');
    }
    async getOrderById(id) {
        return this.request(`/orders/${id}`);
    }
}
export const api = new ApiService();
