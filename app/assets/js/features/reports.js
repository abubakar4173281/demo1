/**
 * Reports Module
 * Restaurant POS System - Sales Reports & Analytics
 */

class ReportsManager {
    constructor() {
        this.orders = [];
        this.loadOrders();
    }
    
    loadOrders() {
        this.orders = JSON.parse(localStorage.getItem('pos_orders') || '[]');
    }
    
    getDailyReport(date) {
        const targetDate = new Date(date);
        targetDate.setHours(0, 0, 0, 0);
        
        const dayOrders = this.orders.filter(order => {
            const orderDate = new Date(order.date);
            orderDate.setHours(0, 0, 0, 0);
            return orderDate.getTime() === targetDate.getTime();
        });
        
        return this.generateReport(dayOrders);
    }
    
    getWeeklyReport(startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        
        const end = new Date(start);
        end.setDate(end.getDate() + 7);
        
        const weekOrders = this.orders.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate >= start && orderDate < end;
        });
        
        return this.generateReport(weekOrders);
    }
    
    getMonthlyReport(year, month) {
        const start = new Date(year, month, 1);
        const end = new Date(year, month + 1, 0);
        
        const monthOrders = this.orders.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate >= start && orderDate <= end;
        });
        
        return this.generateReport(monthOrders);
    }
    
    getYearlyReport(year) {
        const start = new Date(year, 0, 1);
        const end = new Date(year, 11, 31);
        
        const yearOrders = this.orders.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate >= start && orderDate <= end;
        });
        
        return this.generateReport(yearOrders);
    }
    
    generateReport(orders) {
        const report = {
            totalOrders: orders.length,
            totalSales: 0,
            totalTax: 0,
            totalServiceCharge: 0,
            totalDiscount: 0,
            averageOrderValue: 0,
            paymentMethods: { cash: 0, card: 0, qr: 0, online: 0 },
            hourlyDistribution: Array(24).fill(0),
            dailyDistribution: [],
            topProducts: {},
            topCustomers: {}
        };
        
        orders.forEach(order => {
            report.totalSales += order.total;
            report.totalTax += order.tax || 0;
            report.totalServiceCharge += order.serviceCharge || 0;
            report.totalDiscount += order.discount || 0;
            
            // Payment methods
            if (order.paymentMethod && report.paymentMethods[order.paymentMethod] !== undefined) {
                report.paymentMethods[order.paymentMethod]++;
            }
            
            // Hourly distribution
            const hour = new Date(order.date).getHours();
            report.hourlyDistribution[hour] += order.total;
            
            // Top products
            order.items.forEach(item => {
                if (!report.topProducts[item.name]) {
                    report.topProducts[item.name] = 0;
                }
                report.topProducts[item.name] += item.quantity;
            });
            
            // Top customers
            if (order.customerName && order.customerName !== 'Walk-in Customer') {
                if (!report.topCustomers[order.customerName]) {
                    report.topCustomers[order.customerName] = 0;
                }
                report.topCustomers[order.customerName] += order.total;
            }
        });
        
        if (orders.length > 0) {
            report.averageOrderValue = report.totalSales / orders.length;
        }
        
        // Sort top products
        report.topProducts = Object.entries(report.topProducts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .reduce((obj, [key, value]) => {
                obj[key] = value;
                return obj;
            }, {});
        
        // Sort top customers
        report.topCustomers = Object.entries(report.topCustomers)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .reduce((obj, [key, value]) => {
                obj[key] = value;
                return obj;
            }, {});
        
        return report;
    }
    
    getSalesChartData(days = 7) {
        const labels = [];
        const data = [];
        
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString());
            
            const dayTotal = this.getDailyReport(date).totalSales;
            data.push(dayTotal);
        }
        
        return { labels, data };
    }
    
    getCategorySales() {
        const products = JSON.parse(localStorage.getItem('pos_products') || '[]');
        const categorySales = {};
        
        this.orders.forEach(order => {
            order.items.forEach(item => {
                const product = products.find(p => p.name === item.name);
                if (product) {
                    if (!categorySales[product.category]) {
                        categorySales[product.category] = 0;
                    }
                    categorySales[product.category] += item.total;
                }
            });
        });
        
        return categorySales;
    }
    
    exportReportToCSV(report, period) {
        const headers = ['Metric', 'Value'];
        const rows = [
            ['Report Period', period],
            ['Total Orders', report.totalOrders],
            ['Total Sales', report.totalSales],
            ['Total Tax', report.totalTax],
            ['Total Service Charge', report.totalServiceCharge],
            ['Average Order Value', report.averageOrderValue],
            ['Cash Payments', report.paymentMethods.cash],
            ['Card Payments', report.paymentMethods.card],
            ['QR Payments', report.paymentMethods.qr]
        ];
        
        const csvContent = [headers, ...rows]
            .map(row => row.join(','))
            .join('\n');
        
        return csvContent;
    }
}

// Create global instance
const reportsManager = new ReportsManager();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = reportsManager;
}

window.reportsManager = reportsManager;