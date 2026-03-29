/**
 * Orders Module
 * Restaurant POS System - Order Management
 */

class OrderManager {
    constructor() {
        this.orders = [];
        this.currentOrder = null;
        this.loadOrders();
    }
    
    loadOrders() {
        this.orders = JSON.parse(localStorage.getItem('pos_orders') || '[]');
    }
    
    saveOrders() {
        localStorage.setItem('pos_orders', JSON.stringify(this.orders));
    }
    
    createOrder(orderData) {
        const settings = JSON.parse(localStorage.getItem('pos_settings') || '{}');
        
        const newOrder = {
            id: Date.now(),
            orderNumber: this.generateOrderNumber(),
            receiptNumber: this.generateReceiptNumber(),
            items: orderData.items || [],
            subtotal: orderData.subtotal || 0,
            tax: orderData.tax || 0,
            taxRate: settings.taxRate || 0,
            serviceCharge: orderData.serviceCharge || 0,
            serviceChargeRate: settings.serviceChargeRate || 0,
            discount: orderData.discount || 0,
            discountRate: orderData.discountRate || 0,
            total: orderData.total || 0,
            customerId: orderData.customerId || null,
            customerName: orderData.customerName || 'Walk-in Customer',
            customerPhone: orderData.customerPhone || '',
            notes: orderData.notes || '',
            paymentMethod: orderData.paymentMethod || 'cash',
            cashReceived: orderData.cashReceived || null,
            changeDue: orderData.changeDue || 0,
            paymentStatus: 'paid',
            orderStatus: 'completed',
            date: new Date().toISOString()
        };
        
        this.orders.unshift(newOrder);
        this.saveOrders();
        
        // Update customer stats if customer exists
        if (newOrder.customerId) {
            this.updateCustomerStats(newOrder.customerId, newOrder.total);
        }
        
        return newOrder;
    }
    
    generateOrderNumber() {
        const year = new Date().getFullYear();
        const month = String(new Date().getMonth() + 1).padStart(2, '0');
        const count = this.orders.filter(o => {
            const orderDate = new Date(o.date);
            return orderDate.getFullYear() === year && 
                   orderDate.getMonth() + 1 === parseInt(month);
        }).length + 1;
        
        return `ORD-${year}${month}-${String(count).padStart(4, '0')}`;
    }
    
    generateReceiptNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        
        return `RCPT-${year}${month}${day}-${random}`;
    }
    
    updateCustomerStats(customerId, orderTotal) {
        const customers = JSON.parse(localStorage.getItem('pos_customers') || '[]');
        const customerIndex = customers.findIndex(c => c.id == customerId);
        
        if (customerIndex !== -1) {
            customers[customerIndex].totalSpent = (customers[customerIndex].totalSpent || 0) + orderTotal;
            customers[customerIndex].totalOrders = (customers[customerIndex].totalOrders || 0) + 1;
            customers[customerIndex].lastOrderDate = new Date().toISOString();
            localStorage.setItem('pos_customers', JSON.stringify(customers));
        }
    }
    
    getOrderById(id) {
        return this.orders.find(order => order.id == id);
    }
    
    getTodayOrders() {
        const today = new Date().toDateString();
        return this.orders.filter(order => {
            return new Date(order.date).toDateString() === today;
        });
    }
    
    getOrdersByDateRange(startDate, endDate) {
        return this.orders.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate >= startDate && orderDate <= endDate;
        });
    }
    
    getSalesReport(startDate, endDate) {
        const filteredOrders = this.getOrdersByDateRange(startDate, endDate);
        
        const report = {
            totalOrders: filteredOrders.length,
            totalSales: 0,
            totalTax: 0,
            totalServiceCharge: 0,
            totalDiscount: 0,
            averageOrderValue: 0,
            paymentMethods: { cash: 0, card: 0, qr: 0, online: 0 }
        };
        
        filteredOrders.forEach(order => {
            report.totalSales += order.total;
            report.totalTax += order.tax || 0;
            report.totalServiceCharge += order.serviceCharge || 0;
            report.totalDiscount += order.discount || 0;
            
            if (order.paymentMethod && report.paymentMethods[order.paymentMethod] !== undefined) {
                report.paymentMethods[order.paymentMethod]++;
            }
        });
        
        if (filteredOrders.length > 0) {
            report.averageOrderValue = report.totalSales / filteredOrders.length;
        }
        
        return report;
    }
    
    deleteOrder(orderId) {
        const index = this.orders.findIndex(order => order.id == orderId);
        if (index !== -1) {
            this.orders.splice(index, 1);
            this.saveOrders();
            return true;
        }
        return false;
    }
}

// Create global instance
const orderManager = new OrderManager();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = orderManager;
}

window.orderManager = orderManager;