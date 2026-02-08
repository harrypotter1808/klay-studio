const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Initial data (matching what we had in data.js)
const products = [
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
];

// Create workbook and worksheet
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.json_to_sheet(products);

// Add worksheet to workbook
XLSX.utils.book_append_sheet(wb, ws, "Products");

// Ensure assets directory exists
const assetsDir = path.join(__dirname, '../assets');
if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
}

// Write to file
const outputPath = path.join(assetsDir, 'products.xlsx');
XLSX.writeFile(wb, outputPath);

console.log(`Created Excel file at ${outputPath}`);
