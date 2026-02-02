const API_BASE_URL = window.location.origin + '/api';
function getToken() {
    return localStorage.getItem('token');
}
function setToken(token) {
    localStorage.setItem('token', token);
    console.log(' Token saved to localStorage');
}
function removeToken() {
    localStorage.removeItem('token');
    console.log(' Token removed from localStorage');
}
function getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}
function setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
    console.log(' User saved to localStorage:', user.username);
}
function removeUser() {
    localStorage.removeItem('user');
    console.log(' User removed from localStorage');
}
function showToast(message, type = 'success') {
    const toastContainer = document.querySelector('.toast-container') || createToastContainer();
    const toastId = 'toast-' + Date.now();
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast align-items-center text-white bg-${type} border-0`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('data-bs-autohide', 'true');
    toast.setAttribute('data-bs-delay', '5000');
    const iconMap = {
        success: 'fa-check-circle',
        danger: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                <i class="fas ${iconMap[type] || 'fa-info-circle'} me-2"></i>
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    toastContainer.appendChild(toast);
    if (typeof bootstrap !== 'undefined') {
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
        toast.addEventListener('hidden.bs.toast', () => {
            toast.remove();
        });
    }
}
function createToastContainer() {
    const container = document.createElement('div');
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = '1080';
    document.body.appendChild(container);
    return container;
}
async function apiCall(url, options = {}) {
    const token = getToken();
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        }
    };
    try {
        const response = await fetch(API_BASE_URL + url, {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers
            }
        });
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('text/html')) {
            throw new Error(`API endpoint not found: ${url}`);
        }
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || `HTTP error! status: ${response.status}`);
        }
        return data;
    } catch (error) {
        console.error(' API call failed:', error);
        throw error;
    }
}
function updateNavigation() {
    const user = getUser();
    const authNav = document.getElementById('authNav');
    const userNav = document.getElementById('userNav');
    const adminNavItem = document.getElementById('adminNavItem');
    const usernameDisplay = document.getElementById('usernameDisplay');
    console.log(' Updating navigation for user:', user?.username || 'not logged in');
    if (user) {
        if (authNav) authNav.style.setProperty('display', 'none', 'important');
        if (userNav) userNav.style.setProperty('display', 'flex', 'important');
        if (usernameDisplay) usernameDisplay.textContent = user.username || user.fullName;
        const userAvatars = document.querySelectorAll('.user-avatar, .avatar');
        userAvatars.forEach(img => {
            if (user.avatar) {
                img.src = user.avatar;
            }
        });
        if (adminNavItem && (user.role === 'admin' || user.role === 'Admin')) {
            adminNavItem.style.setProperty('display', 'block', 'important');
        }
    } else {
        if (authNav) authNav.style.setProperty('display', 'flex', 'important');
        if (userNav) userNav.style.setProperty('display', 'none', 'important');
        if (adminNavItem) adminNavItem.style.setProperty('display', 'none', 'important');
    }
}
async function login(email, password) {
    try {
        console.log(' Attempting login for:', email);
        const response = await apiCall('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        console.log(' Login successful:', response);
        setToken(response.token);
        setUser(response.user);
        updateNavigation();
        showToast(response.message || 'Đăng nhập thành công!');
        const loginModal = document.getElementById('loginModal');
        if (loginModal) {
            const modal = bootstrap.Modal.getInstance(loginModal);
            if (modal) modal.hide();
        }
        return response;
    } catch (error) {
        console.error(' Login error:', error);
        showToast(error.message || 'Đăng nhập thất bại', 'danger');
        throw error;
    }
}
async function register(username, email, password, fullName) {
    try {
        console.log(' Attempting register for:', { username, email, fullName });
        const response = await apiCall('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ 
                username, 
                email, 
                password, 
                fullName: fullName || username 
            })
        });
        console.log(' Registration successful:', response);
        setToken(response.token);
        setUser(response.user);
        updateNavigation();
        showToast(response.message || 'Đăng ký thành công!');
        const registerModal = document.getElementById('registerModal');
        if (registerModal) {
            const modal = bootstrap.Modal.getInstance(registerModal);
            if (modal) modal.hide();
        }
        return response;
    } catch (error) {
        console.error(' Register error:', error);
        showToast(error.message || 'Đăng ký thất bại', 'danger');
        throw error;
    }
}
function loginWithGoogle() {
    console.log(' Redirecting to Google OAuth...');
    window.location.href = `${API_BASE_URL}/auth/google`;
}
function handleGoogleCallback() {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    console.log(' Handling Google OAuth callback, token:', token ? 'present' : 'missing');
    if (token) {
        console.log(' Google OAuth callback successful');
        setToken(token);
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            console.log(' Token payload:', payload);
            fetchUserProfile()
                .then(() => {
                    showToast('Đăng nhập Google thành công!');
                    setTimeout(() => {
                        window.location.href = '../../home/index.html';
                    }, 1000);
                })
                .catch((error) => {
                    console.error(' Error fetching profile:', error);
                    showToast('Đăng nhập thành công, đang chuyển hướng...', 'warning');
                    setTimeout(() => {
                        window.location.href = '../../home/index.html'; 
                    }, 1000);
                });
        } catch (error) {
            console.error(' Error parsing token:', error);
            showToast('Đăng nhập thành công, đang chuyển hướng...', 'warning');
            setTimeout(() => {
                window.location.href = '../../home/index.html'; 
            }, 1000);
        }
    } else {
        console.error(' No token received from Google OAuth');
        showToast('Đăng nhập Google thất bại. Vui lòng thử lại.', 'danger');
        setTimeout(() => {
            window.location.href = '../../account/login.html?error=no_token'; 
        }, 2000);
    }
}
async function fetchUserProfile() {
    try {
        const response = await apiCall('/auth/profile');
        setUser(response.user);
        updateNavigation();
        return response.user;
    } catch (error) {
        console.error(' Failed to fetch profile:', error);
        logout();
    }
}

function logout() {
    console.log(' Logging out user');
    removeToken();
    removeUser();
    updateNavigation();
    showToast('Đã đăng xuất thành công!');
    setTimeout(() => {
        window.location.href = '/home/index.html';
    }, 1000);
}

function isAuthenticated() {
    const token = getToken();
    const user = getUser();
    return token !== null && user !== null;
}

function isAdmin() {
    const user = getUser();
    return user && (user.role === 'admin' || user.role === 'Admin');
}
async function verifyToken() {
    const token = getToken();
    if (!token) return false;
    try {
        const response = await apiCall('/auth/verify');
        if (response.valid) {
            setUser(response.user);
            updateNavigation();
            return true;
        } else {
            logout();
            return false;
        }
    } catch (error) {
        console.error('Token verification failed:', error);
        logout();
        return false;
    }
}
document.addEventListener('DOMContentLoaded', () => {
    console.log(' Auth module initialized');
    if (window.location.pathname.includes('/auth/google/success')) {
        handleGoogleCallback();
        return;
    }
    if (getToken()) {
        verifyToken();
    } else {
        updateNavigation();
    }
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            try {
                await login(email, password);
                loginForm.reset();
            } catch (error) {
                console.error('Login error:', error);
            }
        });
    }
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('registerUsername').value;
            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;
            try {
                await register(username, email, password);
                registerForm.reset();
            } catch (error) {
                console.error('Register error:', error);
            }
        });
    }
});
window.login = login;
window.register = register;
window.logout = logout;
window.loginWithGoogle = loginWithGoogle;
window.isAuthenticated = isAuthenticated;
window.isAdmin = isAdmin;
window.apiCall = apiCall;
window.showToast = showToast;

