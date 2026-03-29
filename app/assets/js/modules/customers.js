/**
 * Customers Module
 * Restaurant POS System - Customer Management
 */

class CustomerManager {
    constructor() {
        this.customers = [];
        this.loadCustomers();
    }
    
    loadCustomers() {
        this.customers = JSON.parse(localStorage.getItem('pos_customers') || '[]');
    }
    
    saveCustomers() {
        localStorage.setItem('pos_customers', JSON.stringify(this.customers));
    }
    
    getAllCustomers() {
        return this.customers;
    }
    
    getCustomerById(id) {
        return this.customers.find(c => c.id == id);
    }
    
    getCustomerByPhone(phone) {
        return this.customers.find(c => c.phone === phone);
    }
    
    addCustomer(customerData) {
        const newCustomer = {
            id: Date.now(),
            name: customerData.name,
            phone: customerData.phone || '',
            email: customerData.email || '',
            address: customerData.address || '',
            totalSpent: 0,
            totalOrders: 0,
            createdAt: new Date().toISOString(),
            lastOrderDate: null
        };
        
        this.customers.push(newCustomer);
        this.saveCustomers();
        return newCustomer;
    }
    
    updateCustomer(id, updates) {
        const index = this.customers.findIndex(c => c.id == id);
        if (index !== -1) {
            this.customers[index] = { ...this.customers[index], ...updates };
            this.saveCustomers();
            return this.customers[index];
        }
        return null;
    }
    
    deleteCustomer(id) {
        const index = this.customers.findIndex(c => c.id == id);
        if (index !== -1) {
            this.customers.splice(index, 1);
            this.saveCustomers();
            return true;
        }
        return false;
    }
    
    searchCustomers(searchTerm) {
        const term = searchTerm.toLowerCase();
        return this.customers.filter(c => 
            c.name.toLowerCase().includes(term) || 
            (c.phone && c.phone.includes(term))
        );
    }
    
    updateCustomerStats(customerId, orderTotal) {
        const customer = this.getCustomerById(customerId);
        if (customer) {
            customer.totalSpent = (customer.totalSpent || 0) + orderTotal;
            customer.totalOrders = (customer.totalOrders || 0) + 1;
            customer.lastOrderDate = new Date().toISOString();
            this.saveCustomers();
        }
    }
    
    getTopCustomers(limit = 10) {
        return [...this.customers]
            .sort((a, b) => (b.totalSpent || 0) - (a.totalSpent || 0))
            .slice(0, limit);
    }
}

// Create global instance
const customerManager = new CustomerManager();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = customerManager;
}

window.customerManager = customerManager;