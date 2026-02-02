class LayoutManager {
    constructor() {
        this.currentPage = null;
        this.init();
    }
    init() {
        this.updateNavigation();
        this.setupActiveStates();
        this.handleAuthenticationState();
        this.setupToastNotifications();
    }
    updateNavigation() {
        const path = window.location.pathname;
        const filename = path.split('/').pop().split('.')[0];
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        let activePage = '';
        if (path.includes('/home/') || filename === 'index') {
            activePage = 'home';
        } else if (path.includes('/vocabulary/') || path.includes('/grammar/') || path.includes('/exercise/') || path.includes('/test/')) {
            activePage = 'learning';
        } else if (path.includes('/aichat/')) {
            activePage = 'aichat';
        } else if (path.includes('/content/')) {
            activePage = 'content';
        }
        const activeLink = document.querySelector(`[data-page="${activePage}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }
    setupActiveStates() {
        document.querySelectorAll('.nav-link[data-page]').forEach(link => {
            link.addEventListener('click', () => {
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });
    }
    handleAuthenticationState() {
        if (typeof isAuthenticated === 'function') {
            if (isAuthenticated()) {
                this.showUserMenu();
            } else {
                this.showAuthButtons();
            }
        } else {
            this.showAuthButtons();
        }
    }
    showUserMenu() {
        const authNav = document.getElementById('authNav');
        const userNav = document.getElementById('userNav');
        const adminNav = document.getElementById('adminNavItem');
        if (authNav) authNav.style.display = 'none';
        if (userNav) userNav.style.display = 'block';
        if (typeof isAdmin === 'function' && isAdmin()) {
            if (adminNav) adminNav.style.display = 'block';
        }
        if (typeof getUser === 'function') {
            const user = getUser();
            const usernameDisplay = document.getElementById('usernameDisplay');
            if (user && usernameDisplay) {
                usernameDisplay.textContent = user.username || user.email || 'Người dùng';
            }
        }
    }
    showAuthButtons() {
        const authNav = document.getElementById('authNav');
        const userNav = document.getElementById('userNav');
        const adminNav = document.getElementById('adminNavItem');
        if (authNav) authNav.style.display = 'flex';
        if (userNav) userNav.style.display = 'none';
        if (adminNav) adminNav.style.display = 'none';
    }
    setupToastNotifications() {
        if (typeof showToast !== 'function') {
            window.showToast = function(message, type = 'info') {
                const toastContainer = document.querySelector('.toast-container');
                if (!toastContainer) return;
                const toast = document.createElement('div');
                toast.className = `toast align-items-center text-white bg-${type} border-0`;
                toast.setAttribute('role', 'alert');
                toast.innerHTML = `
                    <div class="d-flex">
                        <div class="toast-body">${message}</div>
                        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
                    </div>
                `;
                toastContainer.appendChild(toast);
                const bsToast = new bootstrap.Toast(toast);
                bsToast.show();
                toast.addEventListener('hidden.bs.toast', () => {
                    toast.remove();
                });
            };
        }
    }
    loadPage(pagePath, title = '') {
        if (title) {
            document.getElementById('pageTitle').textContent = title + ' - EngMate';
        }
        this.currentPage = pagePath;
        this.updateNavigation();
        window.location.href = pagePath;
    }
    setPageTitle(title) {
        document.getElementById('pageTitle').textContent = title + ' - EngMate';
        document.title = title + ' - EngMate';
    }
    loadPageStyles(cssPath) {
        const pageStyles = document.getElementById('pageStyles');
        if (pageStyles && cssPath) {
            pageStyles.href = cssPath;
        }
    }
    loadPageScript(scriptPath) {
        const pageScript = document.getElementById('pageScript');
        if (pageScript && scriptPath) {
            pageScript.src = scriptPath;
        }
    }
}
document.addEventListener('DOMContentLoaded', () => {
    window.layoutManager = new LayoutManager();
});
window.setPageTitle = function(title) {
    if (window.layoutManager) {
        window.layoutManager.setPageTitle(title);
    }
};
window.loadPageStyles = function(cssPath) {
    if (window.layoutManager) {
        window.layoutManager.loadPageStyles(cssPath);
    }
};
window.loadPageScript = function(scriptPath) {
    if (window.layoutManager) {
        window.layoutManager.loadPageScript(scriptPath);
    }
};
window.getRelativePath = function(targetPath) {
    const currentPath = window.location.pathname;
    const currentDir = currentPath.substring(0, currentPath.lastIndexOf('/'));
    const targetDir = targetPath.substring(0, targetPath.lastIndexOf('/'));
    const currentParts = currentDir.split('/').filter(p => p);
    const targetParts = targetDir.split('/').filter(p => p);
    let relativePath = '';
    let i = 0;
    while (i < currentParts.length && i < targetParts.length && currentParts[i] === targetParts[i]) {
        i++;
    }
    for (let j = i; j < currentParts.length; j++) {
        relativePath += '../';
    }
    for (let j = i; j < targetParts.length; j++) {
        relativePath += targetParts[j] + '/';
    }
    return relativePath + targetPath.split('/').pop();
};

