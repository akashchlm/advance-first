// Header Component JavaScript - Annamalaiyar Pooja Shop

// Initialize header functionality
function initializeHeader() {
    initMobileMenu();
    initDropdowns();
    initAuthLinks();
    initCartBadge();
    initCategoryFilters();
}

// Auto-initialize if DOM is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeHeader);
} else {
    initializeHeader();
}

// Mobile Menu Toggle
function initMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const headerNav = document.getElementById('headerNav');
    
    if (mobileMenuToggle && headerNav) {
        mobileMenuToggle.addEventListener('click', function() {
            mobileMenuToggle.classList.toggle('active');
            headerNav.classList.toggle('active');
        });

        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!headerNav.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                mobileMenuToggle.classList.remove('active');
                headerNav.classList.remove('active');
            }
        });
    }
}

// Dropdown Menu Functionality
function initDropdowns() {
    const dropdownItems = document.querySelectorAll('.nav-item.dropdown');
    
    dropdownItems.forEach(item => {
        const navLink = item.querySelector('.nav-link');
        
        // Desktop: hover behavior (handled by CSS)
        // Mobile: click to toggle
        if (window.innerWidth <= 768) {
            navLink.addEventListener('click', function(e) {
                e.preventDefault();
                item.classList.toggle('active');
            });
        }
    });

    // Handle window resize
    window.addEventListener('resize', function() {
        // Reset mobile dropdowns on resize to desktop
        if (window.innerWidth > 768) {
            dropdownItems.forEach(item => {
                item.classList.remove('active');
            });
        }
    });
}

// Auth Links Visibility
function initAuthLinks() {
    updateAuthLinks();
    
    // Update auth links when login status changes
    // This will be called from auth.js when login/logout happens
    window.addEventListener('storage', function(e) {
        if (e.key === 'adminLoggedIn' || e.key === 'userLoggedIn') {
            updateAuthLinks();
        }
    });
}

function updateAuthLinks() {
    const loginLink = document.getElementById('loginLink');
    const accountLink = document.getElementById('accountLink');
    const adminLink = document.getElementById('adminLink');
    const logoutLink = document.getElementById('logoutLink');

    // Check if user is logged in (admin or regular user)
    const isAdminLoggedIn = sessionStorage.getItem('adminLoggedIn') === 'true';
    const isUserLoggedIn = sessionStorage.getItem('userLoggedIn') === 'true';
    const isLoggedIn = isAdminLoggedIn || isUserLoggedIn;

    if (loginLink) {
        loginLink.classList.toggle('hidden', isLoggedIn);
    }

    if (accountLink) {
        accountLink.classList.toggle('hidden', !isUserLoggedIn);
    }

    if (adminLink) {
        adminLink.classList.toggle('hidden', !isAdminLoggedIn);
    }

    if (logoutLink) {
        logoutLink.classList.toggle('hidden', !isLoggedIn);
        
        // Add logout functionality
        if (!logoutLink.hasAttribute('data-listener')) {
            logoutLink.setAttribute('data-listener', 'true');
            logoutLink.addEventListener('click', function(e) {
                e.preventDefault();
                handleLogout();
            });
        }
    }
}

function handleLogout() {
    // Check if admin or user logout
    const isAdminLoggedIn = sessionStorage.getItem('adminLoggedIn') === 'true';
    
    if (isAdminLoggedIn) {
        // Admin logout
        if (typeof logout === 'function') {
            logout();
        } else {
            sessionStorage.removeItem('adminLoggedIn');
            window.location.href = 'index.html';
        }
    } else {
        // User logout
        sessionStorage.removeItem('userLoggedIn');
        updateAuthLinks();
        window.location.href = 'index.html';
    }
}

// Cart Badge Updates
function initCartBadge() {
    updateCartBadge();
    
    // Listen for cart updates
    window.addEventListener('storage', function(e) {
        if (e.key === 'cart') {
            updateCartBadge();
        }
    });

    // Also update when cart is modified (for same-page updates)
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
        originalSetItem.apply(this, arguments);
        if (key === 'cart') {
            updateCartBadge();
        }
    };
}

function updateCartBadge() {
    const cartBadge = document.getElementById('headerCartBadge');
    const cartBtn = document.getElementById('headerCartBtn');
    
    if (!cartBadge || !cartBtn) return;

    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
        
        if (totalItems > 0) {
            cartBadge.textContent = totalItems;
            cartBadge.style.display = 'flex';
        } else {
            cartBadge.style.display = 'none';
        }
    } catch (e) {
        console.error('Error updating cart badge:', e);
        cartBadge.style.display = 'none';
    }
}

// Category Filter Functionality
function initCategoryFilters() {
    const categoryLinks = document.querySelectorAll('.dropdown-link, .nav-link[data-category]');
    
    categoryLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.getAttribute('data-category');
            
            if (category) {
                // Store selected category in sessionStorage
                sessionStorage.setItem('selectedCategory', category);
                
                // Navigate to index.html and trigger filter
                if (window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
                    filterProductsByCategory(category);
                } else {
                    window.location.href = 'index.html?category=' + category;
                }
            }
        });
    });

    // Check for category parameter on page load
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    if (category) {
        sessionStorage.setItem('selectedCategory', category);
    }
}

function filterProductsByCategory(category) {
    // This function will be called from script.js or index.html
    // Trigger a custom event that script.js can listen to
    window.dispatchEvent(new CustomEvent('categoryFilter', { detail: { category } }));
}

// Export functions for use in other scripts
window.headerUtils = {
    updateAuthLinks,
    updateCartBadge,
    filterProductsByCategory,
    initMobileMenu,
    initDropdowns,
    initAuthLinks,
    initCartBadge,
    initCategoryFilters
};

// Make functions globally available for inline calls
window.initMobileMenu = initMobileMenu;
window.initDropdowns = initDropdowns;
window.initAuthLinks = initAuthLinks;
window.initCartBadge = initCartBadge;
window.initCategoryFilters = initCategoryFilters;

