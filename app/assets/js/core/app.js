/**
 * Main Application Entry Point
 * Restaurant POS System - Core Application
 */

class RestaurantPOS {
    constructor() {
        this.initialized = false;
        this.currentCart = [];
        this.currentOrderNotes = '';
        this.selectedCustomer = 'walkin';
        this.selectedPaymentMethod = null;
        this.settings = {};
    }
    
    async init() {
        console.log('Initializing Restaurant POS System...');
        
        try {
            // Initialize database
            await db.init();
            
            // Load settings
            this.loadSettings();
            
            // Load current cart
            this.loadCart();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Load menu items
            this.loadMenuItems();
            
            // Update cart display
            this.updateCartDisplay();
            
            // Set initialized flag
            this.initialized = true;
            
            console.log('POS System Ready!');
            uiManager.showToast('System Ready', 'success');
            
        } catch (error) {
            console.error('Initialization failed:', error);
            uiManager.showToast('Initialization failed', 'error');
        }
    }
    
    loadSettings() {
        this.settings = JSON.parse(localStorage.getItem('pos_settings') || '{}');
        
        // Update currency formatter
        if (window.formatCurrency) {
            // Currency will use settings
        }
    }
    
    loadCart() {
        const savedCart = localStorage.getItem('pos_current_cart');
        if (savedCart) {
            this.currentCart = JSON.parse(savedCart);
        }
        
        const savedNotes = localStorage.getItem('pos_current_notes');
        if (savedNotes) {
            this.currentOrderNotes = savedNotes;
            const notesInput = document.getElementById('orderNotes');
            if (notesInput) {
                notesInput.value = savedNotes;
            }
        }
    }
    
    saveCart() {
        localStorage.setItem('pos_current_cart', JSON.stringify(this.currentCart));
        localStorage.setItem('pos_current_notes', this.currentOrderNotes);
    }
    
    setupEventListeners() {
        // Clear cart button
        const clearBtn = document.getElementById('clearCartBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearCart());
        }
        
        // Hold order button
        const holdBtn = document.getElementById('holdOrderBtn');
        if (holdBtn) {
            holdBtn.addEventListener('click', () => this.showHoldOrderModal());
        }
        
        // Complete order button
        const completeBtn = document.getElementById('completeOrderBtn');
        if (completeBtn) {
            completeBtn.addEventListener('click', () => this.completeOrder());
        }
        
        // Add customer button
        const addCustomerBtn = document.getElementById('addCustomerBtn');
        if (addCustomerBtn) {
            addCustomerBtn.addEventListener('click', () => uiManager.showModal('customerModal'));
        }
        
        // Customer select
        const customerSelect = document.getElementById('customerSelect');
        if (customerSelect) {
            customerSelect.addEventListener('change', (e) => {
                this.selectedCustomer = e.target.value;
            });
        }
        
        // Order notes
        const notesInput = document.getElementById('orderNotes');
        if (notesInput) {
            notesInput.addEventListener('input', (e) => {
                this.currentOrderNotes = e.target.value;
                this.saveCart();
            });
        }
        
        // Search input
        const searchInput = document.getElementById('searchMenu');
        if (searchInput) {
            searchInput.addEventListener('input', debounce((e) => {
                this.filterMenuItems(e.target.value);
            }, 300));
        }
        
        // Payment method selection
        document.querySelectorAll('.payment-method-inline').forEach(el => {
            el.addEventListener('click', (e) => {
                const method = el.dataset.method;
                this.selectPaymentMethod(method);
            });
        });
        
        // Cash input
        const cashInput = document.getElementById('cashReceivedInline');
        if (cashInput) {
            cashInput.addEventListener('input', () => this.calculateChange());
        }
    }
    
    addToCart(productId) {
        const products = DatabaseQueries.getActiveProducts();
        const product = products.find(p => p.id == productId);
        
        if (!product) return;
        
        const existingItem = this.currentCart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity++;
            existingItem.total = existingItem.price * existingItem.quantity;
        } else {
            this.currentCart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1,
                total: product.price
            });
        }
        
        this.saveCart();
        this.updateCartDisplay();
        uiManager.showToast(`${product.name} added to cart`, 'success');
    }
    
    updateQuantity(index, change) {
        const item = this.currentCart[index];
        if (!item) return;
        
        item.quantity += change;
        
        if (item.quantity <= 0) {
            this.removeFromCart(index);
        } else {
            item.total = item.price * item.quantity;
            this.saveCart();
            this.updateCartDisplay();
        }
    }
    
    removeFromCart(index) {
        this.currentCart.splice(index, 1);
        this.saveCart();
        this.updateCartDisplay();
        uiManager.showToast('Item removed from cart', 'info');
    }
    
    clearCart() {
        uiManager.confirmDialog('Clear entire cart?', () => {
            this.currentCart = [];
            this.currentOrderNotes = '';
            const notesInput = document.getElementById('orderNotes');
            if (notesInput) notesInput.value = '';
            this.saveCart();
            this.updateCartDisplay();
            uiManager.showToast('Cart cleared', 'info');
        });
    }
    
    updateCartDisplay() {
        const subtotal = this.currentCart.reduce((sum, item) => sum + item.total, 0);
        const taxRate = (this.settings.taxRate || 0) / 100;
        const serviceRate = (this.settings.serviceChargeRate || 0) / 100;
        const tax = subtotal * taxRate;
        const serviceCharge = subtotal * serviceRate;
        const total = subtotal + tax + serviceCharge;
        
        uiManager.renderCartItems(this.currentCart, 'cartItems');
        uiManager.updateCartSummary(subtotal, tax, serviceCharge, total);
        uiManager.updateCartCount(this.currentCart.length);
    }
    
    loadMenuItems() {
        const products = DatabaseQueries.getActiveProducts();
        uiManager.renderMenuItems(products, 'menuGrid');
        this.loadCategoryFilters();
    }
    
    loadCategoryFilters() {
        const categories = DatabaseQueries.getAllCategories();
        const container = document.getElementById('categoryFilters');
        
        if (!container) return;
        
        container.innerHTML = '<button class="cat-filter active" data-cat="all" onclick="app.filterByCategory(\'all\')">All Items</button>';
        
        categories.forEach(cat => {
            container.innerHTML += `
                <button class="cat-filter" data-cat="${cat.name}" onclick="app.filterByCategory('${cat.name}')">
                    <i class="fas ${cat.icon}"></i> ${cat.name}
                </button>
            `;
        });
    }
    
    filterByCategory(category) {
        let products = DatabaseQueries.getActiveProducts();
        const searchTerm = document.getElementById('searchMenu')?.value || '';
        
        if (category !== 'all') {
            products = products.filter(p => p.category === category);
        }
        
        if (searchTerm) {
            products = products.filter(p => 
                p.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        
        uiManager.renderMenuItems(products, 'menuGrid');
        
        // Update active state
        document.querySelectorAll('.cat-filter').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.cat === category) {
                btn.classList.add('active');
            }
        });
    }
    
    filterMenuItems(searchTerm) {
        let products = DatabaseQueries.getActiveProducts();
        const activeCategory = document.querySelector('.cat-filter.active')?.dataset.cat || 'all';
        
        if (activeCategory !== 'all') {
            products = products.filter(p => p.category === activeCategory);
        }
        
        if (searchTerm) {
            products = products.filter(p => 
                p.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        
        uiManager.renderMenuItems(products, 'menuGrid');
    }
    
    selectPaymentMethod(method) {
        this.selectedPaymentMethod = method;
        
        // Update UI
        document.querySelectorAll('.payment-method-inline').forEach(el => {
            el.classList.remove('selected');
        });
        document.querySelector(`[data-method="${method}"]`).classList.add('selected');
        
        // Show/hide cash input
        const cashSection = document.getElementById('cashInputSection');
        if (cashSection) {
            cashSection.style.display = method === 'cash' ? 'block' : 'none';
        }
    }
    
    calculateChange() {
        const cashInput = document.getElementById('cashReceivedInline');
        const changeDiv = document.getElementById('changeDueInline');
        
        if (!cashInput || !changeDiv) return;
        
        const cashReceived = parseFloat(cashInput.value) || 0;
        const total = this.calculateTotal();
        const change = cashReceived - total;
        
        if (cashReceived >= total && cashReceived > 0) {
            changeDiv.textContent = `Change Due: ${formatCurrency(change)}`;
            changeDiv.style.display = 'block';
            changeDiv.style.background = '#e8f5e9';
            changeDiv.style.color = '#2e7d32';
        } else if (cashReceived > 0 && cashReceived < total) {
            changeDiv.textContent = `Insufficient: Need ${formatCurrency(total - cashReceived)} more`;
            changeDiv.style.display = 'block';
            changeDiv.style.background = '#ffebee';
            changeDiv.style.color = '#c62828';
        } else {
            changeDiv.style.display = 'none';
        }
    }
    
    calculateTotal() {
        const subtotal = this.currentCart.reduce((sum, item) => sum + item.total, 0);
        const taxRate = (this.settings.taxRate || 0) / 100;
        const serviceRate = (this.settings.serviceChargeRate || 0) / 100;
        const tax = subtotal * taxRate;
        const serviceCharge = subtotal * serviceRate;
        return subtotal + tax + serviceCharge;
    }
    
    completeOrder() {
        if (this.currentCart.length === 0) {
            uiManager.showToast('Cart is empty', 'error');
            return;
        }
        
        if (!this.selectedPaymentMethod) {
            uiManager.showToast('Select payment method', 'error');
            return;
        }
        
        const total = this.calculateTotal();
        
        if (this.selectedPaymentMethod === 'cash') {
            const cashReceived = parseFloat(document.getElementById('cashReceivedInline')?.value) || 0;
            if (cashReceived < total) {
                uiManager.showToast('Insufficient cash', 'error');
                return;
            }
        }
        
        // Create order
        const subtotal = this.currentCart.reduce((sum, item) => sum + item.total, 0);
        const taxRate = (this.settings.taxRate || 0) / 100;
        const serviceRate = (this.settings.serviceChargeRate || 0) / 100;
        const tax = subtotal * taxRate;
        const serviceCharge = subtotal * serviceRate;
        
        const order = {
            items: [...this.currentCart],
            subtotal: subtotal,
            tax: tax,
            serviceCharge: serviceCharge,
            total: total,
            customerId: this.selectedCustomer !== 'walkin' ? this.selectedCustomer : null,
            customerName: this.getCustomerName(),
            notes: this.currentOrderNotes,
            paymentMethod: this.selectedPaymentMethod,
            cashReceived: this.selectedPaymentMethod === 'cash' ? parseFloat(document.getElementById('cashReceivedInline')?.value) || 0 : null,
            changeDue: this.selectedPaymentMethod === 'cash' ? (parseFloat(document.getElementById('cashReceivedInline')?.value) || 0) - total : 0
        };
        
        const savedOrder = DatabaseQueries.saveOrder(order);
        
        // Save order ID for receipt
        localStorage.setItem('currentReceiptOrderId', savedOrder.id);
        localStorage.setItem('currentReceiptOrder', JSON.stringify(savedOrder));
        
        // Clear cart
        this.currentCart = [];
        this.currentOrderNotes = '';
        this.selectedPaymentMethod = null;
        this.saveCart();
        this.updateCartDisplay();
        
        // Reset payment UI
        document.querySelectorAll('.payment-method-inline').forEach(el => {
            el.classList.remove('selected');
        });
        const cashSection = document.getElementById('cashInputSection');
        if (cashSection) cashSection.style.display = 'none';
        const cashInput = document.getElementById('cashReceivedInline');
        if (cashInput) cashInput.value = '';
        
        uiManager.showToast('Order completed!', 'success');
        
        // Open receipt
        window.open('receipt.html', '_blank');
    }
    
    getCustomerName() {
        if (this.selectedCustomer === 'walkin') {
            return 'Walk-in Customer';
        }
        const customers = DatabaseQueries.getAllCustomers();
        const customer = customers.find(c => c.id == this.selectedCustomer);
        return customer ? customer.name : 'Walk-in Customer';
    }
    
    showHoldOrderModal() {
        if (this.currentCart.length === 0) {
            uiManager.showToast('Cart is empty', 'error');
            return;
        }
        uiManager.showModal('holdOrderModal');
        this.displayHeldOrders();
    }
    
    holdOrder() {
        const orderName = document.getElementById('holdOrderName')?.value;
        if (!orderName) {
            uiManager.showToast('Enter order name', 'error');
            return;
        }
        
        const heldOrder = {
            name: orderName,
            cart: [...this.currentCart],
            notes: this.currentOrderNotes,
            customer: this.selectedCustomer,
            date: new Date().toISOString()
        };
        
        DatabaseQueries.saveHeldOrder(heldOrder);
        
        // Clear cart
        this.currentCart = [];
        this.currentOrderNotes = '';
        this.saveCart();
        this.updateCartDisplay();
        
        uiManager.hideModal('holdOrderModal');
        document.getElementById('holdOrderName').value = '';
        uiManager.showToast('Order held successfully', 'success');
    }
    
    displayHeldOrders() {
        const heldOrders = DatabaseQueries.getAllHeldOrders();
        const container = document.getElementById('heldOrdersList');
        
        if (!container) return;
        
        if (heldOrders.length === 0) {
            container.innerHTML = '<p style="text-align:center; color:#999;">No held orders</p>';
            return;
        }
        
        container.innerHTML = heldOrders.map(order => `
            <div style="background:#f8f9fa; padding:10px; margin-bottom:10px; border-radius:8px;">
                <div style="font-weight:bold;">${this.escapeHtml(order.name)}</div>
                <small>${new Date(order.date).toLocaleString()}</small>
                <div style="margin-top:8px;">
                    <button class="btn btn-primary" style="padding:5px 10px; font-size:12px;" onclick="app.loadHeldOrder(${order.id})">Load Order</button>
                </div>
            </div>
        `).join('');
    }
    
    loadHeldOrder(orderId) {
        const heldOrders = DatabaseQueries.getAllHeldOrders();
        const order = heldOrders.find(o => o.id == orderId);
        
        if (order) {
            this.currentCart = order.cart;
            this.currentOrderNotes = order.notes || '';
            this.selectedCustomer = order.customer || 'walkin';
            
            const notesInput = document.getElementById('orderNotes');
            if (notesInput) notesInput.value = this.currentOrderNotes;
            
            const customerSelect = document.getElementById('customerSelect');
            if (customerSelect) customerSelect.value = this.selectedCustomer;
            
            this.saveCart();
            this.updateCartDisplay();
            
            DatabaseQueries.deleteHeldOrder(orderId);
            uiManager.hideModal('holdOrderModal');
            uiManager.showToast('Order loaded successfully', 'success');
        }
    }
    
    saveCustomer() {
        const name = document.getElementById('customerName')?.value;
        const phone = document.getElementById('customerPhone')?.value;
        const email = document.getElementById('customerEmail')?.value;
        
        if (!name) {
            uiManager.showToast('Enter customer name', 'error');
            return;
        }
        
        const customer = { name, phone, email };
        DatabaseQueries.saveCustomer(customer);
        
        uiManager.hideModal('customerModal');
        
        // Clear form
        document.getElementById('customerName').value = '';
        document.getElementById('customerPhone').value = '';
        document.getElementById('customerEmail').value = '';
        
        // Refresh customer select
        this.loadCustomerSelect();
        
        uiManager.showToast('Customer added successfully', 'success');
    }
    
    loadCustomerSelect() {
        const customers = DatabaseQueries.getAllCustomers();
        const select = document.getElementById('customerSelect');
        
        if (!select) return;
        
        select.innerHTML = '<option value="walkin">Walk-in Customer</option>';
        
        customers.forEach(customer => {
            select.innerHTML += `<option value="${customer.id}">${this.escapeHtml(customer.name)}</option>`;
        });
    }
    
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Create global app instance
const app = new RestaurantPOS();

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});

// Make functions globally available
window.app = app;
window.addToCart = (id) => app.addToCart(id);
window.updateQuantity = (index, change) => app.updateQuantity(index, change);
window.removeFromCart = (index) => app.removeFromCart(index);
window.clearCart = () => app.clearCart();
window.completeOrder = () => app.completeOrder();
window.selectPaymentMethod = (method) => app.selectPaymentMethod(method);
window.filterByCategory = (category) => app.filterByCategory(category);
window.holdOrder = () => app.holdOrder();
window.loadHeldOrder = (id) => app.loadHeldOrder(id);
window.saveCustomer = () => app.saveCustomer();