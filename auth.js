// Authentication System for Admin Panel and User Accounts

// Initialize admin credentials if not exists
function initializeAdmin() {
    const admin = localStorage.getItem('admin');
    if (!admin) {
        // Default admin credentials (should be changed on first login)
        const defaultAdmin = {
            username: 'admin',
            password: 'admin123' // Should be changed
        };
        localStorage.setItem('admin', JSON.stringify(defaultAdmin));
    }
}

// Initialize users storage if not exists
function initializeUsers() {
    const users = localStorage.getItem('users');
    if (!users) {
        localStorage.setItem('users', JSON.stringify([]));
    }
}

// Get admin credentials
function getAdmin() {
    const admin = localStorage.getItem('admin');
    return admin ? JSON.parse(admin) : null;
}

// Save admin credentials
function saveAdmin(adminData) {
    localStorage.setItem('admin', JSON.stringify(adminData));
}

// Get all users
function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

// Save users
function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// Get current user
function getCurrentUser() {
    const userId = sessionStorage.getItem('userId');
    if (!userId) return null;
    
    const users = getUsers();
    return users.find(u => u.id === userId) || null;
}

// Check if admin is logged in
function isAdminLoggedIn() {
    return sessionStorage.getItem('adminLoggedIn') === 'true';
}

// Check if user is logged in
function isUserLoggedIn() {
    return sessionStorage.getItem('userLoggedIn') === 'true';
}

// Check if any user is logged in (admin or regular user)
function isLoggedIn() {
    return isAdminLoggedIn() || isUserLoggedIn();
}

// Set admin login status
function setAdminLoggedIn(status) {
    if (status) {
        sessionStorage.setItem('adminLoggedIn', 'true');
    } else {
        sessionStorage.removeItem('adminLoggedIn');
    }
    // Update header auth links
    if (typeof window.headerUtils !== 'undefined' && window.headerUtils.updateAuthLinks) {
        window.headerUtils.updateAuthLinks();
    }
}

// Set user login status
function setUserLoggedIn(status, userId = null) {
    if (status && userId) {
        sessionStorage.setItem('userLoggedIn', 'true');
        sessionStorage.setItem('userId', userId);
    } else {
        sessionStorage.removeItem('userLoggedIn');
        sessionStorage.removeItem('userId');
    }
    // Update header auth links
    if (typeof window.headerUtils !== 'undefined' && window.headerUtils.updateAuthLinks) {
        window.headerUtils.updateAuthLinks();
    }
}

// Admin login function with enhanced security
function login(username, password) {
    const admin = getAdmin();
    if (!admin) {
        return { success: false, message: 'Access denied. Invalid credentials.' };
    }
    
    // Simple password comparison (in production, use hashed passwords)
    if (admin.username === username && admin.password === password) {
        setAdminLoggedIn(true);
        // Clear failed attempts on successful login
        localStorage.removeItem('loginAttempts');
        localStorage.removeItem('lastAttemptTime');
        return { success: true, message: 'Login successful!', isAdmin: true };
    } else {
        return { success: false, message: 'Invalid username or password.' };
    }
}

// User login function
function loginUser(email, password) {
    initializeUsers();
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        setUserLoggedIn(true, user.id);
        return { success: true, message: 'Login successful!', user: user };
    } else {
        return { success: false, message: 'Invalid email or password.' };
    }
}

// User registration function
function registerUser(userData) {
    initializeUsers();
    const users = getUsers();
    
    // Check if user already exists
    if (users.find(u => u.email === userData.email)) {
        return { success: false, message: 'User with this email already exists.' };
    }
    
    // Create new user
    const newUser = {
        id: Date.now().toString(),
        name: userData.name,
        email: userData.email,
        password: userData.password, // In production, hash this
        phone: userData.phone || '',
        address: userData.address || '',
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers(users);
    
    // Auto-login after registration
    setUserLoggedIn(true, newUser.id);
    
    return { success: true, message: 'Registration successful!', user: newUser };
}

// Logout function
function logout() {
    const isAdmin = isAdminLoggedIn();
    
    if (isAdmin) {
        setAdminLoggedIn(false);
        window.location.href = 'admin-login.html';
    } else {
        setUserLoggedIn(false);
        if (typeof window.headerUtils !== 'undefined' && window.headerUtils.updateAuthLinks) {
            window.headerUtils.updateAuthLinks();
        }
        // Stay on current page for user logout
        if (window.location.pathname.includes('admin')) {
            window.location.href = 'index.html';
        }
    }
}

// Protect admin page
function protectAdminPage() {
    if (!isAdminLoggedIn()) {
        window.location.href = 'admin-login.html';
    }
}

// Initialize on load
initializeAdmin();
initializeUsers();

