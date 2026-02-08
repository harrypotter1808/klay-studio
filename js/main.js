// ============================================
// KLAY STUDIO — Main JavaScript
// Cart management and common utilities
// ============================================

const Cart = {
    STORAGE_KEY: 'klay_cart',

    // Get cart items
    getItems() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    },

    // Save cart to localStorage
    save(items) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
        this.updateCartCount();
    },

    // Add item to cart
    addItem(product, quantity = 1) {
        const items = this.getItems();
        const existingIndex = items.findIndex(item => item.id === product.id);

        if (existingIndex > -1) {
            items[existingIndex].quantity += quantity;
        } else {
            items.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                category: product.category,
                quantity: quantity
            });
        }

        this.save(items);
        this.showToast(`${product.name} added to cart`);
        return items;
    },

    // Remove item from cart
    removeItem(productId) {
        const items = this.getItems().filter(item => item.id !== productId);
        this.save(items);
        return items;
    },

    // Update item quantity
    updateQuantity(productId, quantity) {
        const items = this.getItems();
        const item = items.find(item => item.id === productId);

        if (item) {
            if (quantity <= 0) {
                return this.removeItem(productId);
            }
            item.quantity = quantity;
            this.save(items);
        }

        return items;
    },

    // Get total items count
    getTotalItems() {
        return this.getItems().reduce((sum, item) => sum + item.quantity, 0);
    },

    // Get subtotal
    getSubtotal() {
        return this.getItems().reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },

    // Clear cart
    clear() {
        localStorage.removeItem(this.STORAGE_KEY);
        this.updateCartCount();
    },

    // Update cart count in header
    updateCartCount() {
        const countElements = document.querySelectorAll('.cart-count');
        const count = this.getTotalItems();

        countElements.forEach(el => {
            el.textContent = count;
            el.style.display = count > 0 ? 'flex' : 'none';
        });
    },

    // Show toast notification
    showToast(message, type = 'success') {
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        // Create toast
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        // Show toast
        setTimeout(() => toast.classList.add('show'), 10);

        // Hide and remove toast
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
};

// Format price to INR
function formatPrice(price) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0
    }).format(price);
}

// Initialize cart count on page load
document.addEventListener('DOMContentLoaded', () => {
    Cart.updateCartCount();
});

// Mobile menu toggle
function initMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
}

document.addEventListener('DOMContentLoaded', initMobileMenu);

// Global Search
function handleSearch() {
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
        const query = searchInput.value.trim();
        if (query) {
            window.location.href = `products.html?search=${encodeURIComponent(query)}`;
        }
    }
}

// Search on Enter key
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }
});
