/**
 * Database Initialization
 * Restaurant POS System - Local Storage Database
 */

class POSDatabase {
    constructor() {
        this.dbName = 'RestaurantPOS';
        this.version = '1.0.0';
        this.initialized = false;
    }
    
    /**
     * Initialize Database
     */
    async init() {
        if (this.initialized) return true;
        
        try {
            // Check if first time
            const isFirstRun = !localStorage.getItem('pos_initialized');
            
            if (isFirstRun) {
                console.log('First time setup - Initializing database...');
                await this.setupDefaultData();
                localStorage.setItem('pos_initialized', 'true');
            }
            
            this.initialized = true;
            console.log('Database initialized successfully');
            return true;
        } catch (error) {
            console.error('Database initialization failed:', error);
            return false;
        }
    }
    
    /**
     * Setup default data for first run
     */
    async setupDefaultData() {
        // Default Products
        const defaultProducts = [
            { id: 1, name: 'Chicken Biryani', category: 'Main Course', price: 350, cost: 180, description: 'Fragrant rice with chicken', status: 'active', image: '', sku: 'BIR001' },
            { id: 2, name: 'Mutton Karahi', category: 'Main Course', price: 850, cost: 450, description: 'Spicy mutton curry', status: 'active', image: '', sku: 'KAR001' },
            { id: 3, name: 'Chicken Handi', category: 'Main Course', price: 450, cost: 220, description: 'Creamy chicken curry', status: 'active', image: '', sku: 'HAN001' },
            { id: 4, name: 'Daal Makhani', category: 'Main Course', price: 250, cost: 120, description: 'Black lentils cooked overnight', status: 'active', image: '', sku: 'DAL001' },
            { id: 5, name: 'Garlic Naan', category: 'Bread', price: 60, cost: 25, description: 'Fresh naan with garlic', status: 'active', image: '', sku: 'NAA001' },
            { id: 6, name: 'Butter Naan', category: 'Bread', price: 50, cost: 20, description: 'Soft butter naan', status: 'active', image: '', sku: 'NAA002' },
            { id: 7, name: 'Roti', category: 'Bread', price: 30, cost: 10, description: 'Whole wheat roti', status: 'active', image: '', sku: 'ROT001' },
            { id: 8, name: 'Chicken Tikka', category: 'Appetizers', price: 380, cost: 200, description: 'Grilled chicken tikka', status: 'active', image: '', sku: 'TIK001' },
            { id: 9, name: 'Seekh Kebab', category: 'Appetizers', price: 320, cost: 160, description: 'Minced meat kebabs', status: 'active', image: '', sku: 'KAB001' },
            { id: 10, name: 'Samosa', category: 'Appetizers', price: 80, cost: 35, description: 'Crispy pastry with spiced potatoes', status: 'active', image: '', sku: 'SAM001' },
            { id: 11, name: 'Garden Salad', category: 'Salads', price: 150, cost: 70, description: 'Fresh garden salad', status: 'active', image: '', sku: 'SAL001' },
            { id: 12, name: 'Raita', category: 'Salads', price: 60, cost: 25, description: 'Yogurt with cucumber', status: 'active', image: '', sku: 'RAI001' },
            { id: 13, name: 'Coca Cola', category: 'Beverages', price: 60, cost: 35, description: 'Cold drink 500ml', status: 'active', image: '', sku: 'BEV001' },
            { id: 14, name: 'Sprite', category: 'Beverages', price: 60, cost: 35, description: 'Lemon flavored drink', status: 'active', image: '', sku: 'BEV002' },
            { id: 15, name: 'Lassi', category: 'Beverages', price: 120, cost: 50, description: 'Traditional yogurt drink', status: 'active', image: '', sku: 'BEV003' },
            { id: 16, name: 'Gulab Jamun', category: 'Desserts', price: 150, cost: 70, description: 'Sweet milk dumplings', status: 'active', image: '', sku: 'DES001' },
            { id: 17, name: 'Kheer', category: 'Desserts', price: 140, cost: 65, description: 'Rice pudding', status: 'active', image: '', sku: 'DES002' },
            { id: 18, name: 'Ice Cream', category: 'Desserts', price: 120, cost: 55, description: 'Vanilla ice cream', status: 'active', image: '', sku: 'DES003' }
        ];
        localStorage.setItem('pos_products', JSON.stringify(defaultProducts));
        
        // Default Categories
        const defaultCategories = [
            { id: 1, name: 'Main Course', icon: 'fa-utensils', color: '#3498db' },
            { id: 2, name: 'Appetizers', icon: 'fa-hamburger', color: '#e74c3c' },
            { id: 3, name: 'Bread', icon: 'fa-bread-slice', color: '#f39c12' },
            { id: 4, name: 'Salads', icon: 'fa-leaf', color: '#2ecc71' },
            { id: 5, name: 'Beverages', icon: 'fa-mug-hot', color: '#9b59b6' },
            { id: 6, name: 'Desserts', icon: 'fa-ice-cream', color: '#e84393' }
        ];
        localStorage.setItem('pos_categories', JSON.stringify(defaultCategories));
        
        // Default Settings
        const defaultSettings = {
            shopName: 'Taste of Pakistan Restaurant',
            shopAddress: '123 Food Street, DHA Phase 5, Karachi, Pakistan',
            shopPhone: '+92 300 1234567',
            shopEmail: 'info@tasteofpakistan.com',
            currencySymbol: '₨',
            taxRate: 10,
            taxName: 'GST',
            serviceChargeRate: 5,
            serviceChargeName: 'Service Charge',
            defaultDiscount: 0,
            receiptFooter: 'Thank you for dining with us! Please visit again.',
            whatsappNumber: '923001234567',
            whatsappTemplate: 'Thank you for your order at {shopName}!\n\nOrder #{orderId}\nTotal: {total}\n\nYour receipt is attached.',
            printerType: 'thermal',
            printerName: '',
            paperSize: '58mm',
            autoPrint: true,
            autoBackupInterval: 'weekly',
            lastUpdated: new Date().toISOString()
        };
        localStorage.setItem('pos_settings', JSON.stringify(defaultSettings));
        
        // Initialize empty arrays
        localStorage.setItem('pos_orders', JSON.stringify([]));
        localStorage.setItem('pos_customers', JSON.stringify([]));
        localStorage.setItem('pos_held_orders', JSON.stringify([]));
        
        console.log('Default data setup complete');
    }
    
    /**
     * Clear all data
     */
    async clearAllData() {
        const keys = [
            'pos_products', 'pos_orders', 'pos_customers', 
            'pos_categories', 'pos_settings', 'pos_held_orders',
            'pos_draft_order', 'pos_initialized'
        ];
        
        keys.forEach(key => localStorage.removeItem(key));
        this.initialized = false;
        
        console.log('All data cleared');
        return true;
    }
    
    /**
     * Export all data as backup
     */
    exportBackup() {
        const backup = {
            version: this.version,
            timestamp: new Date().toISOString(),
            data: {
                products: JSON.parse(localStorage.getItem('pos_products') || '[]'),
                orders: JSON.parse(localStorage.getItem('pos_orders') || '[]'),
                customers: JSON.parse(localStorage.getItem('pos_customers') || '[]'),
                categories: JSON.parse(localStorage.getItem('pos_categories') || '[]'),
                settings: JSON.parse(localStorage.getItem('pos_settings') || '{}')
            }
        };
        
        return backup;
    }
    
    /**
     * Import backup data
     */
    importBackup(backup) {
        if (!backup || !backup.data) return false;
        
        localStorage.setItem('pos_products', JSON.stringify(backup.data.products || []));
        localStorage.setItem('pos_orders', JSON.stringify(backup.data.orders || []));
        localStorage.setItem('pos_customers', JSON.stringify(backup.data.customers || []));
        localStorage.setItem('pos_categories', JSON.stringify(backup.data.categories || []));
        localStorage.setItem('pos_settings', JSON.stringify(backup.data.settings || {}));
        
        return true;
    }
    
    /**
     * Get storage usage
     */
    getStorageUsage() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length * 2; // UTF-16 uses 2 bytes per character
            }
        }
        return (total / 1024).toFixed(2); // Return in KB
    }
}

// Create global instance
const db = new POSDatabase();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = db;
}