import { api } from '../api.js';
import { createProductCard, attachProductCardListeners } from '../components/ProductCard.js';
export async function renderProductsPage(categoryId) {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            <div class="section-header">
                <h2>All Products</h2>
                <div class="filters">
                    <select id="categoryFilter" class="filter-select">
                        <option value="">All Categories</option>
                    </select>
                    <select id="sortFilter" class="filter-select">
                        <option value="name">Name</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="rating">Rating</option>
                    </select>
                </div>
            </div>
            <div class="products-grid" id="productsGrid">
                <div class="loading">
                    <div class="spinner"></div>
                    <p>Loading products...</p>
                </div>
            </div>
        </div>
    `;
    await loadCategories();
    await loadProducts(categoryId);
    attachEventListeners(categoryId);
}
async function loadCategories() {
    try {
        const categories = await api.getCategories();
        const categoryFilter = document.getElementById('categoryFilter');
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id.toString();
            option.textContent = category.name;
            categoryFilter.appendChild(option);
        });
    }
    catch (error) {
        console.error('Error loading categories:', error);
    }
}
async function loadProducts(categoryId) {
    try {
        const params = categoryId ? { category: categoryId } : undefined;
        const products = await api.getProducts(params);
        const productsGrid = document.getElementById('productsGrid');
        if (products.length === 0) {
            productsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>No Products Found</h3>
                    <p>Try adjusting your filters</p>
                </div>
            `;
            return;
        }
        productsGrid.innerHTML = products.map(product => createProductCard(product)).join('');
        attachProductCardListeners();
    }
    catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('productsGrid').innerHTML =
            '<p>Failed to load products</p>';
    }
}
function attachEventListeners(initialCategoryId) {
    const categoryFilter = document.getElementById('categoryFilter');
    const sortFilter = document.getElementById('sortFilter');
    if (initialCategoryId) {
        categoryFilter.value = initialCategoryId.toString();
    }
    categoryFilter.addEventListener('change', () => {
        const categoryId = categoryFilter.value ? parseInt(categoryFilter.value) : undefined;
        loadProducts(categoryId);
    });
    sortFilter.addEventListener('change', () => {
        sortProducts(sortFilter.value);
    });
}
function sortProducts(sortBy) {
    const productsGrid = document.getElementById('productsGrid');
    const productCards = Array.from(productsGrid.querySelectorAll('.product-card'));
    productCards.sort((a, b) => {
        const priceA = parseFloat(a.querySelector('.current-price')?.textContent?.replace('$', '') || '0');
        const priceB = parseFloat(b.querySelector('.current-price')?.textContent?.replace('$', '') || '0');
        const nameA = a.querySelector('.product-name')?.textContent || '';
        const nameB = b.querySelector('.product-name')?.textContent || '';
        switch (sortBy) {
            case 'price-low':
                return priceA - priceB;
            case 'price-high':
                return priceB - priceA;
            case 'name':
                return nameA.localeCompare(nameB);
            default:
                return 0;
        }
    });
    productsGrid.innerHTML = '';
    productCards.forEach(card => productsGrid.appendChild(card));
    attachProductCardListeners();
}
