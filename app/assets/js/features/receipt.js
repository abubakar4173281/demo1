/**
 * Receipt Module
 * Restaurant POS System - Receipt Generation
 */

class ReceiptGenerator {
    constructor() {
        this.settings = null;
        this.loadSettings();
    }
    
    loadSettings() {
        this.settings = JSON.parse(localStorage.getItem('pos_settings') || '{}');
    }
    
    generateReceipt(order) {
        const settings = this.settings;
        
        const receipt = {
            shopInfo: {
                name: settings.shopName || 'Restaurant POS',
                address: settings.shopAddress || '',
                phone: settings.shopPhone || '',
                email: settings.shopEmail || ''
            },
            orderInfo: {
                id: order.id,
                orderNumber: order.orderNumber,
                receiptNumber: order.receiptNumber,
                date: new Date(order.date).toLocaleString('ur-PK'),
                cashier: 'Admin',
                customer: order.customerName || 'Walk-in Customer',
                customerPhone: order.customerPhone || '',
                paymentMethod: order.paymentMethod,
                paymentStatus: order.paymentStatus
            },
            items: order.items.map(item => ({
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                total: item.total
            })),
            summary: {
                subtotal: order.subtotal,
                tax: order.tax,
                taxRate: settings.taxRate || 0,
                taxName: settings.taxName || 'GST',
                serviceCharge: order.serviceCharge,
                serviceChargeRate: settings.serviceChargeRate || 0,
                serviceChargeName: settings.serviceChargeName || 'Service Charge',
                discount: order.discount,
                discountRate: order.discountRate || 0,
                total: order.total
            },
            paymentDetails: {
                method: order.paymentMethod,
                cashReceived: order.cashReceived,
                changeDue: order.changeDue
            },
            notes: order.notes,
            footer: settings.receiptFooter || 'Thank you for your business!',
            currencySymbol: settings.currencySymbol || '₨'
        };
        
        return receipt;
    }
    
    generateHTMLReceipt(order) {
        const receipt = this.generateReceipt(order);
        const currencySymbol = receipt.currencySymbol;
        
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Receipt - ${receipt.orderInfo.receiptNumber}</title>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body {
                        font-family: 'Courier New', monospace;
                        background: #f5f5f5;
                        padding: 20px;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        min-height: 100vh;
                    }
                    .receipt {
                        max-width: 400px;
                        background: white;
                        padding: 20px;
                        border-radius: 10px;
                        box-shadow: 0 10px 40px rgba(0,0,0,0.1);
                    }
                    .header { text-align: center; border-bottom: 1px dashed #ccc; padding-bottom: 15px; margin-bottom: 15px; }
                    .shop-name { font-size: 20px; font-weight: bold; margin-bottom: 5px; }
                    .shop-details { font-size: 11px; color: #666; margin: 3px 0; }
                    .order-details { font-size: 12px; margin-bottom: 15px; border-bottom: 1px dashed #ccc; padding-bottom: 10px; }
                    .order-details div { margin: 3px 0; }
                    .items { border-bottom: 1px dashed #ccc; margin-bottom: 15px; }
                    .item { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px; }
                    .summary { margin-bottom: 15px; }
                    .summary-row { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 12px; }
                    .total { font-weight: bold; font-size: 16px; border-top: 1px solid #000; padding-top: 8px; margin-top: 8px; }
                    .payment-details { background: #f8f9fa; padding: 12px; border-radius: 6px; margin: 15px 0; border: 1px solid #e0e0e0; }
                    .payment-details h4 { font-size: 13px; margin-bottom: 10px; }
                    .payment-row { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 12px; }
                    .footer { text-align: center; margin-top: 20px; padding-top: 15px; border-top: 1px dashed #ccc; font-size: 10px; color: #666; }
                    @media print {
                        body { background: white; padding: 0; }
                        .receipt { box-shadow: none; padding: 0; }
                    }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <div class="header">
                        <div class="shop-name">${this.escapeHtml(receipt.shopInfo.name)}</div>
                        <div class="shop-details">${this.escapeHtml(receipt.shopInfo.address)}</div>
                        <div class="shop-details">Tel: ${this.escapeHtml(receipt.shopInfo.phone)}</div>
                    </div>
                    
                    <div class="order-details">
                        <div><strong>Receipt #:</strong> ${receipt.orderInfo.receiptNumber}</div>
                        <div><strong>Order #:</strong> ${receipt.orderInfo.orderNumber}</div>
                        <div><strong>Date:</strong> ${receipt.orderInfo.date}</div>
                        <div><strong>Customer:</strong> ${this.escapeHtml(receipt.orderInfo.customer)}</div>
                        ${receipt.notes ? `<div><strong>Notes:</strong> ${this.escapeHtml(receipt.notes)}</div>` : ''}
                    </div>
                    
                    <div class="items">
                        ${receipt.items.map(item => `
                            <div class="item">
                                <span>${item.quantity}x ${this.escapeHtml(item.name)}</span>
                                <span>${currencySymbol} ${item.total.toFixed(2)}</span>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="summary">
                        <div class="summary-row">
                            <span>Subtotal:</span>
                            <span>${currencySymbol} ${receipt.summary.subtotal.toFixed(2)}</span>
                        </div>
                        ${receipt.summary.tax > 0 ? `
                        <div class="summary-row">
                            <span>${receipt.summary.taxName} (${receipt.summary.taxRate}%):</span>
                            <span>${currencySymbol} ${receipt.summary.tax.toFixed(2)}</span>
                        </div>
                        ` : ''}
                        ${receipt.summary.serviceCharge > 0 ? `
                        <div class="summary-row">
                            <span>${receipt.summary.serviceChargeName} (${receipt.summary.serviceChargeRate}%):</span>
                            <span>${currencySymbol} ${receipt.summary.serviceCharge.toFixed(2)}</span>
                        </div>
                        ` : ''}
                        <div class="summary-row total">
                            <span>TOTAL:</span>
                            <span>${currencySymbol} ${receipt.summary.total.toFixed(2)}</span>
                        </div>
                    </div>
                    
                    <div class="payment-details">
                        <h4>Payment Details</h4>
                        <div class="payment-row">
                            <span>Payment Method:</span>
                            <span><strong>${this.getPaymentMethodName(receipt.paymentDetails.method)}</strong></span>
                        </div>
                        ${receipt.paymentDetails.cashReceived ? `
                        <div class="payment-row">
                            <span>Cash Received:</span>
                            <span>${currencySymbol} ${receipt.paymentDetails.cashReceived.toFixed(2)}</span>
                        </div>
                        <div class="payment-row">
                            <span>Change Due:</span>
                            <span>${currencySymbol} ${receipt.paymentDetails.changeDue.toFixed(2)}</span>
                        </div>
                        ` : ''}
                        <div class="payment-row">
                            <span>Status:</span>
                            <span><strong style="color: #27ae60;">Paid</strong></span>
                        </div>
                    </div>
                    
                    <div class="footer">
                        <div>${receipt.footer}</div>
                        <div>Please come again</div>
                        <div style="margin-top: 8px;">** This is a computer generated receipt **</div>
                    </div>
                </div>
            </body>
            </html>
        `;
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
    
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    printReceipt(order) {
        const receiptHTML = this.generateHTMLReceipt(order);
        const printWindow = window.open('', '_blank');
        printWindow.document.write(receiptHTML);
        printWindow.document.close();
        printWindow.print();
        return true;
    }
}

// Create global instance
const receiptGenerator = new ReceiptGenerator();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = receiptGenerator;
}

window.receiptGenerator = receiptGenerator;