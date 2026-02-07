import { api } from './api.js';
import { renderHomePage } from './pages/HomePage.js';
import { renderProductsPage } from './pages/ProductsPage.js';
import { renderCartPage } from './pages/CartPage.js';
import { renderLoginPage } from './pages/AuthPage.js';

class App {
    constructor() {
        this.init();
    }

    private init(): void {
        this.setupEventListeners();
        this.updateHeaderUI();
        this.updateCartCount();
        this.navigate('home');
    }

    private setupEventListeners(): void {
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = (e.target as HTMLElement).getAttribute('data-page') || 'home';
                this.navigate(page);
            });
        });

        document.getElementById('cartBtn')?.addEventListener('click', () => {
            this.navigate('cart');
        });

        document.getElementById('userBtn')?.addEventListener('click', () => {
            if (api.isAuthenticated()) {
                this.showUserMenu();
            } else {
                this.navigate('login');
            }
        });

        document.getElementById('searchBtn')?.addEventListener('click', () => {
            this.handleSearch();
        });

        document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });

        window.addEventListener('navigate', ((e: CustomEvent) => {
            this.navigate(e.detail.page);
        }) as EventListener);

        window.addEventListener('navigateToCategory', ((e: CustomEvent) => {
            this.navigate('products', { categoryId: e.detail.categoryId });
        }) as EventListener);

        window.addEventListener('showLogin', () => {
            this.navigate('login');
        });

        window.addEventListener('showProductDetail', ((e: CustomEvent) => {
            this.showProductDetail(e.detail.productId);
        }) as EventListener);

        window.addEventListener('authChange', () => {
            this.updateHeaderUI();
            this.updateCartCount();
        });

        window.addEventListener('updateCart', () => {
            this.updateCartCount();
        });
    }

    private async navigate(page: string, params?: any): Promise<void> {
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-page') === page) {
                link.classList.add('active');
            }
        });

        switch (page) {
            case 'home':
                await renderHomePage();
                break;
            case 'products':
                await renderProductsPage(params?.categoryId);
                break;
            case 'cart':
                await renderCartPage();
                break;
            case 'login':
                renderLoginPage();
                break;
            case 'categories':
                await renderProductsPage();
                break;
            case 'about':
                this.renderAboutPage();
                break;
            case 'contact':
                this.renderContactPage();
                break;
            default:
                await renderHomePage();
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    private async handleSearch(): Promise<void> {
        const searchInput = document.getElementById('searchInput') as HTMLInputElement;
        const query = searchInput.value.trim();

        if (!query) return;

        try {
            const products = await api.getProducts({ search: query });
            const app = document.getElementById('app')!;

            app.innerHTML = `
                <div class="container">
                    <div class="section-header">
                        <h2>Search Results for "${query}"</h2>
                    </div>
                    <div class="products-grid" id="searchResults"></div>
                </div>
            `;

            const searchResults = document.getElementById('searchResults')!;

            if (products.length === 0) {
                searchResults.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-search"></i>
                        <h3>No products found</h3>
                        <p>Try different keywords</p>
                    </div>
                `;
            } else {
                const { createProductCard, attachProductCardListeners } = await import('./components/ProductCard.js');
                searchResults.innerHTML = products.map(product => createProductCard(product)).join('');
                attachProductCardListeners();
            }
        } catch (error) {
            console.error('Search error:', error);
        }
    }

    private showUserMenu(): void {
        const user = api.getCurrentUser();
        const menu = document.createElement('div');
        menu.className = 'user-menu';
        menu.style.cssText = `
            position: fixed;
            top: 70px;
            right: 20px;
            background: white;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            padding: 15px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            min-width: 200px;
        `;

        menu.innerHTML = `
            <div style="margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #e0e0e0;">
                <p style="font-weight: 600;">${user?.full_name}</p>
                <p style="font-size: 12px; color: #878787;">${user?.email}</p>
            </div>
            <button id="viewOrdersBtn" style="width: 100%; padding: 10px; margin-bottom: 10px; background: #f1f3f6; border: none; border-radius: 4px; cursor: pointer;">
                <i class="fas fa-box"></i> My Orders
            </button>
            <button id="logoutBtn" style="width: 100%; padding: 10px; background: #d32f2f; color: white; border: none; border-radius: 4px; cursor: pointer;">
                <i class="fas fa-sign-out-alt"></i> Logout
            </button>
        `;

        document.body.appendChild(menu);

        const closeMenu = (e: MouseEvent) => {
            if (!menu.contains(e.target as Node)) {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            }
        };

        setTimeout(() => {
            document.addEventListener('click', closeMenu);
        }, 100);

        menu.querySelector('#logoutBtn')?.addEventListener('click', () => {
            api.logout();
            menu.remove();
            this.updateHeaderUI();
            this.navigate('home');
        });

        menu.querySelector('#viewOrdersBtn')?.addEventListener('click', () => {
            menu.remove();
            this.navigate('orders');
        });
    }

    private async showProductDetail(productId: number): Promise<void> {
        try {
            const product = await api.getProductById(productId);
            const modal = document.createElement('div');
            modal.className = 'modal active';
            modal.id = 'productModal';

            const discountPercentage = product.discount_price
                ? Math.round(((product.price - product.discount_price) / product.price) * 100)
                : 0;

            const displayPrice = product.discount_price || product.price;

            modal.innerHTML = `
                <div class="modal-content">
                    <button class="modal-close">&times;</button>
                    <div class="product-detail">
                        <div class="product-images">
                            <img src="${product.images[0] || 'https://via.placeholder.com/400'}"
                                 alt="${product.name}" class="main-image" id="mainImage">
                            ${product.images.length > 1 ? `
                                <div class="thumbnail-images">
                                    ${product.images.map((img, idx) => `
                                        <img src="${img}" alt="Thumbnail ${idx + 1}"
                                             class="thumbnail" data-index="${idx}">
                                    `).join('')}
                                </div>
                            ` : ''}
                        </div>
                        <div class="product-details-info">
                            <h2>${product.name}</h2>
                            ${product.brand ? `<p><strong>Brand:</strong> ${product.brand}</p>` : ''}
                            <div class="product-price">
                                <span class="current-price" style="font-size: 32px;">$${displayPrice.toFixed(2)}</span>
                                ${product.discount_price ? `
                                    <span class="original-price">$${product.price.toFixed(2)}</span>
                                    <span class="discount">${discountPercentage}% OFF</span>
                                ` : ''}
                            </div>
                            ${product.rating ? `
                                <div class="product-rating">
                                    <span class="stars">${'★'.repeat(Math.round(product.rating))}${'☆'.repeat(5 - Math.round(product.rating))}</span>
                                    <span class="rating-count">(${product.reviews_count || 0} reviews)</span>
                                </div>
                            ` : ''}
                            <p class="stock-status ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
                                ${product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
                            </p>
                            ${product.description ? `
                                <div style="margin: 20px 0;">
                                    <h3>Description</h3>
                                    <p>${product.description}</p>
                                </div>
                            ` : ''}
                            <div class="quantity-selector">
                                <label>Quantity:</label>
                                <div class="quantity-controls">
                                    <button id="qtyDecrease">-</button>
                                    <input type="number" id="quantity" value="1" min="1" max="${product.stock}" readonly>
                                    <button id="qtyIncrease">+</button>
                                </div>
                            </div>
                            <button class="btn-add-cart" id="addToCartDetail" ${product.stock === 0 ? 'disabled' : ''}>
                                <i class="fas fa-shopping-cart"></i> Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('modalContainer')!.appendChild(modal);

            modal.querySelector('.modal-close')?.addEventListener('click', () => {
                modal.remove();
            });

            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.remove();
                }
            });

            modal.querySelectorAll('.thumbnail').forEach(thumb => {
                thumb.addEventListener('click', () => {
                    const indexAttr = thumb.getAttribute('data-index');
                    if (indexAttr) {
                        const index = parseInt(indexAttr);
                        const img = modal.querySelector('#mainImage') as HTMLImageElement;
                        if (img && product.images[index]) {
                            img.src = product.images[index];
                        }
                    }
                });
            });

            const qtyInput = modal.querySelector('#quantity') as HTMLInputElement;
            modal.querySelector('#qtyDecrease')?.addEventListener('click', () => {
                qtyInput.value = Math.max(1, parseInt(qtyInput.value) - 1).toString();
            });
            modal.querySelector('#qtyIncrease')?.addEventListener('click', () => {
                qtyInput.value = Math.min(product.stock, parseInt(qtyInput.value) + 1).toString();
            });

            modal.querySelector('#addToCartDetail')?.addEventListener('click', async () => {
                if (!api.isAuthenticated()) {
                    modal.remove();
                    this.navigate('login');
                    return;
                }

                try {
                    const quantity = parseInt(qtyInput.value);
                    await api.addToCart(productId, quantity);
                    this.updateCartCount();
                    this.showNotification('Product added to cart!', 'success');
                    modal.remove();
                } catch (error) {
                    console.error('Error adding to cart:', error);
                    this.showNotification('Failed to add to cart', 'error');
                }
            });
        } catch (error) {
            console.error('Error loading product details:', error);
            this.showNotification('Failed to load product details', 'error');
        }
    }

    private async updateCartCount(): Promise<void> {
        const cartCount = document.getElementById('cartCount')!;

        if (!api.isAuthenticated()) {
            cartCount.textContent = '0';
            return;
        }

        try {
            const cartItems = await api.getCart();
            const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems.toString();
        } catch (error) {
            console.error('Error updating cart count:', error);
            cartCount.textContent = '0';
        }
    }

    private updateHeaderUI(): void {
        const userBtn = document.getElementById('userBtn')!;

        if (api.isAuthenticated()) {
            const user = api.getCurrentUser();
            userBtn.innerHTML = `<i class="fas fa-user-circle"></i>`;
            userBtn.setAttribute('title', user?.full_name || 'User');
        } else {
            userBtn.innerHTML = `<i class="fas fa-user"></i>`;
            userBtn.setAttribute('title', 'Login');
        }
    }

    private showNotification(message: string, type: 'success' | 'error'): void {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: ${type === 'success' ? '#388e3c' : '#d32f2f'};
            color: white;
            padding: 15px 20px;
            border-radius: 4px;
            z-index: 10000;
        `;

        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }

    private renderAboutPage(): void {
        const app = document.getElementById('app')!;
        app.innerHTML = `
            <div class="container">
                <div style="background: white; padding: 40px; border-radius: 8px; margin: 20px 0;">
                    <h2>About ShopHub</h2>
                    <p style="margin: 20px 0; line-height: 1.8;">
                        Welcome to ShopHub, your one-stop destination for quality products at unbeatable prices.
                        We are committed to providing the best shopping experience with a wide range of products,
                        secure payment options, and fast delivery.
                    </p>
                    <h3>Our Mission</h3>
                    <p style="margin: 20px 0; line-height: 1.8;">
                        To make online shopping accessible, enjoyable, and reliable for everyone.
                    </p>
                </div>
            </div>
        `;
    }

    private renderContactPage(): void {
        const app = document.getElementById('app')!;
        app.innerHTML = `
            <div class="container">
                <div style="background: white; padding: 40px; border-radius: 8px; margin: 20px 0; max-width: 600px; margin-left: auto; margin-right: auto;">
                    <h2>Contact Us</h2>
                    <form id="contactForm" style="margin-top: 30px;">
                        <div class="form-group">
                            <label>Name</label>
                            <input type="text" required>
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" required>
                        </div>
                        <div class="form-group">
                            <label>Message</label>
                            <textarea rows="5" style="width: 100%; padding: 12px; border: 1px solid #e0e0e0; border-radius: 4px;" required></textarea>
                        </div>
                        <button type="submit" class="btn-primary">Send Message</button>
                    </form>
                </div>
            </div>
        `;

        document.getElementById('contactForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.showNotification('Message sent successfully!', 'success');
        });
    }
}

new App();
