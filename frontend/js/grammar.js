let allGrammar = [];
async function loadGrammarFromJSON() {
    try {
        console.log('=== Loading Grammar Data ===');
        try {
            const apiBase = window.API_BASE_URL || window.location.origin + '/api';
            const response = await fetch(`${apiBase}/grammar`);
            if (response.ok) {
                const grammarData = await response.json();
                console.log(` Total grammar lessons in database: ${grammarData.length}`);
                allGrammar = grammarData;
                const categorizedGrammar = categorizeGrammarByLevel(grammarData);
                console.log(' Grammar categorized:', {
                    basic: categorizedGrammar.basic.length,
                    intermediate: categorizedGrammar.intermediate.length,
                    advanced: categorizedGrammar.advanced.length
                });
                displayGrammarByCategory('basic', categorizedGrammar.basic);
                displayGrammarByCategory('intermediate', categorizedGrammar.intermediate);  
                displayGrammarByCategory('advanced', categorizedGrammar.advanced);
                console.log(' Grammar loaded from API successfully');
                return;
            }
        } catch (apiError) {
            console.log(' API not available, trying JSON fallback...');
        }
        const response = await fetch('../../json/grammar.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const grammarData = await response.json();
        console.log(` Total grammar lessons from JSON: ${grammarData.length}`);
        allGrammar = grammarData;
        const categorizedGrammar = categorizeGrammarByLevel(grammarData);
        displayGrammarByCategory('basic', categorizedGrammar.basic);
        displayGrammarByCategory('intermediate', categorizedGrammar.intermediate);
        displayGrammarByCategory('advanced', categorizedGrammar.advanced);
        console.log(' Grammar loaded from JSON successfully');
    } catch (error) {
        console.error(' Error loading grammar:', error);
        displayFallbackGrammar();
    }
}
function displayFallbackGrammar() {
    const sampleGrammar = {
        basic: [
            {
                ID_NP: 1,
                Title_NP: "Simple Present Tense",
                Description_NP: "Học cách diễn đạt thói quen, sự thật và hoạt động thường xuyên bằng thì hiện tại đơn",
                Level: "A1",
                TopicName: "Basic Grammar",
                TimeUpload_NP: { $date: { $numberLong: "1735689600000" } }
            },
            {
                ID_NP: 2,
                Title_NP: "Present Continuous Tense", 
                Description_NP: "Hiểu và sử dụng thì hiện tại tiếp diễn để diễn đạt hành động đang diễn ra",
                Level: "A1",
                TopicName: "Basic Grammar",
                TimeUpload_NP: { $date: { $numberLong: "1735689600000" } }
            }
        ],
        intermediate: [
            {
                ID_NP: 5,
                Title_NP: "Present Perfect Tense",
                Description_NP: "Học cách sử dụng thì hiện tại hoàn thành để nói về hành động đã hoàn thành nhưng có liên quan đến hiện tại",
                Level: "B1",
                TopicName: "Intermediate Grammar",
                TimeUpload_NP: { $date: { $numberLong: "1735689600000" } }
            }
        ],
        advanced: [
            {
                ID_NP: 9,
                Title_NP: "Passive Voice",
                Description_NP: "Học cách sử dụng câu bị động trong tiếng Anh để nhấn mạnh đối tượng bị tác động",
                Level: "C1",
                TopicName: "Advanced Grammar",
                TimeUpload_NP: { $date: { $numberLong: "1735689600000" } }
            }
        ]
    };
    displayGrammarByCategory('basic', sampleGrammar.basic);
    displayGrammarByCategory('intermediate', sampleGrammar.intermediate);
    displayGrammarByCategory('advanced', sampleGrammar.advanced);
}
function categorizeGrammarByLevel(grammarData) {
    const categorized = {
        basic: [],
        intermediate: [],
        advanced: []
    };
    grammarData.forEach(grammar => {
        if (grammar.Level === 'A1' || grammar.Level === 'A2') {
            categorized.basic.push(grammar);
        } else if (grammar.Level === 'B1' || grammar.Level === 'B2') {
            categorized.intermediate.push(grammar);
        } else if (grammar.Level === 'C1' || grammar.Level === 'C2') {
            categorized.advanced.push(grammar);
        }
    });
    return categorized;
}
function displayGrammarByCategory(category, grammarList) {
    let containerId = '';
    let btnClass = 'btn-primary';
    switch(category) {
        case 'basic':
            containerId = 'basicGrammarContainer';
            btnClass = 'btn-primary';
            break;
        case 'intermediate':
            containerId = 'intermediateGrammarContainer';
            btnClass = 'btn-success';
            break;
        case 'advanced':
            containerId = 'advancedGrammarContainer';
            btnClass = 'btn-danger';
            break;
    }
    const container = document.getElementById(containerId);
    if (!grammarList || grammarList.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="alert alert-info text-center">
                    <i class="fas fa-info-circle me-2"></i>
                    Chưa có bài học ngữ pháp ${category === 'basic' ? 'cơ bản' : category === 'intermediate' ? 'trung cấp' : 'nâng cao'} nào. Vui lòng quay lại sau!
                </div>
            </div>
        `;
        return;
    }
    container.innerHTML = grammarList.map((grammar, index) => `
        <div class="col-lg-6 grammar-card-container" data-index="${index}">
            <div class="card h-100 border-0 shadow-sm hover-card grammar-card">
                <div class="card-body p-4">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <span class="level-badge level-${grammar.Level}">${grammar.Level}</span>
                        <small class="text-muted">
                            <i class="fas fa-calendar-alt me-1"></i>
                            ${formatDate(grammar.TimeUpload_NP?.$date?.$numberLong || grammar.TimeUpload_NP)}
                        </small>
                    </div>
                    <h3 class="card-title fw-bold mb-3">${grammar.Title_NP}</h3>
                    <p class="card-text text-muted mb-4">${grammar.Description_NP}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="badge bg-light text-dark">${grammar.TopicName}</span>
                        <button class="btn ${btnClass}" onclick="showGrammarDetail('${grammar.ID_NP}')">
                            <i class="fas fa-book-open me-2"></i> Học ngay
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
    setTimeout(() => {
        const cards = container.querySelectorAll('.grammar-card-container');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('loaded');
            }, index * 100);
        });
    }, 100);
}
function showGrammarDetail(grammarId) {
    window.location.href = `details.html?id=${grammarId}`;
}
document.addEventListener('DOMContentLoaded', () => {
    loadGrammarFromJSON();
    document.querySelectorAll('[data-bs-toggle="tab"]').forEach(tab => {
        tab.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('data-bs-target');
            const tabPane = document.querySelector(targetId);
            document.querySelectorAll('.tab-pane').forEach(pane => {
                pane.classList.remove('show', 'active');
            });
            document.querySelectorAll('[data-bs-toggle="tab"]').forEach(t => {
                t.classList.remove('active');
            });
            this.classList.add('active');
            tabPane.classList.add('show', 'active');
            const cards = tabPane.querySelectorAll('.grammar-card-container');
            if (cards.length > 0) {
                cards.forEach((card, index) => {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        card.style.transition = 'all 0.5s ease';
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, index * 100);
                });
            }
            setTimeout(() => {
                tabPane.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 100);
        });
        tab.addEventListener('shown.bs.tab', function(e) {
            const targetPane = document.querySelector(e.target.getAttribute('data-bs-target'));
            const cards = targetPane.querySelectorAll('.grammar-card-container');
            cards.forEach((card, index) => {
                card.style.animationDelay = `${index * 0.1}s`;
                card.classList.remove('animate');
                setTimeout(() => card.classList.add('animate'), 50);
            });
        });
    });
});

