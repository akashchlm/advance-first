// Product and Cart Management

// Initialize products if localStorage is empty
function initializeProducts() {
    const products = getProducts();
    if (products.length === 0) {
        const sampleProducts = [
            {
                id: 1,
                name: "108 Beads Rudraksha Mala",
                price: 999,
                description: "Authentic 108 beads Rudraksha mala with natural seeds. Perfect for meditation and spiritual practices.",
                image: "https://images.unsplash.com/photo-1606800057514-9a0c0b0c0c0c?w=400"
            },
            {
                id: 2,
                name: "5 Mukhi Rudraksha",
                price: 1499,
                description: "Premium 5 Mukhi Rudraksha bead. Known for its spiritual benefits and positive energy.",
                image: "https://images.unsplash.com/photo-1606800057514-9a0c0b0c0c0c?w=400"
            },
            {
                id: 3,
                name: "Tulsi Mala",
                price: 499,
                description: "Sacred Tulsi (Holy Basil) mala with 108 beads. Enhances spiritual growth and devotion.",
                image: "https://images.unsplash.com/photo-1606800057514-9a0c0b0c0c0c?w=400"
            }
        ];
        saveProducts(sampleProducts);
    }
}

// Product Management Functions
function getProducts() {
    const products = localStorage.getItem('products');
    return products ? JSON.parse(products) : [];
}

function saveProducts(products) {
    localStorage.setItem('products', JSON.stringify(products));
}

// Cart Management Functions
function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(productId, quantity = 1) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    
    if (!product) return;
    
    const cart = getCart();
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: quantity
        });
    }
    
    saveCart(cart);
    updateCartUI();
    
    // Show feedback
    showNotification(`${quantity} item(s) added to cart!`);
}

function addToCartWithQuantity(productId) {
    const quantityInput = document.getElementById(`qty-${productId}`);
    const quantity = parseInt(quantityInput.value) || 1;
    if (quantity < 1) {
        showNotification('Quantity must be at least 1');
        quantityInput.value = 1;
        return;
    }
    addToCart(productId, quantity);
    quantityInput.value = 1; // Reset to 1 after adding
}

function validateQuantity(productId) {
    const quantityInput = document.getElementById(`qty-${productId}`);
    const quantity = parseInt(quantityInput.value);
    if (isNaN(quantity) || quantity < 1) {
        quantityInput.value = 1;
    }
}

function removeFromCart(productId) {
    const cart = getCart();
    const updatedCart = cart.filter(item => item.id !== productId);
    saveCart(updatedCart);
    updateCartUI();
    showNotification('Product removed from cart!');
}

function updateQuantity(productId, change) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        saveCart(cart);
        updateCartUI();
    }
}

function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Sort products
function sortProducts(products, sortBy) {
    const sorted = [...products];
    switch(sortBy) {
        case 'name-asc':
            return sorted.sort((a, b) => a.name.localeCompare(b.name));
        case 'name-desc':
            return sorted.sort((a, b) => b.name.localeCompare(a.name));
        case 'price-asc':
            return sorted.sort((a, b) => a.price - b.price);
        case 'price-desc':
            return sorted.sort((a, b) => b.price - a.price);
        default:
            return sorted;
    }
}

// UI Update Functions
function loadProducts(sortBy = 'default', categoryFilter = null) {
    const products = getProducts();
    const productsGrid = document.getElementById('productsGrid');
    
    if (products.length === 0) {
        if (productsGrid) {
            productsGrid.innerHTML = '<p class="empty-cart">No products available. Please add products from the admin panel.</p>';
        }
        return;
    }
    
    // Filter by category if specified
    let filteredProducts = products;
    if (categoryFilter) {
        filteredProducts = products.filter(p => {
            const productCategory = p.category || 'pooja-supplies';
            return productCategory === categoryFilter;
        });
    }
    
    // Filter out of stock products (optional - can be removed if you want to show all)
    // filteredProducts = filteredProducts.filter(p => (p.stockStatus || 'in-stock') === 'in-stock');
    
    const sortedProducts = sortProducts(filteredProducts, sortBy);
    
    if (!productsGrid) return;
    
    productsGrid.innerHTML = sortedProducts.map(product => {
        // Fix image URL - handle both data URLs and regular URLs
        let imageSrc = product.image || 'https://via.placeholder.com/400x250?text=No+Image';
        
        // If image is a data URL or valid URL, use it; otherwise use placeholder
        if (product.image && (product.image.startsWith('data:') || product.image.startsWith('http://') || product.image.startsWith('https://'))) {
            imageSrc = product.image;
        }
        
        return `
        <div class="product-card">
            <img src="${imageSrc}" alt="${product.name}" class="product-image" 
                 onerror="this.onerror=null; this.src='https://via.placeholder.com/400x250?text=No+Image';">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">₹${product.price.toFixed(2)}</div>
                <div class="quantity-input-group">
                    <label for="qty-${product.id}">Quantity:</label>
                    <input type="number" id="qty-${product.id}" class="quantity-input" 
                           min="1" value="1" onchange="validateQuantity(${product.id})">
                </div>
                <button class="add-to-cart-btn" onclick="addToCartWithQuantity(${product.id})">
                    Add to Cart
                </button>
            </div>
        </div>
    `;
    }).join('');
}

function updateCartUI() {
    const cart = getCart();
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    // Update cart count (for old cart button if exists)
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
    
    // Update header cart badge
    if (typeof window.headerUtils !== 'undefined' && window.headerUtils.updateCartBadge) {
        window.headerUtils.updateCartBadge();
    }
    
    // Update cart items display
    if (cart.length === 0) {
        if (cartItems) {
            cartItems.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        }
        if (cartTotal) {
            cartTotal.textContent = '0.00';
        }
        return;
    }
    
    if (cartItems) {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image"
                     onerror="this.src='https://via.placeholder.com/80x80?text=No+Image'">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">₹${item.price.toFixed(2)}</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span class="quantity-value">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <button class="remove-item-btn" onclick="removeFromCart(${item.id})">Remove</button>
                </div>
            </div>
        `).join('');
    }
    
    // Update total
    if (cartTotal) {
        cartTotal.textContent = getCartTotal().toFixed(2);
    }
}

function showNotification(message) {
    // Create a simple notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #4caf50;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Cart Sidebar Functions
function openCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('overlay');
    cartSidebar.classList.add('open');
    overlay.classList.add('show');
}

function closeCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('overlay');
    cartSidebar.classList.remove('open');
    overlay.classList.remove('show');
}

// Search functionality
function searchProducts(searchTerm) {
    const products = getProducts();
    const filtered = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    const productsGrid = document.getElementById('productsGrid');
    if (filtered.length === 0) {
        productsGrid.innerHTML = '<p class="empty-cart">No products found matching your search.</p>';
        return;
    }
    
    productsGrid.innerHTML = filtered.map(product => {
        // Fix image URL - handle both data URLs and regular URLs
        let imageSrc = product.image || 'https://via.placeholder.com/400x250?text=No+Image';
        
        // If image is a data URL or valid URL, use it; otherwise use placeholder
        if (product.image && (product.image.startsWith('data:') || product.image.startsWith('http://') || product.image.startsWith('https://'))) {
            imageSrc = product.image;
        }
        
        return `
        <div class="product-card">
            <img src="${imageSrc}" alt="${product.name}" class="product-image" 
                 onerror="this.onerror=null; this.src='https://via.placeholder.com/400x250?text=No+Image';">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">₹${product.price.toFixed(2)}</div>
                <div class="quantity-input-group">
                    <label for="qty-${product.id}">Quantity:</label>
                    <input type="number" id="qty-${product.id}" class="quantity-input" 
                           min="1" value="1" onchange="validateQuantity(${product.id})">
                </div>
                <button class="add-to-cart-btn" onclick="addToCartWithQuantity(${product.id})">
                    Add to Cart
                </button>
            </div>
        </div>
    `;
    }).join('');
}

// Listen for category filter events from header
window.addEventListener('categoryFilter', function(e) {
    const category = e.detail.category;
    loadProducts('default', category);
});

// Check for category parameter on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeProducts();
    
    // Check for category filter from URL or sessionStorage
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category') || sessionStorage.getItem('selectedCategory');
    loadProducts('default', category);
    
    updateCartUI();
    
    // Cart button (old cart button if exists, or header cart button)
    const cartBtn = document.getElementById('cartBtn') || document.getElementById('headerCartBtn');
    if (cartBtn) {
        cartBtn.addEventListener('click', openCart);
    }
    document.getElementById('closeCart')?.addEventListener('click', closeCart);
    
    // Overlay click to close cart
    document.getElementById('overlay')?.addEventListener('click', closeCart);
    
    // Checkout button
    document.getElementById('checkoutBtn')?.addEventListener('click', function() {
        const cart = getCart();
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        closeCart();
        // Open checkout form (handled by checkout.js)
        if (typeof openCheckout === 'function') {
            openCheckout();
        }
    });
    
    // Sort functionality
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            loadProducts(this.value);
        });
    }
    
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    if (searchInput && searchBtn) {
        searchBtn.addEventListener('click', function() {
            const searchTerm = searchInput.value.trim();
            if (searchTerm) {
                searchProducts(searchTerm);
            } else {
                loadProducts();
            }
        });
        
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const searchTerm = searchInput.value.trim();
                if (searchTerm) {
                    searchProducts(searchTerm);
                } else {
                    loadProducts();
                }
            }
        });
        
        searchInput.addEventListener('input', function() {
            if (this.value.trim() === '') {
                loadProducts();
            }
        });
    }
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

