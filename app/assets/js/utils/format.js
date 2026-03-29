/**
 * Formatting Utilities
 * Restaurant POS System - Pakistani Rupee Formatting
 */

// Get settings
function getSettings() {
    return JSON.parse(localStorage.getItem('pos_settings') || '{}');
}

// Format currency (Pakistani Rupee)
function formatCurrency(amount) {
    const settings = getSettings();
    const currencySymbol = settings.currencySymbol || '₨';
    
    // Format with Pakistani number format
    const formatted = new Intl.NumberFormat('ur-PK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
    
    return `${currencySymbol} ${formatted}`;
}

// Format number with commas
function formatNumber(num) {
    return new Intl.NumberFormat('ur-PK').format(num);
}

// Format date
function formatDate(date, format = 'MM/DD/YYYY') {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    
    const formats = {
        'YYYY-MM-DD': `${year}-${month}-${day}`,
        'MM/DD/YYYY': `${month}/${day}/${year}`,
        'DD/MM/YYYY': `${day}/${month}/${year}`,
        'MM/DD/YYYY HH:mm': `${month}/${day}/${year} ${hours}:${minutes}`,
        'YYYY-MM-DD HH:mm:ss': `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
        'full': d.toLocaleString('ur-PK'),
        'date': d.toLocaleDateString('ur-PK'),
        'time': d.toLocaleTimeString('ur-PK')
    };
    
    return formats[format] || formats['MM/DD/YYYY'];
}

// Time ago
function timeAgo(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    
    return Math.floor(seconds) + ' seconds ago';
}

// Format phone number (Pakistan format)
function formatPhoneNumber(phoneNumber) {
    const cleaned = ('' + phoneNumber).replace(/\D/g, '');
    
    if (cleaned.length === 11 && cleaned.startsWith('03')) {
        return `+92 ${cleaned.slice(1, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
    }
    
    if (cleaned.length === 12 && cleaned.startsWith('923')) {
        return `+92 ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)} ${cleaned.slice(9)}`;
    }
    
    return phoneNumber;
}

// Format percentage
function formatPercentage(value, decimals = 2) {
    return `${value.toFixed(decimals)}%`;
}

// Format decimal
function formatDecimal(value, decimals = 2) {
    return value.toFixed(decimals);
}

// Format order status
function formatOrderStatus(status) {
    const statusMap = {
        'pending': 'Pending',
        'completed': 'Completed',
        'cancelled': 'Cancelled',
        'refunded': 'Refunded'
    };
    return statusMap[status] || status;
}

// Format payment method
function formatPaymentMethod(method) {
    const methodMap = {
        'cash': 'Cash',
        'card': 'Credit/Debit Card',
        'qr': 'QR Code',
        'online': 'Online Payment'
    };
    return methodMap[method] || method;
}

// Format address
function formatAddress(address) {
    if (typeof address === 'string') return address;
    const parts = [];
    if (address.street) parts.push(address.street);
    if (address.city) parts.push(address.city);
    if (address.state) parts.push(address.state);
    if (address.zip) parts.push(address.zip);
    return parts.join(', ');
}

// Format initials
function formatInitials(name) {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

// Format slug
function formatSlug(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

// Format JSON
function formatJSON(obj) {
    return JSON.stringify(obj, null, 2);
}

// Format receipt number
function formatReceiptNumber(number, prefix = 'RCPT') {
    return `${prefix}-${String(number).padStart(8, '0')}`;
}

// Format invoice number
function formatInvoiceNumber(number, prefix = 'INV') {
    return `${prefix}-${String(number).padStart(8, '0')}`;
}

// Format order number
function formatOrderNumber(number) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}${month}-${String(number).padStart(6, '0')}`;
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        formatCurrency, formatNumber, formatDate, timeAgo,
        formatPhoneNumber, formatPercentage, formatDecimal,
        formatOrderStatus, formatPaymentMethod, formatAddress,
        formatInitials, formatSlug, formatJSON,
        formatReceiptNumber, formatInvoiceNumber, formatOrderNumber
    };
}

// Make globally available
window.formatCurrency = formatCurrency;
window.formatDate = formatDate;
window.timeAgo = timeAgo;
window.formatPhoneNumber = formatPhoneNumber;