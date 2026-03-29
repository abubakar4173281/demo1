/**
 * UI Module
 * Restaurant POS System - User Interface Management
 */

class UIManager {
    constructor() {
        this.currentView = 'pos';
        this.isLoading = false;
        this.notifications = [];
    }
    
    showLoading() {
        this.isLoading = true;
        const loader = document.getElementById('loadingOverlay');
        if (loader) {
            loader.style.display = 'flex';
        }
    }
    
    hideLoading() {
        this.isLoading = false;
        const loader = document.getElementById('loadingOverlay');
        if (loader) {
            loader.style.display = 'none';
        }
    }
    
    showToast(message, type = 'success') {
        const toast = document.getElementById('notificationToast');
        if (!toast) return;
        
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.style.display = 'block';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }
    
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'block';
        }
    }
    
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    updateCartCount(count) {
        const cartBadge = document.getElementById('cartCount');
        if (cartBadge) {
            cartBadge.textContent = count;
            cartBadge.style.display = count > 0 ? 'inline-block' : 'none';
        }
    }
    
    updateNotificationBadge(count) {
        const badge = document.getElementById('notificationCount');
        if (badge) {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'inline-block' : 'none';
        }
    }
    
    renderMenuItems(products, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        if (!products || products.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <p>No menu items available</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = products.map(product => `
            <div class="menu-item" data-id="${product.id}" onclick="window.addToCart && window.addToCart(${product.id})">
                <i class="fas ${this.getCategoryIcon(product.category)}"></i>
                <h4>${this.escapeHtml(product.name)}</h4>
                <div class="price">${window.formatCurrency ? window.formatCurrency(product.price) : '₨ ' + product.price}</div>
            </div>
        `).join('');
    }
    
    renderCartItems(cart, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        if (!cart || cart.length === 0) {
            container.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-basket"></i>
                    <p>No items in cart</p>
                    <span>Add items from the menu</span>
                </div>
            `;
            return;
        }
        
        container.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${this.escapeHtml(item.name)}</div>
                    <div class="cart-item-price">${window.formatCurrency ? window.formatCurrency(item.price) : '₨ ' + item.price} each</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="window.updateQuantity && window.updateQuantity(${index}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="window.updateQuantity && window.updateQuantity(${index}, 1)">+</button>
                </div>
                <div class="cart-item-total">${window.formatCurrency ? window.formatCurrency(item.total) : '₨ ' + item.total}</div>
                <button class="remove-item" onclick="window.removeFromCart && window.removeFromCart(${index})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
    }
    
    updateCartSummary(subtotal, tax, serviceCharge, total) {
        const subtotalElem = document.getElementById('subtotal');
        const taxElem = document.getElementById('taxAmount');
        const serviceElem = document.getElementById('serviceCharge');
        const totalElem = document.getElementById('totalAmount');
        
        if (subtotalElem) subtotalElem.textContent = window.formatCurrency ? window.formatCurrency(subtotal) : '₨ ' + subtotal.toFixed(2);
        if (taxElem) taxElem.textContent = window.formatCurrency ? window.formatCurrency(tax) : '₨ ' + tax.toFixed(2);
        if (serviceElem) serviceElem.textContent = window.formatCurrency ? window.formatCurrency(serviceCharge) : '₨ ' + serviceCharge.toFixed(2);
        if (totalElem) totalElem.textContent = window.formatCurrency ? window.formatCurrency(total) : '₨ ' + total.toFixed(2);
    }
    
    getCategoryIcon(categoryName) {
        const categories = JSON.parse(localStorage.getItem('pos_categories') || '[]');
        const category = categories.find(c => c.name === categoryName);
        return category ? category.icon : 'fa-utensils';
    }
    
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    toggleMobileMenu() {
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            sidebar.classList.toggle('open');
        }
    }
    
    updateDateTime() {
        const now = new Date();
        const timeElement = document.getElementById('currentTime');
        const dateElement = document.getElementById('currentDate');
        
        if (timeElement) {
            timeElement.textContent = now.toLocaleTimeString();
        }
        if (dateElement) {
            dateElement.textContent = now.toLocaleDateString('ur-PK', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
    }
    
    confirmDialog(message, onConfirm, onCancel) {
        if (confirm(message)) {
            if (onConfirm) onConfirm();
        } else {
            if (onCancel) onCancel();
        }
    }
}

// Create global instance
const uiManager = new UIManager();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = uiManager;
}

window.uiManager = uiManager;