import { api } from '../api.js';
export function createProductCard(product) {
    const discountPercentage = product.discount_price
        ? Math.round(((product.price - product.discount_price) / product.price) * 100)
        : 0;
    const displayPrice = product.discount_price || product.price;
    const imageUrl = product.images[0] || 'https://via.placeholder.com/250';
    return `
        <div class="product-card" data-product-id="${product.id}">
            <img src="${imageUrl}" alt="${product.name}" class="product-image" onerror="this.src='https://via.placeholder.com/250'">
            <div class="product-info">
                <h3 class="product-name" title="${product.name}">${product.name}</h3>
                <div class="product-price">
                    <span class="current-price">$${displayPrice.toFixed(2)}</span>
                    ${product.discount_price ? `
                        <span class="original-price">$${product.price.toFixed(2)}</span>
                        <span class="discount">${discountPercentage}% OFF</span>
                    ` : ''}
                </div>
                ${product.rating ? `
                    <div class="product-rating">
                        <span class="stars">${'★'.repeat(Math.round(product.rating))}${'☆'.repeat(5 - Math.round(product.rating))}</span>
                        <span class="rating-count">(${product.reviews_count || 0})</span>
                    </div>
                ` : ''}
                <button class="btn-add-cart" data-product-id="${product.id}">
                    <i class="fas fa-shopping-cart"></i> Add to Cart
                </button>
            </div>
        </div>
    `;
}
export function attachProductCardListeners() {
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const target = e.target;
            if (target.closest('.btn-add-cart')) {
                e.stopPropagation();
                const productId = parseInt(target.closest('.btn-add-cart').getAttribute('data-product-id'));
                handleAddToCart(productId);
            }
            else {
                const productId = parseInt(card.getAttribute('data-product-id'));
                showProductDetail(productId);
            }
        });
    });
}
async function handleAddToCart(productId) {
    if (!api.isAuthenticated()) {
        showLoginModal();
        return;
    }
    try {
        await api.addToCart(productId, 1);
        updateCartCount();
        showNotification('Product added to cart!', 'success');
    }
    catch (error) {
        console.error('Error adding to cart:', error);
        showNotification('Failed to add product to cart', 'error');
    }
}
function showProductDetail(productId) {
    window.dispatchEvent(new CustomEvent('showProductDetail', { detail: { productId } }));
}
function showLoginModal() {
    window.dispatchEvent(new CustomEvent('showLogin'));
}
function updateCartCount() {
    window.dispatchEvent(new CustomEvent('updateCart'));
}
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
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
        animation: slideIn 0.3s ease-out;
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
