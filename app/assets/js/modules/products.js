/**
 * Products Module
 * Restaurant POS System - Menu Management
 */

class ProductManager {
    constructor() {
        this.products = [];
        this.categories = [];
        this.loadProducts();
        this.loadCategories();
    }
    
    loadProducts() {
        this.products = JSON.parse(localStorage.getItem('pos_products') || '[]');
    }
    
    saveProducts() {
        localStorage.setItem('pos_products', JSON.stringify(this.products));
    }
    
    loadCategories() {
        this.categories = JSON.parse(localStorage.getItem('pos_categories') || '[]');
    }
    
    saveCategories() {
        localStorage.setItem('pos_categories', JSON.stringify(this.categories));
    }
    
    getAllProducts() {
        return this.products;
    }
    
    getActiveProducts() {
        return this.products.filter(p => p.status === 'active');
    }
    
    getProductById(id) {
        return this.products.find(p => p.id == id);
    }
    
    getProductsByCategory(category) {
        return this.products.filter(p => p.category === category && p.status === 'active');
    }
    
    addProduct(product) {
        const newProduct = {
            id: Date.now(),
            ...product,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        this.products.push(newProduct);
        this.saveProducts();
        return newProduct;
    }
    
    updateProduct(id, updates) {
        const index = this.products.findIndex(p => p.id == id);
        if (index !== -1) {
            this.products[index] = {
                ...this.products[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            this.saveProducts();
            return this.products[index];
        }
        return null;
    }
    
    deleteProduct(id) {
        const index = this.products.findIndex(p => p.id == id);
        if (index !== -1) {
            this.products.splice(index, 1);
            this.saveProducts();
            return true;
        }
        return false;
    }
    
    getAllCategories() {
        return this.categories;
    }
    
    addCategory(category) {
        const newCategory = {
            id: Date.now(),
            ...category
        };
        this.categories.push(newCategory);
        this.saveCategories();
        return newCategory;
    }
    
    updateCategory(id, updates) {
        const index = this.categories.findIndex(c => c.id == id);
        if (index !== -1) {
            this.categories[index] = { ...this.categories[index], ...updates };
            this.saveCategories();
            return this.categories[index];
        }
        return null;
    }
    
    deleteCategory(id) {
        const index = this.categories.findIndex(c => c.id == id);
        if (index !== -1) {
            this.categories.splice(index, 1);
            this.saveCategories();
            return true;
        }
        return false;
    }
    
    searchProducts(searchTerm) {
        const term = searchTerm.toLowerCase();
        return this.getActiveProducts().filter(p => 
            p.name.toLowerCase().includes(term) || 
            (p.description && p.description.toLowerCase().includes(term))
        );
    }
}

// Create global instance
const productManager = new ProductManager();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = productManager;
}

window.productManager = productManager;