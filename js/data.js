// ============================================
// KLAY STUDIO — Data Management
// Excel parsing and localStorage handling
// ============================================

const DataManager = {
    STORAGE_KEY: 'klay_products',

    // Google Sheets CSV URL
    GOOGLE_SHEET_URL: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQq0f0aDVf9wV-3wlfe29pjBCSjDLTEKwUuJQgQZUUBDjsGOpSnjdxcB1HD1L1OlBu2rpq59f3cuexX/pub?output=csv',

    // Default sample products (used if no Excel uploaded)
    defaultProducts: [
        {
            id: 1,
            name: 'Terracotta Vase',
            price: 2499,
            category: 'Vases',
            description: 'A beautifully handcrafted terracotta vase with organic curves. Perfect for dried flowers or as a standalone statement piece.',
            image: 'assets/vase1.png'
        },
        {
            id: 2,
            name: 'Speckled Bowl',
            price: 1299,
            category: 'Bowls',
            description: 'Matte cream bowl with subtle speckles. Ideal for serving, decorating, or everyday use.',
            image: 'assets/bowl1.png'
        },
        {
            id: 3,
            name: 'Sage Green Mug',
            price: 899,
            category: 'Mugs',
            description: 'Organic sage green mug with gentle curves. Each piece is uniquely handcrafted.',
            image: 'assets/mug1.png'
        },
        {
            id: 4,
            name: 'Blush Dinner Plate',
            price: 1599,
            category: 'Plates',
            description: 'Soft blush pink plate with reactive glaze finish. Elevate your dining experience.',
            image: 'assets/plate1.png'
        }
    ],

    // Initialize data (try to load from Google Sheets, then local Excel, then defaults)
    async init() {
        try {
            console.log('Fetching data from Google Sheets...');
            const response = await fetch(this.GOOGLE_SHEET_URL);

            if (response.ok) {
                const csvText = await response.text();

                // Use SheetJS to parse CSV
                if (typeof XLSX !== 'undefined') {
                    const workbook = XLSX.read(csvText, { type: 'string' });
                    const sheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[sheetName];

                    let products = XLSX.utils.sheet_to_json(worksheet);

                    // Validate and transform data
                    products = products.map((row, index) => ({
                        id: row.id || index + 1,
                        name: row.name || 'Unnamed Product',
                        price: parseFloat(row.price) || 0,
                        category: row.category || 'Uncategorized',
                        description: row.description || '',
                        image: row.image || 'assets/placeholder.png',
                        rating: parseFloat(row.rating) || (Math.random() * (5 - 4) + 4).toFixed(1),
                        reviews: parseInt(row.reviews) || Math.floor(Math.random() * 50) + 5
                    }));

                    this.saveProducts(products);
                    console.log('Auto-loaded products from Google Sheets');
                    return products;
                }
            }
        } catch (error) {
            console.warn('Google Sheets load failed:', error);
        }

        // Fallback: Try local Excel file
        try {
            const response = await fetch('assets/products.xlsx');
            if (response.ok) {
                const arrayBuffer = await response.arrayBuffer();
                if (typeof XLSX !== 'undefined') {
                    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
                    const sheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[sheetName];
                    let products = XLSX.utils.sheet_to_json(worksheet);
                    this.saveProducts(products); // Sync to localStorage
                    console.log('Loaded data from local assets/products.xlsx');
                    return products;
                }
            }
        } catch (error) {
            console.warn('Local Excel load failed:', error);
        }

        // Final Fallback: localStorage or defaults
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (!stored) {
            this.saveProducts(this.defaultProducts);
        }

        return this.getProducts();
    },

    // Get all products
    getProducts() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        return stored ? JSON.parse(stored) : this.defaultProducts;
    },

    // Get product by ID
    getProductById(id) {
        const products = this.getProducts();
        return products.find(p => p.id === parseInt(id));
    },

    // Get products by category
    getProductsByCategory(category) {
        const products = this.getProducts();
        if (!category || category === 'all') return products;
        return products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    },

    // Get unique categories
    getCategories() {
        const products = this.getProducts();
        return [...new Set(products.map(p => p.category))];
    },

    // Save products to localStorage
    saveProducts(products) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(products));
    },

    // Parse Excel file using SheetJS
    async parseExcel(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });

                    // Get first sheet
                    const sheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[sheetName];

                    // Convert to JSON
                    const jsonData = XLSX.utils.sheet_to_json(worksheet);

                    // Validate and transform data
                    const products = jsonData.map((row, index) => ({
                        id: row.id || index + 1,
                        name: row.name || 'Unnamed Product',
                        price: parseFloat(row.price) || 0,
                        category: row.category || 'Uncategorized',
                        description: row.description || '',
                        image: row.image || 'assets/placeholder.png',
                        rating: parseFloat(row.rating) || (Math.random() * (5 - 4) + 4).toFixed(1),
                        reviews: parseInt(row.reviews) || Math.floor(Math.random() * 50) + 5
                    }));

                    resolve(products);
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsArrayBuffer(file);
        });
    },

    // Import products from Excel
    async importFromExcel(file) {
        const products = await this.parseExcel(file);
        this.saveProducts(products);
        return products;
    },

    // Clear all products
    clearProducts() {
        localStorage.removeItem(this.STORAGE_KEY);
    },

    // Reset to defaults
    resetToDefaults() {
        this.saveProducts(this.defaultProducts);
        return this.defaultProducts;
    }
};

// Initialize on load
if (typeof window !== 'undefined') {
    DataManager.init();
}
