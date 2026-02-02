function generateWrongAnswers(correctAnswer) {
    const wrongAnswerPools = {
        animal: ["Loài thực vật", "Loại hoa", "Nơi ở", "Dụng cụ nhà bếp", "Phương tiện giao thông"],
        food: ["Loại đồ chơi", "Dụng cụ học tập", "Vật dụng cá nhân", "Nơi công cộng", "Loại thức uống"],
        technology: ["Loại động vật", "Món ăn", "Đồ nội thất", "Trang phục", "Vật liệu xây dựng"],
        default: ["Thể loại âm nhạc", "Môn thể thao", "Nội thất", "Thiết bị điện tử", "Ngành nghề"]
    };
    let pool = wrongAnswerPools.default;
    if (correctAnswer.includes("Con") || correctAnswer.includes("con")) {
        pool = wrongAnswerPools.animal;
    } else if (correctAnswer.includes("Quả") || correctAnswer.includes("ăn") || correctAnswer.includes("uống")) {
        pool = wrongAnswerPools.food;
    }
    const shuffled = pool.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 2);
}
function speakWord(word) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        utterance.pitch = 1;
        utterance.volume = 1;
        utterance.onstart = () => {
            console.log('Speech started for:', word);
        };
        utterance.onend = () => {
            console.log('Speech ended for:', word);
        };
        utterance.onerror = (event) => {
            console.error('Speech error:', event);
            showToast('Lỗi phát âm: ' + event.error, 'error');
        };
        speechSynthesis.speak(utterance);
    } else {
        console.error('Speech synthesis not supported');
        showToast('Trình duyệt không hỗ trợ phát âm', 'warning');
    }
}
function playAudio(word) {
    speakWord(word);
}
function playAudioDirectly(word) {
    speakWord(word);
}
function isAuthenticated() {
    return localStorage.getItem('token') !== null;
}
async function loadTopicsFromAPI() {
    try {
        console.log('Loading topics from API...');
        showLoading(document.getElementById('topicsContainer'));
        const response = await apiCall('/vocabulary/topics');
        console.log('Topics loaded:', response);
        displayTopics(response);
    } catch (error) {
        console.error('Error loading topics from API:', error);
        loadTopicsFromJSON();
    }
}
async function loadTopicsFromJSON() {
    try {
        console.log('Loading topics from JSON...');
        const response = await fetch('../json/topics.json');
        const topics = await response.json();
        console.log('Topics from JSON:', topics);
        displayTopics(topics);
    } catch (error) {
        console.error('Error loading topics from JSON:', error);
        displayFallbackTopics();
    }
}
function displayFallbackTopics() {
    const sampleTopics = [
        { 
            ID_CD: 1,
            Name_CD: 'Animals', 
            Description_CD: 'Học từ vựng về động vật', 
            Level: 'A1', 
            WordCount: 25, 
            BackgroundColor: '#ffe6e6', 
            IconPath: '/images/topics/animals.jpg'
        },
        { 
            ID_CD: 2,
            Name_CD: 'Food & Drinks', 
            Description_CD: 'Từ vựng về đồ ăn', 
            Level: 'A1', 
            WordCount: 30, 
            BackgroundColor: '#e6f7f7', 
            IconPath: '/images/topics/food.jpg'
        },
        { 
            ID_CD: 3,
            Name_CD: 'School', 
            Description_CD: 'Từ vựng trường học', 
            Level: 'A2', 
            WordCount: 35, 
            BackgroundColor: '#f7b731',
            IconPath: '/images/topics/school.jpg'
        },
        { 
            ID_CD: 4,
            Name_CD: 'Sports', 
            Description_CD: 'Các môn thể thao', 
            Level: 'A2', 
            WordCount: 28, 
            BackgroundColor: '#5f27cd',
            IconPath: '/images/topics/sports.jpg'
        },
        { 
            ID_CD: 5,
            Name_CD: 'Jobs & Professions', 
            Description_CD: 'Nghề nghiệp', 
            Level: 'B1', 
            WordCount: 40, 
            BackgroundColor: '#00d2d3',
            IconPath: '/images/topics/jobs.jpg'
        },
        { 
            ID_CD: 6,
            Name_CD: 'Family', 
            Description_CD: 'Các từ về gia đình', 
            Level: 'A1', 
            WordCount: 20, 
            BackgroundColor: '#45b7d1',
            IconPath: '/images/topics/family.jpg'
        }
    ];
    displayTopics(sampleTopics);
}
function displayTopics(topics) {
    const container = document.getElementById('topicsContainer');
    if (!container) {
        console.error('topicsContainer not found');
        return;
    }
    if (!topics || topics.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    Chưa có chủ đề từ vựng nào.
                </div>
            </div>
        `;
        return;
    }
    console.log('Displaying topics:', topics);
    container.innerHTML = topics.map(topic => `
        <div class="col-md-6 col-lg-4">
            <div class="card h-100 border-0 shadow-sm topic-card" style="background: ${topic.BackgroundColor || '#f8f9fa'};" 
                 onclick="viewTopic('${topic.ID_CD}')">
                <div class="card-body p-4">
                    <div class="d-flex justify-content-between mb-3">
                        <span class="badge bg-primary text-white">${topic.Level}</span>
                        <span class="badge bg-secondary text-white">${topic.WordCount} từ</span>
                    </div>
                    <div class="text-center mb-3">
                        <div class="topic-icon-container">
                            <img src="${getTopicImagePath(topic.Name_CD)}" alt="${topic.Name_CD}" 
                                 style="width: 100%; height: 100%; object-fit: cover;"
                                 onerror="this.onerror=null; this.parentNode.innerHTML='<i class=\\'fas fa-${getTopicIcon(topic.Name_CD)} fa-3x text-primary\\'></i>';">
                        </div>
                    </div>
                    <h4 class="card-title text-center fw-bold mb-3 text-dark">${topic.Name_CD}</h4>
                    <p class="card-text text-center text-muted">${topic.Description_CD}</p>
                    <button class="btn btn-primary w-100 mt-3">
                        <i class="fas fa-book me-2"></i> Học ngay
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    observeScrollAnimations();
}
function getTopicIcon(topicName) {
    const icons = {
        'Animals': 'paw',
        'Food & Drinks': 'utensils',
        'School': 'school',
        'Sports': 'futbol',
        'Jobs & Professions': 'briefcase',
        'Family': 'users',
        'Travel': 'plane',
        'Technology': 'laptop',
        'Health & Medicine': 'user-md',
        'Environment': 'leaf',
        'Business': 'chart-line',
        'Entertainment': 'music',
        'Adverbs': 'clock',
        'Prepositions': 'arrows-alt',
        'Conjunctions': 'link',
        'Determiners': 'tag',
        'Interjections': 'exclamation'
    };
    return icons[topicName] || 'book';
}
function getTopicImagePath(topicName) {
    const imageMap = {
        'Animals': '/images/topics/animals.jpg',
        'Food & Drinks': '/images/topics/food.jpg',
        'School': '/images/topics/school.jpg',
        'Sports': '/images/topics/sports.jpg',
        'Jobs & Professions': '/images/topics/jobs.jpg',
        'Technology': '/images/topics/technology.jpg',
        'Family': '/images/topics/family.jpg',
        'Travel': '/images/topics/travel.jpg',
        'Health & Medicine': '/images/topics/health.jpg',
        'Environment': '/images/topics/environment.jpg',
        'Business': '/images/topics/business.jpg',
        'Entertainment': '/images/topics/entertainment.jpg',
        'Adverbs': '/images/topics/adverbs.jpg',
        'Prepositions': '/images/topics/prepositions.jpg',
        'Conjunctions': '/images/topics/conjunctions.jpg',
        'Determiners': '/images/topics/determiners.jpg',
        'Interjections': '/images/topics/interjections.jpg'
    };
    return imageMap[topicName] || `/images/topics/${topicName.toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and')}.jpg`;
}
function getFallbackIcon(topicName) {
    return createColoredPlaceholder(topicName);
}
function createColoredPlaceholder(text) {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
    const randomColor = colors[Math.abs(text.charCodeAt(0)) % colors.length];
    const encodedText = encodeURIComponent(text.charAt(0));
    return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="${randomColor}"/><text x="60" y="75" font-family="Arial" font-size="40" fill="white" text-anchor="middle">${encodedText}</text></svg>`;
}
function viewTopic(topicId) {
    window.location.href = `topic.html?id=${topicId}`;
}
async function loadTopicDetails() {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const topicId = urlParams.get('id');
        if (!topicId) {
            showToast('Không tìm thấy ID chủ đề', 'error');
            return;
        }
        const response = await apiCall(`/vocabulary/topic/${topicId}`);
        if (response && response.topic) {
            displayTopicHeader(response.topic);
            displayVocabularyWords(response.vocabularies || []);
        }
    } catch (error) {
        console.error('Error loading topic details:', error);
        showToast('Không thể tải chi tiết chủ đề', 'danger');
    }
}
function displayTopicHeader(topic) {
    document.getElementById('topicTitle').textContent = topic.Name_CD;
    document.getElementById('topicDescription').textContent = topic.Description_CD;
    document.getElementById('wordCount').textContent = `${topic.WordCount} từ vựng`;
    document.getElementById('topicLevel').textContent = topic.Level;
    document.getElementById('topicBreadcrumb').textContent = topic.Name_CD;
    const imageContainer = document.getElementById('topicImageContainer');
    imageContainer.innerHTML = `
        <img src="${getTopicImagePath(topic.Name_CD)}" alt="${topic.Name_CD}" 
             style="width: 100%; height: 100%; object-fit: cover; border-radius: 15px;"
             onerror="this.onerror=null; this.parentNode.innerHTML='<div class=\\'topic-image-placeholder d-flex align-items-center justify-content-center\\' style=\\'width: 100%; height: 100%; background: linear-gradient(135deg, #4A90E2 0%, #667eea 100%); border-radius: 15px; color: white;\\'><div class=\\'text-center\\'><i class=\\'fas fa-folder-open fa-4x mb-2\\'></i><h5>Topic Image</h5></div></div>';">
    `;
}
function displayVocabularyWords(vocabularies) {
    const container = document.getElementById('vocabularyContainer');
    if (!vocabularies || vocabularies.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    Chưa có từ vựng nào trong chủ đề này.
                </div>
            </div>
        `;
        return;
    }
    container.innerHTML = vocabularies.map(vocab => `
        <div class="col-md-6 col-lg-4">
            <div class="card h-100 border-0 shadow-sm vocabulary-card" onclick="viewVocabularyDetails('${vocab.ID_TV}')">
                <div class="card-body p-4">
                    <div class="text-center mb-3">
                        <img src="${vocab.Image_TV || '/images/vocabulary/default.jpg'}" 
                             alt="${vocab.Word_TV}" 
                             class="vocabulary-image"
                             style="width: 100px; height: 100px; object-fit: cover; border-radius: 10px;"
                             onerror="this.onerror=null; this.src='/images/vocabulary/default.jpg';">
                    </div>
                    <h5 class="card-title text-center fw-bold text-primary">${vocab.Word_TV}</h5>
                    <p class="card-text text-center text-muted">${vocab.Meaning_TV}</p>
                    <div class="d-flex justify-content-between align-items-center mt-3">
                        <span class="badge bg-light text-dark">${vocab.PartOfSpeech}</span>
                        <button class="btn btn-outline-primary btn-sm" onclick="event.stopPropagation(); playAudio('${vocab.Word_TV}')">
                            <i class="fas fa-volume-up"></i>
                        </button>
                    </div>
                    <div class="mt-3">
                        <small class="text-muted">${vocab.Example_TV}</small>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}
function viewVocabularyDetails(vocabId) {
    window.location.href = `details.html?id=${vocabId}`;
}
function observeScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate__animated', 'animate__fadeInUp');
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.topic-card, .vocabulary-card').forEach(el => {
        observer.observe(el);
    });
}
function showLoading(container) {
    container.innerHTML = `
        <div class="col-12 text-center">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Đang tải...</span>
            </div>
            <p class="mt-2">Đang tải dữ liệu...</p>
        </div>
    `;
}
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        const contentElements = document.querySelectorAll('.card-body, .vocabulary-card, .topic-card');
        contentElements.forEach(element => {
            element.classList.add('translatable-content');
        });
    }, 1000);
});

