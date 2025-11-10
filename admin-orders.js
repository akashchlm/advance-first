// Admin Orders Management

// Load orders for admin
function loadOrders() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const ordersContainer = document.getElementById('ordersContainer');
    
    if (orders.length === 0) {
        ordersContainer.innerHTML = '<p class="empty-orders">No orders yet.</p>';
        return;
    }
    
    // Sort orders by date (newest first)
    const sortedOrders = orders.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    ordersContainer.innerHTML = sortedOrders.map(order => {
        const orderDate = new Date(order.date).toLocaleString();
        const isNew = !order.viewed;
        
        return `
            <div class="order-card ${isNew ? 'new-order' : ''}" data-order-id="${order.id}">
                <div class="order-header">
                    <div>
                        <h3>Order #${order.id}</h3>
                        <p class="order-date">${orderDate}</p>
                    </div>
                    ${isNew ? '<span class="new-badge">NEW</span>' : ''}
                </div>
                <div class="order-customer">
                    <h4>Customer Information</h4>
                    <p><strong>Name:</strong> ${order.customer.name}</p>
                    <p><strong>Email:</strong> ${order.customer.email}</p>
                    <p><strong>Phone:</strong> ${order.customer.phone}</p>
                    <p><strong>Address:</strong> ${order.customer.address}</p>
                </div>
                <div class="order-items">
                    <h4>Items</h4>
                    <table class="order-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${order.items.map(item => `
                                <tr>
                                    <td>${item.name}</td>
                                    <td>${item.quantity}</td>
                                    <td>₹${item.price.toFixed(2)}</td>
                                    <td>₹${item.total.toFixed(2)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colspan="3"><strong>Total Amount:</strong></td>
                                <td><strong>₹${order.total.toFixed(2)}</strong></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
                <div class="order-actions">
                    <button class="mark-viewed-btn" onclick="markOrderAsViewed(${order.id})">
                        ${isNew ? 'Mark as Viewed' : 'Viewed'}
                    </button>
                    <button class="delete-order-btn" onclick="deleteOrder(${order.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
    
    // Update notification count
    updateNotificationBadge();
}

// Mark order as viewed
function markOrderAsViewed(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.viewed = true;
        localStorage.setItem('orders', JSON.stringify(orders));
        loadOrders();
    }
}

// Delete order
function deleteOrder(orderId) {
    if (!confirm('Are you sure you want to delete this order?')) {
        return;
    }
    
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const updatedOrders = orders.filter(o => o.id !== orderId);
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
    loadOrders();
    updateNotificationBadge();
}

// Update notification badge
function updateNotificationBadge() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const newOrdersCount = orders.filter(o => !o.viewed).length;
    
    const badge = document.getElementById('ordersBadge');
    if (badge) {
        if (newOrdersCount > 0) {
            badge.textContent = newOrdersCount;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }
    
    localStorage.setItem('adminNotificationCount', newOrdersCount);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadOrders();
    updateNotificationBadge();
});

