/**
 * Database Schema
 * Restaurant POS System - Data Structure Definitions
 */

const Schema = {
    // Product Schema
    Product: {
        id: 'number',
        name: 'string',
        category: 'string',
        price: 'number',
        cost: 'number',
        description: 'string',
        status: 'string', // active, inactive
        image: 'string',
        sku: 'string',
        createdAt: 'string',
        updatedAt: 'string'
    },
    
    // Order Schema
    Order: {
        id: 'number',
        orderNumber: 'string',
        receiptNumber: 'string',
        items: 'array',
        subtotal: 'number',
        tax: 'number',
        taxRate: 'number',
        serviceCharge: 'number',
        serviceChargeRate: 'number',
        discount: 'number',
        discountRate: 'number',
        total: 'number',
        customerId: 'string',
        customerName: 'string',
        customerPhone: 'string',
        notes: 'string',
        paymentMethod: 'string',
        cashReceived: 'number',
        changeDue: 'number',
        paymentStatus: 'string',
        orderStatus: 'string',
        date: 'string'
    },
    
    // Order Item Schema
    OrderItem: {
        id: 'number',
        name: 'string',
        price: 'number',
        quantity: 'number',
        total: 'number'
    },
    
    // Customer Schema
    Customer: {
        id: 'number',
        name: 'string',
        phone: 'string',
        email: 'string',
        address: 'string',
        totalSpent: 'number',
        totalOrders: 'number',
        createdAt: 'string',
        lastOrderDate: 'string'
    },
    
    // Category Schema
    Category: {
        id: 'number',
        name: 'string',
        icon: 'string',
        color: 'string',
        displayOrder: 'number'
    },
    
    // Settings Schema
    Settings: {
        shopName: 'string',
        shopAddress: 'string',
        shopPhone: 'string',
        shopEmail: 'string',
        currencySymbol: 'string',
        taxRate: 'number',
        taxName: 'string',
        serviceChargeRate: 'number',
        serviceChargeName: 'string',
        defaultDiscount: 'number',
        receiptFooter: 'string',
        whatsappNumber: 'string',
        whatsappTemplate: 'string',
        printerType: 'string',
        printerName: 'string',
        paperSize: 'string',
        autoPrint: 'boolean',
        autoBackupInterval: 'string',
        lastUpdated: 'string'
    },
    
    // Held Order Schema
    HeldOrder: {
        id: 'number',
        name: 'string',
        cart: 'array',
        notes: 'string',
        customer: 'string',
        date: 'string'
    }
};

// Validation functions
const Validators = {
    validateProduct(product) {
        if (!product.name || product.name.trim() === '') return false;
        if (!product.category) return false;
        if (!product.price || product.price <= 0) return false;
        if (!product.status) return false;
        return true;
    },
    
    validateOrder(order) {
        if (!order.items || order.items.length === 0) return false;
        if (!order.total || order.total <= 0) return false;
        if (!order.paymentMethod) return false;
        return true;
    },
    
    validateCustomer(customer) {
        if (!customer.name || customer.name.trim() === '') return false;
        return true;
    },
    
    validateCategory(category) {
        if (!category.name || category.name.trim() === '') return false;
        return true;
    }
};

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Schema, Validators };
}