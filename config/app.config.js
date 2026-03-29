/**
 * Application Configuration
 * Restaurant POS System - Main Configuration File
 */

const APP_CONFIG = {
    // Application Info
    appName: 'Restaurant POS System',
    appVersion: '1.0.0',
    appAuthor: 'Professional POS Solutions',
    
    // Currency Settings (Pakistani Rupee)
    currency: {
        symbol: '₨',
        code: 'PKR',
        name: 'Pakistani Rupee',
        decimalPlaces: 2,
        decimalSeparator: '.',
        thousandSeparator: ','
    },
    
    // Default Settings
    defaults: {
        taxRate: 10,
        taxName: 'GST',
        serviceChargeRate: 0,
        serviceChargeName: 'Service Charge',
        discountRate: 0,
        shopName: 'Restaurant POS System',
        shopAddress: '123 Main Street, Karachi, Pakistan',
        shopPhone: '+92 300 1234567',
        shopEmail: 'info@restaurant.com'
    },
    
    // Database Keys
    storageKeys: {
        products: 'pos_products',
        orders: 'pos_orders',
        customers: 'pos_customers',
        categories: 'pos_categories',
        settings: 'pos_settings',
        heldOrders: 'pos_held_orders',
        draftOrder: 'pos_draft_order'
    },
    
    // Order Status
    orderStatus: {
        pending: 'Pending',
        completed: 'Completed',
        cancelled: 'Cancelled',
        refunded: 'Refunded'
    },
    
    // Payment Methods
    paymentMethods: {
        cash: 'Cash',
        card: 'Credit/Debit Card',
        qr: 'QR Code',
        online: 'Online Payment'
    },
    
    // API Endpoints (if needed in future)
    api: {
        baseUrl: '',
        timeout: 30000
    },
    
    // Feature Flags
    features: {
        enableWhatsApp: true,
        enablePrinting: true,
        enableReports: true,
        enableCustomerManagement: true
    }
};

// Freeze configuration to prevent modifications
Object.freeze(APP_CONFIG);

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP_CONFIG;
}