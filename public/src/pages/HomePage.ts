import { api } from '../api.js';
import type { Product, Category } from '../types.js';
import { createProductCard, attachProductCardListeners } from '../components/ProductCard.js';

export async function renderHomePage(): Promise<void> {
    const app = document.getElementById('app')!;

    app.innerHTML = `
        <div class="container">
            <section class="hero">
                <h2>Welcome to ShopHub</h2>
                <p>Discover amazing products at unbeatable prices</p>
                <button class="btn-primary" id="shopNowBtn">Shop Now</button>
            </section>

            <section class="categories-section">
                <div class="section-header">
                    <h2>Shop by Category</h2>
                </div>
                <div class="categories-grid" id="categoriesGrid">
                    <div class="loading">
                        <div class="spinner"></div>
                        <p>Loading categories...</p>
                    </div>
                </div>
            </section>

            <section class="featured-products">
                <div class="section-header">
                    <h2>Featured Products</h2>
                    <a href="#" data-page="products">View All</a>
                </div>
                <div class="products-grid" id="featuredProducts">
                    <div class="loading">
                        <div class="spinner"></div>
                        <p>Loading products...</p>
                    </div>
                </div>
            </section>
        </div>
    `;

    loadCategories();
    loadFeaturedProducts();
    attachEventListeners();
}

async function loadCategories(): Promise<void> {
    try {
        const categories = await api.getCategories();
        const categoriesGrid = document.getElementById('categoriesGrid')!;

        if (categories.length === 0) {
            categoriesGrid.innerHTML = '<p>No categories available</p>';
            return;
        }

        const categoryIcons: { [key: string]: string } = {
            'Electronics': 'fa-laptop',
            'Fashion': 'fa-shirt',
            'Home': 'fa-home',
            'Books': 'fa-book',
            'Sports': 'fa-basketball',
            'Beauty': 'fa-spray-can',
        };

        categoriesGrid.innerHTML = categories.map(category => `
            <div class="category-card" data-category-id="${category.id}">
                <i class="fas ${categoryIcons[category.name] || 'fa-tag'}"></i>
                <h3>${category.name}</h3>
                <p>${category.description || ''}</p>
            </div>
        `).join('');

        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                const categoryId = card.getAttribute('data-category-id')!;
                window.dispatchEvent(new CustomEvent('navigateToCategory', {
                    detail: { categoryId: parseInt(categoryId) }
                }));
            });
        });
    } catch (error) {
        console.error('Error loading categories:', error);
        document.getElementById('categoriesGrid')!.innerHTML =
            '<p>Failed to load categories</p>';
    }
}

async function loadFeaturedProducts(): Promise<void> {
    try {
        const products = await api.getFeaturedProducts();
        const productsGrid = document.getElementById('featuredProducts')!;

        if (products.length === 0) {
            productsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>No Products Yet</h3>
                    <p>Check back soon for new products!</p>
                </div>
            `;
            return;
        }

        productsGrid.innerHTML = products.slice(0, 8).map(product =>
            createProductCard(product)
        ).join('');

        attachProductCardListeners();
    } catch (error) {
        console.error('Error loading featured products:', error);
        document.getElementById('featuredProducts')!.innerHTML =
            '<p>Failed to load products</p>';
    }
}

function attachEventListeners(): void {
    const shopNowBtn = document.getElementById('shopNowBtn');
    if (shopNowBtn) {
        shopNowBtn.addEventListener('click', () => {
            window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'products' } }));
        });
    }
}
