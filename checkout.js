// Checkout Form Management with PDF Generation

// Open checkout modal
function openCheckout() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const checkoutModal = document.getElementById('checkoutModal');
    const overlay = document.getElementById('overlay');
    
    // Populate order summary
    populateOrderSummary();
    
    // Update total in form
    const formTotal = document.getElementById('formTotal');
    formTotal.textContent = getCartTotal().toFixed(2);
    
    // Show modal
    checkoutModal.classList.add('open');
    overlay.classList.add('show');
}

// Close checkout modal
function closeCheckout() {
    const checkoutModal = document.getElementById('checkoutModal');
    const overlay = document.getElementById('overlay');
    checkoutModal.classList.remove('open');
    overlay.classList.remove('show');
    
    // Reset form
    document.getElementById('checkoutForm').reset();
}

// Populate order summary
function populateOrderSummary() {
    const cart = getCart();
    const orderSummary = document.getElementById('orderSummary');
    
    orderSummary.innerHTML = cart.map(item => `
        <div class="order-summary-item">
            <span>${item.name} (Qty: ${item.quantity})</span>
            <span>₹${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');
}

// Generate PDF from order data
function generatePDF(formData, cart) {
    // Using jsPDF library (will be included via CDN)
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Add header
    doc.setFontSize(20);
    doc.setTextColor(102, 126, 234);
    doc.text('🕉️ Rudraksha World', 105, 20, { align: 'center' });
    
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Order Invoice', 105, 30, { align: 'center' });
    
    // Customer Information
    doc.setFontSize(12);
    doc.text('Customer Information:', 20, 45);
    doc.setFontSize(10);
    doc.text(`Name: ${formData.customerName}`, 20, 52);
    doc.text(`Email: ${formData.customerEmail}`, 20, 58);
    doc.text(`Phone: ${formData.customerPhone}`, 20, 64);
    doc.text(`Address: ${formData.customerAddress}`, 20, 70);
    
    // Order Details
    doc.setFontSize(12);
    doc.text('Order Details:', 20, 85);
    
    let yPos = 92;
    let total = 0;
    
    cart.forEach((item, index) => {
        if (yPos > 250) {
            doc.addPage();
            yPos = 20;
        }
        
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        doc.setFontSize(10);
        doc.text(`${index + 1}. ${item.name}`, 20, yPos);
        doc.text(`   Qty: ${item.quantity} x ₹${item.price.toFixed(2)} = ₹${itemTotal.toFixed(2)}`, 25, yPos + 6);
        yPos += 12;
    });
    
    // Total
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text(`Total Amount: ₹${total.toFixed(2)}`, 20, yPos + 10);
    
    // Footer
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(128, 128, 128);
    doc.text('Thank you for your order!', 105, 280, { align: 'center' });
    doc.text('We will contact you soon for order confirmation.', 105, 285, { align: 'center' });
    
    // Save PDF
    const fileName = `Order_${formData.customerName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
    doc.save(fileName);
    
    return doc;
}

// Save order to localStorage for admin notification
function saveOrderToAdmin(formData, cart) {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const order = {
        id: Date.now(),
        date: new Date().toISOString(),
        customer: {
            name: formData.customerName,
            email: formData.customerEmail,
            phone: formData.customerPhone,
            address: formData.customerAddress
        },
        items: cart.map(item => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            total: item.price * item.quantity
        })),
        total: getCartTotal()
    };
    
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Show notification badge in admin (if admin is logged in)
    const notificationCount = orders.filter(o => !o.viewed).length;
    localStorage.setItem('adminNotificationCount', notificationCount);
    
    return order;
}

// Handle form submission
document.addEventListener('DOMContentLoaded', function() {
    const checkoutForm = document.getElementById('checkoutForm');
    const closeCheckoutBtn = document.getElementById('closeCheckout');
    const cancelCheckoutBtn = document.getElementById('cancelCheckout');
    
    // Close button events
    if (closeCheckoutBtn) {
        closeCheckoutBtn.addEventListener('click', closeCheckout);
    }
    
    if (cancelCheckoutBtn) {
        cancelCheckoutBtn.addEventListener('click', closeCheckout);
    }
    
    // Overlay click to close
    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) {
                closeCheckout();
            }
        });
    }
    
    // Form submission
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = {
                customerName: document.getElementById('customerName').value.trim(),
                customerEmail: document.getElementById('customerEmail').value.trim(),
                customerPhone: document.getElementById('customerPhone').value.trim(),
                customerAddress: document.getElementById('customerAddress').value.trim(),
                orderSummary: generateOrderSummaryText(),
                totalAmount: getCartTotal().toFixed(2)
            };
            
            // Validate form
            if (!formData.customerName || !formData.customerEmail || !formData.customerPhone || !formData.customerAddress) {
                alert('Please fill in all required fields.');
                return;
            }
            
            // Validate email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.customerEmail)) {
                alert('Please enter a valid email address.');
                return;
            }
            
            // Show loading state
            const submitBtn = checkoutForm.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Processing...';
            submitBtn.disabled = true;
            
            try {
                const cart = getCart();
                
                // Save order for admin
                saveOrderToAdmin(formData, cart);
                
                // Generate and download PDF
                if (typeof window.jspdf !== 'undefined') {
                    generatePDF(formData, cart);
                } else {
                    // If jsPDF is not loaded, show alert
                    alert('PDF library is loading. Please wait a moment and try again.');
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    return;
                }
                
                // Show success message
                alert('Order placed successfully! PDF invoice has been downloaded. Admin has been notified.');
                
                // Clear cart
                saveCart([]);
                if (typeof updateCartUI === 'function') {
                    updateCartUI();
                }
                
                // Close modal
                closeCheckout();
                
                // Redirect or reload
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
                
            } catch (error) {
                console.error('Error processing order:', error);
                alert('There was an error processing your order. Please try again or contact us directly.');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});

// Generate order summary as text
function generateOrderSummaryText() {
    const cart = getCart();
    return cart.map(item => 
        `${item.name} - Qty: ${item.quantity} - ₹${(item.price * item.quantity).toFixed(2)}`
    ).join('; ');
}
