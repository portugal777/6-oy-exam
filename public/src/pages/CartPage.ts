import { api } from '../api.js';
import type { CartItem } from '../types.js';

export async function renderCartPage(): Promise<void> {
    if (!api.isAuthenticated()) {
        window.dispatchEvent(new CustomEvent('showLogin'));
        return;
    }

    const app = document.getElementById('app')!;

    app.innerHTML = `
        <div class="container">
            <div class="cart-container">
                <div class="cart-header">
                    <h2><i class="fas fa-shopping-cart"></i> Shopping Cart</h2>
                    <button class="btn-remove" id="clearCartBtn">Clear Cart</button>
                </div>
                <div id="cartContent">
                    <div class="loading">
                        <div class="spinner"></div>
                        <p>Loading cart...</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    await loadCart();
}

async function loadCart(): Promise<void> {
    try {
        const cartItems = await api.getCart();
        const cartContent = document.getElementById('cartContent')!;

        if (cartItems.length === 0) {
            cartContent.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>Your cart is empty</h3>
                    <p>Add some products to get started!</p>
                    <button class="btn-primary" id="continueShopping">Continue Shopping</button>
                </div>
            `;

            document.getElementById('continueShopping')?.addEventListener('click', () => {
                window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'products' } }));
            });
            return;
        }

        const subtotal = cartItems.reduce((sum, item) => {
            const price = item.product?.discount_price || item.product?.price || 0;
            return sum + (price * item.quantity);
        }, 0);

        const shipping = subtotal > 50 ? 0 : 5.99;
        const total = subtotal + shipping;

        cartContent.innerHTML = `
            <div class="cart-items">
                ${cartItems.map(item => createCartItemHTML(item)).join('')}
            </div>
            <div class="cart-summary">
                <h3>Order Summary</h3>
                <div class="summary-row">
                    <span>Subtotal:</span>
                    <span>$${subtotal.toFixed(2)}</span>
                </div>
                <div class="summary-row">
                    <span>Shipping:</span>
                    <span>${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span>
                </div>
                ${shipping > 0 ? `<p style="font-size: 12px; color: #388e3c; margin-top: 5px;">Free shipping on orders over $50!</p>` : ''}
                <div class="summary-row total">
                    <span>Total:</span>
                    <span>$${total.toFixed(2)}</span>
                </div>
                <button class="btn-checkout" id="checkoutBtn">Proceed to Checkout</button>
            </div>
        `;

        attachCartListeners();
    } catch (error) {
        console.error('Error loading cart:', error);
        document.getElementById('cartContent')!.innerHTML =
            '<p>Failed to load cart. Please try again.</p>';
    }
}

function createCartItemHTML(item: CartItem): string {
    const product = item.product!;
    const price = product.discount_price || product.price;
    const imageUrl = product.images[0] || 'https://via.placeholder.com/100';

    return `
        <div class="cart-item" data-item-id="${item.id}">
            <img src="${imageUrl}" alt="${product.name}" class="cart-item-image" onerror="this.src='https://via.placeholder.com/100'">
            <div class="cart-item-details">
                <h3>${product.name}</h3>
                <p class="cart-item-price">$${price.toFixed(2)} each</p>
                <div class="quantity-selector">
                    <div class="quantity-controls">
                        <button class="qty-decrease" data-item-id="${item.id}">-</button>
                        <input type="number" value="${item.quantity}" min="1" max="${product.stock}"
                               class="qty-input" data-item-id="${item.id}" readonly>
                        <button class="qty-increase" data-item-id="${item.id}">+</button>
                    </div>
                    <span>Stock: ${product.stock}</span>
                </div>
            </div>
            <div class="cart-item-actions">
                <p class="cart-item-price" style="font-size: 18px;">$${(price * item.quantity).toFixed(2)}</p>
                <button class="btn-remove" data-item-id="${item.id}">
                    <i class="fas fa-trash"></i> Remove
                </button>
            </div>
        </div>
    `;
}

function attachCartListeners(): void {
    document.querySelectorAll('.qty-decrease').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const itemId = parseInt((e.target as HTMLElement).closest('button')!.getAttribute('data-item-id')!);
            const input = document.querySelector(`.qty-input[data-item-id="${itemId}"]`) as HTMLInputElement;
            const newQuantity = Math.max(1, parseInt(input.value) - 1);
            await updateQuantity(itemId, newQuantity);
        });
    });

    document.querySelectorAll('.qty-increase').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const itemId = parseInt((e.target as HTMLElement).closest('button')!.getAttribute('data-item-id')!);
            const input = document.querySelector(`.qty-input[data-item-id="${itemId}"]`) as HTMLInputElement;
            const newQuantity = parseInt(input.value) + 1;
            await updateQuantity(itemId, newQuantity);
        });
    });

    document.querySelectorAll('.btn-remove').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const target = e.target as HTMLElement;
            const button = target.closest('.btn-remove') as HTMLElement;
            const itemId = button.getAttribute('data-item-id');
            if (itemId) {
                await removeItem(parseInt(itemId));
            }
        });
    });

    document.getElementById('clearCartBtn')?.addEventListener('click', clearCart);
    document.getElementById('checkoutBtn')?.addEventListener('click', proceedToCheckout);
}

async function updateQuantity(itemId: number, quantity: number): Promise<void> {
    try {
        await api.updateCartItem(itemId, quantity);
        await loadCart();
        window.dispatchEvent(new CustomEvent('updateCart'));
    } catch (error) {
        console.error('Error updating quantity:', error);
        alert('Failed to update quantity');
    }
}

async function removeItem(itemId: number): Promise<void> {
    if (!confirm('Remove this item from cart?')) return;

    try {
        await api.removeFromCart(itemId);
        await loadCart();
        window.dispatchEvent(new CustomEvent('updateCart'));
    } catch (error) {
        console.error('Error removing item:', error);
        alert('Failed to remove item');
    }
}

async function clearCart(): Promise<void> {
    if (!confirm('Clear all items from cart?')) return;

    try {
        await api.clearCart();
        await loadCart();
        window.dispatchEvent(new CustomEvent('updateCart'));
    } catch (error) {
        console.error('Error clearing cart:', error);
        alert('Failed to clear cart');
    }
}

function proceedToCheckout(): void {
    window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'checkout' } }));
}
