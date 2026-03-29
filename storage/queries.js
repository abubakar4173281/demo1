/**
 * Database Queries
 * Restaurant POS System - CRUD Operations
 */

class DatabaseQueries {
    
    // ==================== PRODUCT QUERIES ====================
    
    static getAllProducts() {
        return JSON.parse(localStorage.getItem('pos_products') || '[]');
    }
    
    static getActiveProducts() {
        const products = this.getAllProducts();
        return products.filter(p => p.status === 'active');
    }
    
    static getProductById(id) {
        const products = this.getAllProducts();
        return products.find(p => p.id == id);
    }
    
    static getProductsByCategory(category) {
        const products = this.getAllProducts();
        return products.filter(p => p.category === category && p.status === 'active');
    }
    
    static saveProduct(product) {
        const products = this.getAllProducts();
        
        if (product.id) {
            // Update existing
            const index = products.findIndex(p => p.id == product.id);
            if (index !== -1) {
                product.updatedAt = new Date().toISOString();
                products[index] = product;
            }
        } else {
            // Create new
            product.id = Date.now();
            product.createdAt = new Date().toISOString();
            product.updatedAt = new Date().toISOString();
            products.push(product);
        }
        
        localStorage.setItem('pos_products', JSON.stringify(products));
        return product;
    }
    
    static deleteProduct(id) {
        const products = this.getAllProducts();
        const filtered = products.filter(p => p.id != id);
        localStorage.setItem('pos_products', JSON.stringify(filtered));
        return true;
    }
    
    // ==================== ORDER QUERIES ====================
    
    static getAllOrders() {
        return JSON.parse(localStorage.getItem('pos_orders') || '[]');
    }
    
    static getOrderById(id) {
        const orders = this.getAllOrders();
        return orders.find(o => o.id == id);
    }
    
    static getOrdersByDateRange(startDate, endDate) {
        const orders = this.getAllOrders();
        return orders.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate >= startDate && orderDate <= endDate;
        });
    }
    
    static getTodayOrders() {
        const today = new Date().toDateString();
        const orders = this.getAllOrders();
        return orders.filter(order => new Date(order.date).toDateString() === today);
    }
    
    static saveOrder(order) {
        const orders = this.getAllOrders();
        
        if (!order.id) {
            order.id = Date.now();
            order.date = new Date().toISOString();
            orders.unshift(order); // Add to beginning
        } else {
            const index = orders.findIndex(o => o.id == order.id);
            if (index !== -1) {
                orders[index] = order;
            }
        }
        
        localStorage.setItem('pos_orders', JSON.stringify(orders));
        return order;
    }
    
    static deleteOrder(id) {
        const orders = this.getAllOrders();
        const filtered = orders.filter(o => o.id != id);
        localStorage.setItem('pos_orders', JSON.stringify(filtered));
        return true;
    }
    
    static getOrdersByCustomer(customerId) {
        const orders = this.getAllOrders();
        return orders.filter(o => o.customerId == customerId);
    }
    
    // ==================== CUSTOMER QUERIES ====================
    
    static getAllCustomers() {
        return JSON.parse(localStorage.getItem('pos_customers') || '[]');
    }
    
    static getCustomerById(id) {
        const customers = this.getAllCustomers();
        return customers.find(c => c.id == id);
    }
    
    static getCustomerByPhone(phone) {
        const customers = this.getAllCustomers();
        return customers.find(c => c.phone === phone);
    }
    
    static saveCustomer(customer) {
        const customers = this.getAllCustomers();
        
        if (customer.id) {
            const index = customers.findIndex(c => c.id == customer.id);
            if (index !== -1) {
                customers[index] = customer;
            }
        } else {
            customer.id = Date.now();
            customer.createdAt = new Date().toISOString();
            customer.totalSpent = 0;
            customer.totalOrders = 0;
            customers.push(customer);
        }
        
        localStorage.setItem('pos_customers', JSON.stringify(customers));
        return customer;
    }
    
    static deleteCustomer(id) {
        const customers = this.getAllCustomers();
        const filtered = customers.filter(c => c.id != id);
        localStorage.setItem('pos_customers', JSON.stringify(filtered));
        return true;
    }
    
    static updateCustomerStats(customerId, orderTotal) {
        const customer = this.getCustomerById(customerId);
        if (customer) {
            customer.totalSpent = (customer.totalSpent || 0) + orderTotal;
            customer.totalOrders = (customer.totalOrders || 0) + 1;
            customer.lastOrderDate = new Date().toISOString();
            this.saveCustomer(customer);
        }
    }
    
    // ==================== CATEGORY QUERIES ====================
    
    static getAllCategories() {
        return JSON.parse(localStorage.getItem('pos_categories') || '[]');
    }
    
    static getCategoryById(id) {
        const categories = this.getAllCategories();
        return categories.find(c => c.id == id);
    }
    
    static saveCategory(category) {
        const categories = this.getAllCategories();
        
        if (category.id) {
            const index = categories.findIndex(c => c.id == category.id);
            if (index !== -1) {
                categories[index] = category;
            }
        } else {
            category.id = Date.now();
            categories.push(category);
        }
        
        localStorage.setItem('pos_categories', JSON.stringify(categories));
        return category;
    }
    
    static deleteCategory(id) {
        const categories = this.getAllCategories();
        const filtered = categories.filter(c => c.id != id);
        localStorage.setItem('pos_categories', JSON.stringify(filtered));
        return true;
    }
    
    // ==================== SETTINGS QUERIES ====================
    
    static getSettings() {
        const defaultSettings = {
            shopName: 'Restaurant POS',
            shopAddress: '',
            shopPhone: '',
            shopEmail: '',
            currencySymbol: '₨',
            taxRate: 10,
            taxName: 'GST',
            serviceChargeRate: 0,
            serviceChargeName: 'Service Charge',
            defaultDiscount: 0,
            receiptFooter: 'Thank you for your business!',
            whatsappNumber: '',
            whatsappTemplate: '',
            printerType: 'thermal',
            printerName: '',
            paperSize: '58mm',
            autoPrint: false,
            autoBackupInterval: 'weekly'
        };
        
        const settings = JSON.parse(localStorage.getItem('pos_settings') || '{}');
        return { ...defaultSettings, ...settings };
    }
    
    static saveSettings(settings) {
        settings.lastUpdated = new Date().toISOString();
        localStorage.setItem('pos_settings', JSON.stringify(settings));
        return settings;
    }
    
    // ==================== HELD ORDER QUERIES ====================
    
    static getAllHeldOrders() {
        return JSON.parse(localStorage.getItem('pos_held_orders') || '[]');
    }
    
    static saveHeldOrder(heldOrder) {
        const heldOrders = this.getAllHeldOrders();
        
        if (!heldOrder.id) {
            heldOrder.id = Date.now();
            heldOrder.date = new Date().toISOString();
            heldOrders.push(heldOrder);
        }
        
        localStorage.setItem('pos_held_orders', JSON.stringify(heldOrders));
        return heldOrder;
    }
    
    static deleteHeldOrder(id) {
        const heldOrders = this.getAllHeldOrders();
        const filtered = heldOrders.filter(h => h.id != id);
        localStorage.setItem('pos_held_orders', JSON.stringify(filtered));
        return true;
    }
    
    // ==================== REPORT QUERIES ====================
    
    static getSalesReport(startDate, endDate) {
        const orders = this.getOrdersByDateRange(startDate, endDate);
        
        const report = {
            totalOrders: orders.length,
            totalSales: 0,
            totalTax: 0,
            totalServiceCharge: 0,
            totalDiscount: 0,
            averageOrderValue: 0,
            paymentMethods: { cash: 0, card: 0, qr: 0 },
            topItems: {}
        };
        
        orders.forEach(order => {
            report.totalSales += order.total;
            report.totalTax += order.tax || 0;
            report.totalServiceCharge += order.serviceCharge || 0;
            report.totalDiscount += order.discount || 0;
            
            if (order.paymentMethod) {
                report.paymentMethods[order.paymentMethod] = 
                    (report.paymentMethods[order.paymentMethod] || 0) + 1;
            }
            
            order.items.forEach(item => {
                if (!report.topItems[item.name]) {
                    report.topItems[item.name] = 0;
                }
                report.topItems[item.name] += item.quantity;
            });
        });
        
        if (orders.length > 0) {
            report.averageOrderValue = report.totalSales / orders.length;
        }
        
        // Sort top items
        report.topItems = Object.entries(report.topItems)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .reduce((obj, [key, value]) => {
                obj[key] = value;
                return obj;
            }, {});
        
        return report;
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DatabaseQueries;
}