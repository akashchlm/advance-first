// Admin Dashboard Functionality

// Tab Navigation
document.addEventListener('DOMContentLoaded', function() {
    initTabs();
    loadUsers();
    loadReports();
    loadSettings();
});

function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const sections = document.querySelectorAll('.dashboard-section');

    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');

            // Remove active class from all tabs and sections
            tabButtons.forEach(btn => btn.classList.remove('active'));
            sections.forEach(section => section.classList.remove('active'));

            // Add active class to clicked tab and corresponding section
            this.classList.add('active');
            document.getElementById(targetTab + 'Section').classList.add('active');

            // Load section-specific data
            if (targetTab === 'orders') {
                if (typeof loadOrders === 'function') {
                    loadOrders();
                }
            } else if (targetTab === 'reports') {
                loadReports();
            }
        });
    });
}

// Users Management
function loadUsers() {
    const users = getUsers();
    const usersList = document.getElementById('usersList');

    if (users.length === 0) {
        usersList.innerHTML = '<p class="empty-orders">No users registered yet.</p>';
        return;
    }

    usersList.innerHTML = users.map(user => {
        const createdDate = new Date(user.createdAt).toLocaleDateString();
        return `
            <div class="user-card">
                <div class="user-info">
                    <h4>${user.name}</h4>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Phone:</strong> ${user.phone || 'N/A'}</p>
                    <p><strong>Registered:</strong> ${createdDate}</p>
                </div>
                <div class="user-actions">
                    <button class="delete-btn" onclick="deleteUser('${user.id}')">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function showAddUserForm() {
    const name = prompt('Enter user name:');
    if (!name) return;

    const email = prompt('Enter user email:');
    if (!email) return;

    const password = prompt('Enter user password:');
    if (!password) return;

    const phone = prompt('Enter user phone (optional):') || '';

    const result = registerUser({
        name: name,
        email: email,
        password: password,
        phone: phone
    });

    if (result.success) {
        alert('User added successfully!');
        loadUsers();
    } else {
        alert(result.message);
    }
}

function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) {
        return;
    }

    const users = getUsers();
    const updatedUsers = users.filter(u => u.id !== userId);
    saveUsers(updatedUsers);
    loadUsers();
}

// Reports
function loadReports() {
    // Calculate total revenue
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    document.getElementById('totalRevenue').textContent = '₹' + totalRevenue.toFixed(2);

    // Total orders
    document.getElementById('totalOrders').textContent = orders.length;

    // Total products
    const products = getProducts();
    document.getElementById('totalProducts').textContent = products.length;

    // Total customers
    const users = getUsers();
    document.getElementById('totalCustomers').textContent = users.length;

    // Recent orders
    const recentOrders = orders.slice(0, 5).sort((a, b) => new Date(b.date) - new Date(a.date));
    const recentOrdersList = document.getElementById('recentOrdersList');

    if (recentOrders.length === 0) {
        recentOrdersList.innerHTML = '<p class="empty-orders">No orders yet.</p>';
        return;
    }

    recentOrdersList.innerHTML = recentOrders.map(order => {
        const orderDate = new Date(order.date).toLocaleDateString();
        return `
            <div class="recent-order-item">
                <div>
                    <strong>Order #${order.id}</strong>
                    <p>${order.customer.name} - ₹${order.total.toFixed(2)}</p>
                </div>
                <div>${orderDate}</div>
            </div>
        `;
    }).join('');
}

// Settings
function loadSettings() {
    // Load site settings
    const siteSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
    document.getElementById('siteName').value = siteSettings.siteName || 'Annamalaiyar Pooja Shop';
    document.getElementById('siteEmail').value = siteSettings.siteEmail || '';
    document.getElementById('sitePhone').value = siteSettings.sitePhone || '';

    // Load payment settings
    const paymentSettings = JSON.parse(localStorage.getItem('paymentSettings') || '{}');
    document.getElementById('cashOnDelivery').checked = paymentSettings.cashOnDelivery !== false;
    document.getElementById('onlinePayment').checked = paymentSettings.onlinePayment === true;
    document.getElementById('bankTransfer').checked = paymentSettings.bankTransfer === true;

    // Load admin username
    const admin = getAdmin();
    if (admin) {
        document.getElementById('adminUsername').value = admin.username;
    }
}

function saveSiteSettings() {
    const settings = {
        siteName: document.getElementById('siteName').value,
        siteEmail: document.getElementById('siteEmail').value,
        sitePhone: document.getElementById('sitePhone').value
    };
    localStorage.setItem('siteSettings', JSON.stringify(settings));
    alert('Site settings saved successfully!');
}

function savePaymentSettings() {
    const settings = {
        cashOnDelivery: document.getElementById('cashOnDelivery').checked,
        onlinePayment: document.getElementById('onlinePayment').checked,
        bankTransfer: document.getElementById('bankTransfer').checked
    };
    localStorage.setItem('paymentSettings', JSON.stringify(settings));
    alert('Payment settings saved successfully!');
}

function changeAdminPassword() {
    const newPassword = document.getElementById('adminNewPassword').value;
    if (!newPassword) {
        alert('Please enter a new password.');
        return;
    }

    const admin = getAdmin();
    if (admin) {
        admin.password = newPassword;
        saveAdmin(admin);
        document.getElementById('adminNewPassword').value = '';
        alert('Password changed successfully!');
    }
}

