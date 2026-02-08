// ============================================
// KLAY STUDIO — Products Rendering
// Dynamic product display components
// ============================================

const ProductRenderer = {
  // Create product card HTML
  createProductCard(product) {
    return `
      <article class="product-card" data-product-id="${product.id}">
        <a href="product-detail.html?id=${product.id}" class="product-card-image">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
        <div class="product-card-body">
          <span class="product-card-category">${product.category}</span>
          <div class="product-rating">
            <span>${'★'.repeat(Math.floor(product.rating))}${product.rating % 1 >= 0.5 ? '½' : ''}</span>
            <span class="count">(${product.reviews})</span>
          </div>
          <h3 class="product-card-title">
            <a href="product-detail.html?id=${product.id}">${product.name}</a>
          </h3>
          <p class="product-card-price">${formatPrice(product.price)}</p>
          <div class="product-card-actions">
            <button class="btn btn-primary btn-sm" onclick="addToCart(${product.id})">
              Add to Cart
            </button>
            <button class="wishlist-btn" data-id="${product.id}" onclick="User.toggleWishlist(${product.id})">
              ${User.isInWishlist(product.id) ? '❤️' : '🤍'}
            </button>
          </div>
        </div>
      </article>
    `;
  },

  // Render products grid
  renderProductsGrid(products, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (products.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📦</div>
          <h2>No products found</h2>
          <p>Try adjusting your filters or check back later.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = products.map(p => this.createProductCard(p)).join('');
  },

  // Render featured products (limit 4)
  renderFeaturedProducts(containerId) {
    const products = DataManager.getProducts().slice(0, 4);
    this.renderProductsGrid(products, containerId);
  },

  // Render all products with optional category filter
  renderAllProducts(containerId, category = 'all') {
    const products = DataManager.getProductsByCategory(category);
    this.renderProductsGrid(products, containerId);
  },

  // Initialize filters (Category and Price)
  initFilters() {
    // Category Filters
    const categoryContainer = document.getElementById('category-filters');
    if (categoryContainer) {
      // Render category options
      const categories = DataManager.getCategories();
      let html = `
                <label class="filter-option">
                    <input type="radio" name="category" value="all" checked>
                    <span>All Products</span>
                </label>
            `;
      categories.forEach(cat => {
        html += `
                    <label class="filter-option">
                        <input type="radio" name="category" value="${cat}">
                        <span>${cat}</span>
                    </label>
                `;
      });
      categoryContainer.innerHTML = html;

      // Set active category from URL
      const urlParams = new URLSearchParams(window.location.search);
      const activeCategory = urlParams.get('category') || 'all';
      const searchQuery = urlParams.get('search') || '';

      // Pre-fill search input
      const searchInput = document.getElementById('global-search');
      if (searchInput && searchQuery) {
        searchInput.value = searchQuery;
      }

      const activeInput = categoryContainer.querySelector(`input[value="${activeCategory}"]`);
      if (activeInput) activeInput.checked = true;

      // Listen for category changes
      categoryContainer.querySelectorAll('input[name="category"]').forEach(input => {
        input.addEventListener('change', () => this.applyFilters());
      });
    }

    // Price Filters
    const priceInputs = document.querySelectorAll('input[name="price"]');
    priceInputs.forEach(input => {
      input.addEventListener('change', () => this.applyFilters());
    });

    // Initial apply
    this.applyFilters();
  },

  // Apply all active filters
  applyFilters() {
    // Get selected category
    const categoryInput = document.querySelector('input[name="category"]:checked');
    const category = categoryInput ? categoryInput.value : 'all';

    // Get selected price ranges
    const priceInputs = document.querySelectorAll('input[name="price"]:checked');
    const priceRanges = Array.from(priceInputs).map(input => input.value);

    // Get search query from URL
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search') || '';

    // Filter products
    let products = DataManager.getProducts();

    // 0. Filter by Search Query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
    }

    // 1. Filter by Category
    if (category !== 'all') {
      products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());

      const url = new URL(window.location);
      url.searchParams.set('category', category);
      if (searchQuery) url.searchParams.set('search', searchQuery);
      window.history.pushState({}, '', url);
    } else {
      const url = new URL(window.location);
      url.searchParams.delete('category');
      if (searchQuery) url.searchParams.set('search', searchQuery);
      window.history.pushState({}, '', url);
    }

    // 2. Filter by Price
    if (priceRanges.length > 0) {
      products = products.filter(p => {
        return priceRanges.some(range => {
          if (range === 'under-1000') return p.price < 1000;
          if (range === '1000-2000') return p.price >= 1000 && p.price <= 2000;
          if (range === 'over-2000') return p.price > 2000;
          return false;
        });
      });
    }

    // Render filtered results
    this.renderProductsGrid(products, 'products-grid');
  },

  // Render product detail page
  renderProductDetail(productId) {
    const product = DataManager.getProductById(productId);

    if (!product) {
      document.querySelector('.product-detail').innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <h2>Product not found</h2>
          <p>The product you're looking for doesn't exist.</p>
          <a href="products.html" class="btn btn-primary">Browse Products</a>
        </div>
      `;
      return;
    }

    // Update page title
    document.title = `${product.name} — Klay Studio`;

    // Render product
    const detailContainer = document.querySelector('.product-detail');
    if (detailContainer) {
      detailContainer.innerHTML = `
        <div class="product-gallery">
          <div class="product-gallery-main">
            <img src="${product.image}" alt="${product.name}">
          </div>
        </div>
        <div class="product-info">
          <nav class="breadcrumb">
            <a href="index.html">Home</a>
            <span>/</span>
            <a href="products.html">Products</a>
            <span>/</span>
            <span>${product.name}</span>
          </nav>
          <span class="product-category">${product.category}</span>
          <h1 style="margin-bottom: var(--space-sm);">${product.name}</h1>
          <div class="product-rating" style="font-size: 1.1rem; margin-bottom: var(--space-md);">
              <span>${'★'.repeat(Math.round(product.rating))}</span>
              <span class="count" style="font-size: 0.9rem;">${product.rating} • ${product.reviews} reviews</span>
          </div>
          <p class="product-price">${formatPrice(product.price)}</p>
          <p class="product-description">${product.description}</p>
          <div class="product-actions">
            <div class="quantity-control">
              <button class="quantity-btn" onclick="updateDetailQuantity(-1)">−</button>
              <span class="quantity-value" id="detail-quantity">1</span>
              <button class="quantity-btn" onclick="updateDetailQuantity(1)">+</button>
            </div>
            <button class="btn btn-primary btn-lg" onclick="addToCartFromDetail(${product.id})">
              Add to Cart
            </button>
          </div>
        </div>
      `;
    }

    // Render related products
    const relatedProducts = DataManager.getProductsByCategory(product.category)
      .filter(p => p.id !== product.id)
      .slice(0, 3);

    if (relatedProducts.length > 0) {
      this.renderProductsGrid(relatedProducts, 'related-products');
    }
  }
};

// Helper function to add to cart
function addToCart(productId) {
  const product = DataManager.getProductById(productId);
  if (product) {
    Cart.addItem(product);
  }
}

// Detail page quantity
let detailQuantity = 1;

function updateDetailQuantity(change) {
  detailQuantity = Math.max(1, detailQuantity + change);
  const quantityEl = document.getElementById('detail-quantity');
  if (quantityEl) {
    quantityEl.textContent = detailQuantity;
  }
}

function addToCartFromDetail(productId) {
  const product = DataManager.getProductById(productId);
  if (product) {
    Cart.addItem(product, detailQuantity);
    detailQuantity = 1;
    const quantityEl = document.getElementById('detail-quantity');
    if (quantityEl) quantityEl.textContent = '1';
  }
}
