class LayoutLoader {
    static async loadMasterLayout() {
        try {
            LayoutLoader.showPageTransition();
            const layoutResponse = await fetch('../home/index.html');
            const layoutHTML = await layoutResponse.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(layoutHTML, 'text/html');
            const masterHeader = doc.querySelector('header');
            if (masterHeader && !document.querySelector('header')) {
                LayoutLoader.updateNavigationPaths(masterHeader);
                document.body.insertBefore(masterHeader, document.body.firstChild);
            }
            const masterFooter = doc.querySelector('footer');
            if (masterFooter && !document.querySelector('footer')) {
                LayoutLoader.updateFooterPaths(masterFooter);
                document.body.appendChild(masterFooter);
            }
            const toastContainer = doc.querySelector('.toast-container');
            if (toastContainer && !document.querySelector('.toast-container')) {
                document.body.appendChild(toastContainer);
            }
            const adminModals = ['addVocabModal', 'addGrammarModal'];
            adminModals.forEach(modalId => {
                const modal = doc.getElementById(modalId);
                if (modal && !document.getElementById(modalId)) {
                    document.body.appendChild(modal);
                }
            });
            if (!document.querySelector('script[src*="admin-modal.js"]')) {
                const adminScript = document.createElement('script');
                adminScript.src = '../js/admin-modal.js';
                document.body.appendChild(adminScript);
            }
            LayoutLoader.loadRequiredStyles();
            LayoutLoader.updateActiveNavigation();
            setTimeout(() => {
                if (typeof updateNavigation === 'function') {
                    updateNavigation();
                }
                LayoutLoader.hidePageTransition();
                LayoutLoader.addSmoothTransitions();
            }, 100);
            return true;
        } catch (error) {
            console.error('Error loading master layout:', error);
            LayoutLoader.hidePageTransition();
            return false;
        }
    }
    static showPageTransition() {
        let overlay = document.querySelector('.page-transition');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'page-transition';
            overlay.innerHTML = `
                <div class="text-center">
                    <div class="spinner-border text-primary mb-3" role="status">
                        <span class="visually-hidden">Đang tải...</span>
                    </div>
                    <p class="text-muted">Đang tải trang...</p>
                </div>
            `;
            document.body.appendChild(overlay);
        }
        overlay.classList.add('active');
    }
    static hidePageTransition() {
        const overlay = document.querySelector('.page-transition');
        if (overlay) {
            overlay.classList.remove('active');
        }
    }
    static addSmoothTransitions() {
        document.querySelectorAll('.nav-link, .dropdown-item').forEach(link => {
            link.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-1px)';
            });
            link.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
            });
        });
        document.querySelectorAll('.btn, .card').forEach(element => {
            element.addEventListener('mousedown', function() {
                this.style.transform = 'scale(0.98)';
            });
            element.addEventListener('mouseup', function() {
                this.style.transform = 'scale(1)';
            });
        });
    }
    static updateNavigationPaths(header) {
        const currentPath = window.location.pathname;
        const currentFolder = currentPath.split('/').slice(-2, -1)[0];
        if (currentFolder === 'home') return;
        const images = header.querySelectorAll('img');
        images.forEach(img => {
            if (img.src.includes('placeholder')) {
                const placeholder = document.createElement('div');
                placeholder.className = img.className + ' logo-placeholder';
                placeholder.style.width = img.width + 'px';
                placeholder.style.height = img.height + 'px';
                placeholder.style.borderRadius = '8px';
                placeholder.textContent = 'E';
                img.parentNode.replaceChild(placeholder, img);
            }
        });
    }
    static updateFooterPaths(footer) {
    }
    static loadRequiredStyles() {
        const requiredStyles = [
            'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css',
            'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
            'https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css',
            '../css/style.css'
        ];
        requiredStyles.forEach(href => {
            if (!document.querySelector(`link[href="${href}"]`)) {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = href;
                document.head.appendChild(link);
            }
        });
    }
    static updateActiveNavigation() {
        const path = window.location.pathname;
        const currentPage = path.split('/').slice(-2, -1)[0]; 
        setTimeout(() => {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            if (currentPage === 'home' || path.includes('index.html')) {
                const homeLink = document.querySelector('a[href*="index.html"]');
                if (homeLink) homeLink.classList.add('active');
            } else if (['vocabulary', 'grammar', 'exercise', 'test'].includes(currentPage)) {
                const learningDropdown = document.querySelector('#learningDropdown');
                if (learningDropdown) learningDropdown.classList.add('active');
            } else if (currentPage === 'aichat') {
                const aiLink = document.querySelector('a[href*="aichat.html"]');
                if (aiLink) aiLink.classList.add('active');
            } else if (currentPage === 'content') {
                const contentLink = document.querySelector('a[href*="content.html"]');
                if (contentLink) contentLink.classList.add('active');
            }
        }, 100);
    }
    static injectLayoutToCurrentPage() {
        return LayoutLoader.loadMasterLayout();
    }
}
document.addEventListener('DOMContentLoaded', async () => {
    const isHomePage = window.location.pathname.includes('index.html') && window.location.pathname.includes('/home/');
    if (!isHomePage && (!document.querySelector('header') || !document.querySelector('footer'))) {
        await LayoutLoader.injectLayoutToCurrentPage();
    } else if (!isHomePage) {
        LayoutLoader.updateActiveNavigation();
        LayoutLoader.addSmoothTransitions();
    }
});
window.LayoutLoader = LayoutLoader;

