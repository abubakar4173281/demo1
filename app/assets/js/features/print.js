/**
 * Print Module
 * Restaurant POS System - Printing Functionality
 */

class PrintManager {
    constructor() {
        this.settings = null;
        this.loadSettings();
    }
    
    loadSettings() {
        this.settings = JSON.parse(localStorage.getItem('pos_settings') || '{}');
    }
    
    printReceipt(order) {
        const receiptHTML = this.generateReceiptHTML(order);
        const printWindow = window.open('', '_blank');
        
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Print Receipt</title>
                <style>
                    @media print {
                        body { margin: 0; padding: 0; }
                        .no-print { display: none; }
                    }
                    .print-btn {
                        padding: 10px 20px;
                        margin: 20px;
                        cursor: pointer;
                        background: #3498db;
                        color: white;
                        border: none;
                        border-radius: 5px;
                    }
                </style>
            </head>
            <body>
                ${receiptHTML}
                <div class="no-print" style="text-align: center; margin-top: 20px;">
                    <button class="print-btn" onclick="window.print();">Print Receipt</button>
                </div>
                <script>
                    window.onload = function() {
                        if (${this.settings.autoPrint || false}) {
                            window.print();
                        }
                    }
                <\/script>
            </body>
            </html>
        `);
        
        printWindow.document.close();
        return true;
    }
    
    generateReceiptHTML(order) {
        const settings = this.settings;
        const currencySymbol = settings.currencySymbol || '₨';
        
        return `
            <div style="font-family: 'Courier New', monospace; max-width: 300px; margin: 0 auto; padding: 20px;">
                <div style="text-align: center; border-bottom: 1px dashed #ccc; padding-bottom: 10px; margin-bottom: 10px;">
                    <h3 style="margin: 0;">${this.escapeHtml(settings.shopName || 'Restaurant POS')}</h3>
                    <p style="font-size: 11px; margin: 5px 0;">${this.escapeHtml(settings.shopAddress || '')}</p>
                    <p style="font-size: 11px;">Tel: ${this.escapeHtml(settings.shopPhone || '')}</p>
                </div>
                
                <div style="font-size: 11px; margin-bottom: 10px;">
                    <div><strong>Receipt #:</strong> ${order.receiptNumber || order.id}</div>
                    <div><strong>Date:</strong> ${new Date(order.date).toLocaleString()}</div>
                    <div><strong>Customer:</strong> ${this.escapeHtml(order.customerName || 'Walk-in Customer')}</div>
                </div>
                
                <div style="border-bottom: 1px dashed #ccc; margin-bottom: 10px;">
                    ${order.items.map(item => `
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 11px;">
                            <span>${item.quantity}x ${this.escapeHtml(item.name)}</span>
                            <span>${currencySymbol} ${item.total.toFixed(2)}</span>
                        </div>
                    `).join('')}
                </div>
                
                <div style="margin-bottom: 10px;">
                    <div style="display: flex; justify-content: space-between; font-size: 11px;">
                        <span>Subtotal:</span>
                        <span>${currencySymbol} ${order.subtotal.toFixed(2)}</span>
                    </div>
                    ${order.tax > 0 ? `
                    <div style="display: flex; justify-content: space-between; font-size: 11px;">
                        <span>Tax (${settings.taxRate || 0}%):</span>
                        <span>${currencySymbol} ${order.tax.toFixed(2)}</span>
                    </div>
                    ` : ''}
                    <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; border-top: 1px solid #000; margin-top: 5px; padding-top: 5px;">
                        <span>TOTAL:</span>
                        <span>${currencySymbol} ${order.total.toFixed(2)}</span>
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 15px; padding-top: 10px; border-top: 1px dashed #ccc; font-size: 10px;">
                    <div>${settings.receiptFooter || 'Thank you for your business!'}</div>
                    <div>Please come again</div>
                </div>
            </div>
        `;
    }
    
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    testPrint() {
        const testOrder = {
            id: Date.now(),
            receiptNumber: 'TEST-001',
            date: new Date().toISOString(),
            customerName: 'Test Customer',
            items: [
                { name: 'Test Item 1', quantity: 1, price: 100, total: 100 },
                { name: 'Test Item 2', quantity: 2, price: 50, total: 100 }
            ],
            subtotal: 200,
            tax: 20,
            total: 220
        };
        
        this.printReceipt(testOrder);
    }
}

// Create global instance
const printManager = new PrintManager();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = printManager;
}

window.printManager = printManager;