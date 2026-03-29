/**
 * WhatsApp Module
 * Restaurant POS System - WhatsApp Integration
 */

class WhatsAppManager {
    constructor() {
        this.settings = null;
        this.loadSettings();
    }
    
    loadSettings() {
        this.settings = JSON.parse(localStorage.getItem('pos_settings') || '{}');
    }
    
    sendReceipt(order, phoneNumber = null) {
        const whatsappNumber = phoneNumber || this.settings.whatsappNumber;
        
        if (!whatsappNumber) {
            console.error('WhatsApp number not configured');
            return false;
        }
        
        const message = this.generateReceiptMessage(order);
        const encodedMessage = encodeURIComponent(message);
        const cleanNumber = this.cleanPhoneNumber(whatsappNumber);
        
        window.open(`https://wa.me/${cleanNumber}?text=${encodedMessage}`, '_blank');
        return true;
    }
    
    generateReceiptMessage(order) {
        const settings = this.settings;
        const currencySymbol = settings.currencySymbol || '₨';
        
        let message = `*${settings.shopName || 'Restaurant POS'}*\n`;
        message += `${'='.repeat(30)}\n`;
        message += `Receipt #: ${order.receiptNumber || order.id}\n`;
        message += `Date: ${new Date(order.date).toLocaleString()}\n`;
        message += `Customer: ${order.customerName || 'Walk-in Customer'}\n`;
        message += `${'-'.repeat(30)}\n\n`;
        
        order.items.forEach(item => {
            message += `${item.quantity}x ${item.name}\n`;
            message += `   ${currencySymbol} ${item.total.toFixed(2)}\n`;
        });
        
        message += `\n${'-'.repeat(30)}\n`;
        message += `Subtotal: ${currencySymbol} ${order.subtotal.toFixed(2)}\n`;
        
        if (order.tax > 0) {
            message += `Tax (${settings.taxRate || 0}%): ${currencySymbol} ${order.tax.toFixed(2)}\n`;
        }
        
        if (order.serviceCharge > 0) {
            message += `Service Charge: ${currencySymbol} ${order.serviceCharge.toFixed(2)}\n`;
        }
        
        message += `${'='.repeat(30)}\n`;
        message += `*TOTAL: ${currencySymbol} ${order.total.toFixed(2)}*\n`;
        message += `${'='.repeat(30)}\n\n`;
        
        if (order.paymentMethod) {
            message += `Payment Method: ${this.getPaymentMethodName(order.paymentMethod)}\n`;
        }
        
        if (order.cashReceived) {
            message += `Cash Received: ${currencySymbol} ${order.cashReceived.toFixed(2)}\n`;
            message += `Change Due: ${currencySymbol} ${order.changeDue.toFixed(2)}\n`;
        }
        
        if (order.notes) {
            message += `\nNotes: ${order.notes}\n`;
        }
        
        message += `\n${settings.receiptFooter || 'Thank you for your business!'}\n`;
        message += `Please visit again!`;
        
        return message;
    }
    
    getPaymentMethodName(method) {
        const methods = {
            'cash': 'Cash',
            'card': 'Credit/Debit Card',
            'qr': 'QR Code',
            'online': 'Online Payment'
        };
        return methods[method] || method;
    }
    
    cleanPhoneNumber(phone) {
        // Remove all non-numeric characters
        let cleaned = phone.replace(/\D/g, '');
        
        // Remove leading 0 if present
        if (cleaned.startsWith('0')) {
            cleaned = cleaned.substring(1);
        }
        
        // Add 92 prefix if not present
        if (!cleaned.startsWith('92')) {
            cleaned = '92' + cleaned;
        }
        
        return cleaned;
    }
    
    sendTestMessage() {
        const testOrder = {
            id: Date.now(),
            receiptNumber: 'TEST-001',
            date: new Date().toISOString(),
            customerName: 'Test Customer',
            items: [
                { name: 'Chicken Biryani', quantity: 1, price: 350, total: 350 },
                { name: 'Cold Drink', quantity: 2, price: 60, total: 120 }
            ],
            subtotal: 470,
            tax: 47,
            total: 517,
            paymentMethod: 'cash',
            cashReceived: 600,
            changeDue: 83,
            notes: 'Extra spicy please'
        };
        
        this.sendReceipt(testOrder);
    }
}

// Create global instance
const whatsappManager = new WhatsAppManager();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = whatsappManager;
}

window.whatsappManager = whatsappManager;