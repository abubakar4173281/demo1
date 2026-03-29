/**
 * Events Module
 * Restaurant POS System - Event Handling
 */

class EventManager {
    constructor() {
        this.events = {};
        this.setupGlobalEvents();
    }
    
    setupGlobalEvents() {
        // Mobile menu toggle
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => {
                uiManager.toggleMobileMenu();
            });
        }
        
        // Close modals on outside click
        window.addEventListener('click', (event) => {
            if (event.target.classList.contains('modal')) {
                event.target.style.display = 'none';
            }
        });
        
        // Handle before unload
        window.addEventListener('beforeunload', (e) => {
            const cart = JSON.parse(localStorage.getItem('pos_current_cart') || '[]');
            if (cart.length > 0) {
                const message = 'You have items in your cart. Are you sure you want to leave?';
                e.returnValue = message;
                return message;
            }
        });
        
        // Update date/time every second
        setInterval(() => {
            uiManager.updateDateTime();
        }, 1000);
    }
    
    on(event, callback) {
        if (!this.events[event]) {
            this.events[event] = [];
        }
        this.events[event].push(callback);
    }
    
    off(event, callback) {
        if (!this.events[event]) return;
        this.events[event] = this.events[event].filter(cb => cb !== callback);
    }
    
    emit(event, data) {
        if (!this.events[event]) return;
        this.events[event].forEach(callback => callback(data));
    }
    
    setupSearchInput(inputId, onSearch) {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('input', debounce(() => {
                onSearch(input.value);
            }, 300));
        }
    }
    
    setupCategoryFilters(containerId, onFilter) {
        const container = document.getElementById(containerId);
        if (container) {
            container.addEventListener('click', (e) => {
                const btn = e.target.closest('.cat-filter');
                if (btn) {
                    document.querySelectorAll('.cat-filter').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    onFilter(btn.dataset.cat);
                }
            });
        }
    }
    
    setupQuantityButtons() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('qty-btn')) {
                const index = e.target.dataset.index;
                const change = parseInt(e.target.dataset.change);
                if (window.updateQuantity) {
                    window.updateQuantity(index, change);
                }
            }
        });
    }
}

// Create global instance
const eventManager = new EventManager();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = eventManager;
}

window.eventManager = eventManager;