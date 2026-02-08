// ============================================
// KLAY STUDIO — User Handling
// Wishlist & Generic User Data
// ============================================

const User = {
    WISHLIST_KEY: 'klay_wishlist',

    // Get all wishlist items
    getWishlist() {
        const stored = localStorage.getItem(this.WISHLIST_KEY);
        return stored ? JSON.parse(stored) : [];
    },

    // Check if product is in wishlist
    isInWishlist(productId) {
        const list = this.getWishlist();
        return list.includes(productId);
    },

    // Toggle wishlist item
    toggleWishlist(productId) {
        let list = this.getWishlist();
        const index = list.indexOf(productId);

        let action = '';

        if (index > -1) {
            // Remove
            list.splice(index, 1);
            action = 'removed';
            Cart.showToast('Removed from Wishlist', 'info');
        } else {
            // Add
            list.push(productId);
            action = 'added';
            Cart.showToast('Added to Wishlist ❤️');
        }

        localStorage.setItem(this.WISHLIST_KEY, JSON.stringify(list));

        // Update UI if present
        this.updateHeartIcon(productId, action === 'added');

        // If we are on wishlist page, refresh it
        if (window.location.pathname.includes('wishlist.html')) {
            window.location.reload();
        }

        return list;
    },

    // Update heart icon state DOM
    updateHeartIcon(productId, isAdded) {
        const btn = document.querySelector(`.wishlist-btn[data-id="${productId}"]`);
        if (btn) {
            if (isAdded) {
                btn.classList.add('active');
                btn.innerHTML = '❤️';
            } else {
                btn.classList.remove('active');
                btn.innerHTML = '🤍';
            }
        }
    }
};
