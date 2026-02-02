if (typeof API_BASE_URL === 'undefined') {
    const API_BASE_URL = window.location.origin + '/api';
    window.API_BASE_URL = API_BASE_URL; 
}
if (typeof window.apiCall !== 'function') {
    window.apiCall = async function(endpoint, options = {}) {
        const url = `${window.API_BASE_URL}${endpoint}`;
        const defaultOptions = {
            headers: {
            },
        };
        if (options.body && !(options.body instanceof FormData)) {
             defaultOptions.headers['Content-Type'] = 'application/json';
        }
        const token = localStorage.getItem('token');
        if (token) {
            defaultOptions.headers.Authorization = `Bearer ${token}`;
        }
        const finalOptions = { ...defaultOptions, ...options };
        finalOptions.headers = { ...defaultOptions.headers, ...options.headers };
        try {
            const response = await fetch(url, finalOptions);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API call failed:', error);
            throw error;
        }
    };
}
window.apiCall = apiCall;
window.toggleSmartTranslate = function(enabled) {
    if (window.smartTranslate) {
        if (enabled) {
            console.log(' Smart Translate enabled');
            if (!window.smartTranslate.isActive) {
                window.smartTranslate.init();
            }
        } else {
            console.log(' Smart Translate disabled');
            window.smartTranslate.hideTooltip();
            window.smartTranslate.isActive = false;
        }
    }
}
function animateCounter(element, target) {
    let current = 0;
    const increment = target / 100;
    const timer = setInterval(() => {
        current += increment;
        element.textContent = Math.floor(current);
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        }
    }, 20);
}
async function loadStats() {
    console.log(' Loading stats (static)...');
    const statsUsers = document.getElementById('statsUsers');
    const statsVocab = document.getElementById('statsVocab');
    const statsGrammar = document.getElementById('statsGrammar');
    const statsTests = document.getElementById('statsTests');
    if (statsUsers) animateCounter(statsUsers, 150);
    if (statsVocab) animateCounter(statsVocab, 500);
    if (statsGrammar) animateCounter(statsGrammar, 50);
    if (statsTests) animateCounter(statsTests, 25);
}
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const href = this.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});
document.addEventListener('DOMContentLoaded', () => {
    loadStats();
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);
    document.querySelectorAll('.feature-card').forEach(card => {
        observer.observe(card);
    });
});
function showLoading(element) {
    element.innerHTML = `
        <div class="loading">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Đang tải...</span>
            </div>
        </div>
    `;
}
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}
function showLoading(container) {
    if (container) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2">Đang tải...</p>
            </div>
        `;
    }
}
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    toast.style.top = '20px';
    toast.style.right = '20px';
    toast.style.zIndex = '9999';
    toast.style.minWidth = '300px';
    toast.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 5000);
}
function isAuthenticated() {
    return localStorage.getItem('token') !== null;
}
function getLevelBadgeColor(level) {
    switch(level) {
        case 'A1': return 'success';
        case 'A2': return 'info';
        case 'B1': return 'warning';
        case 'B2': return 'primary';
        case 'C1': return 'secondary';
        case 'C2': return 'dark';
        default: return 'light';
    }
}
function getCategoryIcon(category) {
    const icons = {
        'Animals': 'fas fa-paw',
        'Food': 'fas fa-utensils',
        'Technology': 'fas fa-laptop',
        'Business': 'fas fa-briefcase',
        'Daily Life': 'fas fa-home',
        'Sports': 'fas fa-futbol',
        'Education': 'fas fa-graduation-cap',
        'Travel': 'fas fa-plane',
        'Tenses': 'fas fa-clock',
        'Conditionals': 'fas fa-question-circle',
        'Passive Voice': 'fas fa-exchange-alt',
        'Modal Verbs': 'fas fa-key',
        'Articles': 'fas fa-font',
        'Prepositions': 'fas fa-map-marker-alt',
        'Vocabulary': 'fas fa-book',
        'Grammar': 'fas fa-language',
        'Reading': 'fas fa-book-open',
        'Listening': 'fas fa-headphones'
    };
    return icons[category] || 'fas fa-book';
}
function playAudioDirectly(word) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        utterance.pitch = 1;
        utterance.volume = 1;
        console.log(' Playing audio for word:', word);
        utterance.onstart = () => {
            console.log(' Speech started');
        };
        utterance.onend = () => {
            console.log(' Speech ended');
        };
        utterance.onerror = (event) => {
            console.error(' Speech error:', event.error);
            showToast('Lỗi phát âm: ' + event.error, 'error');
        };
        speechSynthesis.speak(utterance);
    } else {
        console.error('Speech synthesis not supported');
        showToast('Trình duyệt không hỗ trợ phát âm', 'warning');
    }
}
function playAudio(word) {
    playAudioDirectly(word);
}

