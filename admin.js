// Admin CRUD Operations

let editingProductId = null;

// Initialize products if empty
function initializeProducts() {
    const products = getProducts();
    if (products.length === 0) {
        const sampleProducts = [
            {
                id: 1,
                name: "108 Beads Rudraksha Mala",
                price: 999,
                description: "Authentic 108 beads Rudraksha mala with natural seeds. Perfect for meditation and spiritual practices.",
                image: "https://images.unsplash.com/photo-1606800057514-9a0c0b0c0c0c?w=400",
                category: "rudraksha-malas",
                stockStatus: "in-stock"
            },
            {
                id: 2,
                name: "5 Mukhi Rudraksha",
                price: 1499,
                description: "Premium 5 Mukhi Rudraksha bead. Known for its spiritual benefits and positive energy.",
                image: "https://images.unsplash.com/photo-1606800057514-9a0c0b0c0c0c?w=400",
                category: "rudraksha-bracelets",
                stockStatus: "in-stock"
            },
            {
                id: 3,
                name: "Tulsi Mala",
                price: 499,
                description: "Sacred Tulsi (Holy Basil) mala with 108 beads. Enhances spiritual growth and devotion.",
                image: "https://images.unsplash.com/photo-1606800057514-9a0c0b0c0c0c?w=400",
                category: "rudraksha-malas",
                stockStatus: "in-stock"
            }
        ];
        saveProducts(sampleProducts);
    } else {
        // Migrate existing products to include category and stockStatus if missing
        const updatedProducts = products.map(product => {
            if (!product.category) {
                product.category = 'pooja-supplies'; // Default category
            }
            if (!product.stockStatus) {
                product.stockStatus = 'in-stock'; // Default stock status
            }
            return product;
        });
        saveProducts(updatedProducts);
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

function getNextProductId() {
    const products = getProducts();
    if (products.length === 0) return 1;
    return Math.max(...products.map(p => p.id)) + 1;
}

// CRUD Operations
function createProduct(productData) {
    const products = getProducts();
    const newProduct = {
        id: getNextProductId(),
        name: productData.name,
        price: parseFloat(productData.price),
        description: productData.description,
        image: productData.image,
        category: productData.category || 'pooja-supplies',
        stockStatus: productData.stockStatus || 'in-stock'
    };
    products.push(newProduct);
    saveProducts(products);
    return newProduct;
}

function updateProduct(productId, productData) {
    const products = getProducts();
    const index = products.findIndex(p => p.id === productId);
    if (index === -1) return null;
    
    products[index] = {
        ...products[index],
        name: productData.name,
        price: parseFloat(productData.price),
        description: productData.description,
        image: productData.image,
        category: productData.category || products[index].category || 'pooja-supplies',
        stockStatus: productData.stockStatus || products[index].stockStatus || 'in-stock'
    };
    saveProducts(products);
    return products[index];
}

function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return false;
    }
    
    const products = getProducts();
    const updatedProducts = products.filter(p => p.id !== productId);
    saveProducts(updatedProducts);
    return true;
}

// UI Functions
function loadProductsForAdmin() {
    const products = getProducts();
    const productsList = document.getElementById('productsList');
    
    if (products.length === 0) {
        productsList.innerHTML = `
            <div class="empty-products">
                <p>No products yet.</p>
                <p>Add your first product using the form above.</p>
            </div>
        `;
        return;
    }
    
    productsList.innerHTML = products.map(product => {
        // Fix image URL - handle both data URLs and regular URLs
        let imageSrc = product.image || 'https://via.placeholder.com/300x200?text=No+Image';
        
        // If image is a data URL or valid URL, use it; otherwise use placeholder
        if (product.image && (product.image.startsWith('data:') || product.image.startsWith('http://') || product.image.startsWith('https://'))) {
            imageSrc = product.image;
        }
        
        const category = product.category || 'pooja-supplies';
        const stockStatus = product.stockStatus || 'in-stock';
        const stockStatusClass = stockStatus === 'in-stock' ? 'stock-in' : 'stock-out';
        const stockStatusText = stockStatus === 'in-stock' ? 'In Stock' : 'Out of Stock';
        
        // Format category name for display
        const categoryNames = {
            'rudraksha-malas': 'Rudraksha Malas',
            'rudraksha-bracelets': 'Rudraksha Bracelets',
            'necklaces': 'Necklaces',
            'bracelets': 'Bracelets',
            'pooja-supplies': 'Pooja Supplies',
            'idols-statues': 'Idols & Statues',
            'energy-stones': 'Energy Stones',
            'karungali': 'Karungali'
        };
        const categoryDisplay = categoryNames[category] || category;
        
        return `
        <div class="admin-product-card">
            <img src="${imageSrc}" alt="${product.name}" class="admin-product-image"
                 onerror="this.onerror=null; this.src='https://via.placeholder.com/300x200?text=No+Image';">
            <div class="admin-product-info">
                <div class="admin-product-name">${product.name}</div>
                <div class="admin-product-category">Category: ${categoryDisplay}</div>
                <div class="admin-product-description">${product.description}</div>
                <div class="admin-product-price">₹${product.price.toFixed(2)}</div>
                <div class="admin-product-stock">
                    <span class="stock-badge ${stockStatusClass}">${stockStatusText}</span>
                </div>
                <div class="admin-product-actions">
                    <button class="edit-btn" onclick="editProduct(${product.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteProductById(${product.id})">Delete</button>
                </div>
            </div>
        </div>
    `;
    }).join('');
}

function editProduct(productId) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    
    if (!product) return;
    
    editingProductId = productId;
    
    // Fill form with product data
    document.getElementById('productId').value = product.id;
    document.getElementById('productImage').value = product.image || '';
    document.getElementById('productName').value = product.name;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productCategory').value = product.category || 'pooja-supplies';
    document.getElementById('productStockStatus').value = product.stockStatus || 'in-stock';
    
    // Update image preview
    const imagePreview = document.getElementById('imagePreview');
    const dragDropContent = document.querySelector('.drag-drop-content');
    const clearBtn = document.getElementById('clearImageBtn');
    if (product.image) {
        if (product.image.startsWith('data:') || product.image.startsWith('http')) {
            imagePreview.src = product.image;
            imagePreview.style.display = 'block';
            if (dragDropContent) dragDropContent.style.display = 'none';
            if (clearBtn) clearBtn.style.display = 'block';
        } else {
            imagePreview.style.display = 'none';
            if (dragDropContent) dragDropContent.style.display = 'block';
            if (clearBtn) clearBtn.style.display = 'none';
        }
    } else {
        imagePreview.style.display = 'none';
        if (dragDropContent) dragDropContent.style.display = 'block';
        if (clearBtn) clearBtn.style.display = 'none';
    }
    
    // Update form title and buttons
    document.getElementById('formTitle').textContent = 'Edit Product';
    document.getElementById('submitBtn').textContent = 'Update Product';
    document.getElementById('cancelBtn').style.display = 'block';
    
    // Scroll to form
    document.querySelector('.product-form-container').scrollIntoView({ behavior: 'smooth' });
}

function deleteProductById(productId) {
    if (deleteProduct(productId)) {
        loadProductsForAdmin();
        showNotification('Product deleted successfully!');
    }
}

function resetForm() {
    editingProductId = null;
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productCategory').value = '';
    document.getElementById('productStockStatus').value = 'in-stock';
    document.getElementById('formTitle').textContent = 'Add New Product';
    document.getElementById('submitBtn').textContent = 'Add Product';
    document.getElementById('cancelBtn').style.display = 'none';
    
    // Reset image preview
    clearImagePreview();
}

function showNotification(message) {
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

// Image Upload Functions
function setupImageUpload() {
    const dragDropArea = document.getElementById('dragDropArea');
    const imageFileInput = document.getElementById('imageFileInput');
    const imagePreview = document.getElementById('imagePreview');
    const imageUrlInput = document.getElementById('productImage');
    const dragDropContent = dragDropArea.querySelector('.drag-drop-content');
    
    // Click to upload
    dragDropArea.addEventListener('click', () => {
        imageFileInput.click();
    });
    
    // File input change
    imageFileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            handleImageFile(file);
        }
    });
    
    // Drag and drop events
    dragDropArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        dragDropArea.classList.add('drag-over');
    });
    
    dragDropArea.addEventListener('dragleave', function(e) {
        e.preventDefault();
        dragDropArea.classList.remove('drag-over');
    });
    
    dragDropArea.addEventListener('drop', function(e) {
        e.preventDefault();
        dragDropArea.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleImageFile(file);
        } else {
            showNotification('Please drop an image file');
        }
    });
    
    function handleImageFile(file) {
        // Validate file type
        if (!file.type.startsWith('image/')) {
            showNotification('Please select an image file (JPG, PNG, or GIF)');
            return;
        }
        
        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showNotification('Image size should be less than 5MB. Please compress the image and try again.');
            return;
        }
        
        // Convert to base64 or data URL
        const reader = new FileReader();
        reader.onload = function(e) {
            const dataUrl = e.target.result;
            imagePreview.src = dataUrl;
            imagePreview.style.display = 'block';
            dragDropContent.style.display = 'none';
            
            // Show clear button
            const clearBtn = document.getElementById('clearImageBtn');
            if (clearBtn) {
                clearBtn.style.display = 'block';
            }
            
            // Set the data URL as the image URL
            imageUrlInput.value = dataUrl;
            
            showNotification('Image uploaded successfully!');
        };
        reader.onerror = function() {
            showNotification('Error reading image file. Please try again.');
        };
        reader.readAsDataURL(file);
    }
    
    // Clear preview when URL is manually entered
    imageUrlInput.addEventListener('input', function() {
        if (this.value && !this.value.startsWith('data:')) {
            // If URL is entered, hide preview and show upload area
            imagePreview.style.display = 'none';
            dragDropContent.style.display = 'block';
            const clearBtn = document.getElementById('clearImageBtn');
            if (clearBtn) {
                clearBtn.style.display = 'none';
            }
        } else if (!this.value) {
            // If URL is cleared, show upload area
            imagePreview.style.display = 'none';
            dragDropContent.style.display = 'block';
            const clearBtn = document.getElementById('clearImageBtn');
            if (clearBtn) {
                clearBtn.style.display = 'none';
            }
        }
    });
}

// Clear image preview function
function clearImagePreview() {
    const imagePreview = document.getElementById('imagePreview');
    const dragDropContent = document.querySelector('.drag-drop-content');
    const imageUrlInput = document.getElementById('productImage');
    const imageFileInput = document.getElementById('imageFileInput');
    const clearBtn = document.getElementById('clearImageBtn');
    
    if (imagePreview) {
        imagePreview.src = '';
        imagePreview.style.display = 'none';
    }
    if (dragDropContent) {
        dragDropContent.style.display = 'block';
    }
    if (imageUrlInput) {
        imageUrlInput.value = '';
    }
    if (imageFileInput) {
        imageFileInput.value = '';
    }
    if (clearBtn) {
        clearBtn.style.display = 'none';
    }
    
    showNotification('Image cleared');
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    initializeProducts();
    loadProductsForAdmin();
    setupImageUpload();
    
    const productForm = document.getElementById('productForm');
    const cancelBtn = document.getElementById('cancelBtn');
    
    // Form submission
    productForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = {
            image: document.getElementById('productImage').value.trim(),
            name: document.getElementById('productName').value.trim(),
            price: document.getElementById('productPrice').value.trim(),
            description: document.getElementById('productDescription').value.trim(),
            category: document.getElementById('productCategory').value,
            stockStatus: document.getElementById('productStockStatus').value
        };
        
        // Validation
        if (!formData.image || !formData.name || !formData.price || !formData.description || !formData.category || !formData.stockStatus) {
            alert('Please fill in all fields.');
            return;
        }
        
        if (isNaN(formData.price) || parseFloat(formData.price) < 0) {
            alert('Please enter a valid price.');
            return;
        }
        
        // Validate image
        if (!formData.image) {
            alert('Please upload an image or enter an image URL.');
            return;
        }
        
        // Create or update product
        if (editingProductId) {
            updateProduct(editingProductId, formData);
            showNotification('Product updated successfully!');
        } else {
            createProduct(formData);
            showNotification('Product added successfully!');
        }
        
        // Reset form and reload list
        resetForm();
        loadProductsForAdmin();
    });
    
    // Cancel button
    cancelBtn.addEventListener('click', resetForm);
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

