let allTests = [];
let completedTests = [];
let currentTest = null;
let currentQuestionIndex = 0;
let userAnswers = [];
let timer = null;
let timeRemaining = 0;
let currentFilter = 'all';
async function loadTestsFromAPI() {
    try {
        console.log('=== Loading Tests from API ===');
        showLoading(document.getElementById('testContainer'));
        try {
            const apiBase = window.API_BASE_URL || window.location.origin + '/api';
            const response = await fetch(`${apiBase}/tests`);
            if (response.ok) {
                const testsData = await response.json();
                console.log(` Total tests in database: ${testsData.length}`);
                if (isAuthenticated()) {
                    try {
                        const apiBase = window.API_BASE_URL || window.location.origin + '/api';
                        const completedResponse = await fetch(`${apiBase}/tests/user/completed`);
                        if (completedResponse.ok) {
                            completedTests = await completedResponse.json();
                            console.log(` User completed tests: ${completedTests.length}`);
                        }
                    } catch (error) {
                        console.log(' No completed tests available');
                        completedTests = [];
                    }
                }
                allTests = testsData;
                const categories = [...new Set(testsData.map(test => test.category))];
                const levels = [...new Set(testsData.map(test => test.level))];
                console.log(' Available categories:', categories);
                console.log(' Available levels:', levels);
                if (testsData.length > 0) {
                    console.log(' Sample test:', {
                        id: testsData[0]._id,
                        title: testsData[0].title,
                        category: testsData[0].category,
                        level: testsData[0].level,
                        questions: testsData[0].questions?.length || 0
                    });
                }
                displayTests(testsData);
                console.log(' Tests loaded from API successfully');
                return;
            }
        } catch (apiError) {
            console.log(' API not available, trying JSON fallback...');
        }
        await loadTestsFromJSON();
    } catch (error) {
        console.error(' Error loading tests:', error);
        showToast('Không thể tải danh sách bài kiểm tra', 'danger');
    }
}
async function loadTestsFromJSON() {
    try {
        console.log(' Loading tests from JSON...');
        showLoading(document.getElementById('testContainer'));
        const testsResponse = await fetch('../json/tests.json');
        const testsData = await testsResponse.json();
        console.log(` Total tests from JSON: ${testsData.length}`);
        if (testsData.length > 0) {
            console.log('🔍 First test from JSON:', {
                id: testsData[0]._id,
                title: testsData[0].title,
                questionsCount: testsData[0].questions?.length || 0,
                firstQuestionStructure: testsData[0].questions?.[0] ? {
                    questionId: testsData[0].questions[0].questionId,
                    questionText: testsData[0].questions[0].questionText,
                    question: testsData[0].questions[0].question,
                    options: testsData[0].questions[0].options?.length || 0,
                    correctAnswer: testsData[0].questions[0].correctAnswer
                } : 'No questions'
            });
        }
        if (isAuthenticated()) {
            try {
                const completedResponse = await fetch('../json/usertests.json');
                const completedData = await completedResponse.json();
                completedTests = completedData;
                console.log(` User completed tests from JSON: ${completedTests.length}`);
            } catch (error) {
                console.log('No completed tests data available');
                completedTests = [];
            }
        }
        allTests = testsData;
        displayTests(testsData);
        console.log(' Tests loaded from JSON successfully');
    } catch (error) {
        console.error(' Error loading tests from JSON:', error);
        displayFallbackTests();
    }
}
function displayFallbackTests() {
    const sampleTests = [
        {
            _id: '1',
            title: 'Grammar Test - Present Tense',
            description: 'Kiểm tra kiến thức về thì hiện tại',
            category: 'Grammar',
            level: 'A1',
            duration: 15,
            questions: [
                {
                    questionId: 1,
                    questionText: 'She _____ to school every day.',
                    options: ['go', 'goes', 'going', 'gone'],
                    correctAnswer: 1
                },
                {
                    questionId: 2,
                    questionText: 'They _____ in London.',
                    options: ['live', 'lives', 'living', 'are living'],
                    correctAnswer: 0
                }
            ]
        },
        {
            _id: '2', 
            title: 'Vocabulary Test - Animals',
            description: 'Kiểm tra từ vựng về động vật',
            category: 'Vocabulary',
            level: 'A1',
            duration: 10,
            questions: [
                {
                    questionId: 1,
                    questionText: 'What is "con mèo" in English?',
                    options: ['Dog', 'Cat', 'Bird', 'Fish'],
                    correctAnswer: 1
                },
                {
                    questionId: 2,
                    questionText: 'What do you call a baby dog?',
                    options: ['Kitten', 'Puppy', 'Calf', 'Chick'],
                    correctAnswer: 1
                }
            ]
        }
    ];
    allTests = sampleTests;
    displayTests(sampleTests);
    console.log(' Displaying fallback sample tests with correct structure');
}
function displayTests(tests) {
    const container = document.getElementById('testContainer');
    if (!tests || tests.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    Không tìm thấy bài kiểm tra nào.
                </div>
            </div>
        `;
        return;
    }
    container.innerHTML = tests.map(test => {
        const completedTest = completedTests.find(ct => ct.testId === test._id);
        const isCompleted = !!completedTest;
        return `
            <div class="col-lg-6">
                <div class="test-card position-relative" onclick="viewTestDetails('${test._id}')">
                    ${isCompleted ? `<div class="completed-badge"><i class="fas fa-check-circle me-1"></i>Đã hoàn thành</div>` : ''}
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <div>
                            <h5 class="card-title mb-2">${test.title}</h5>
                            <div class="d-flex gap-2">
                                <span class="badge bg-primary">${test.category}</span>
                                <span class="badge bg-${getLevelBadgeColor(test.level)}">${test.level}</span>
                            </div>
                        </div>
                        <i class="${getCategoryIcon(test.category)} text-primary fs-3"></i>
                    </div>
                    <p class="text-muted mb-3">${test.description}</p>
                    ${isCompleted ? `
                        <div class="progress-display mb-3">
                            <div class="d-flex justify-content-between align-items-center">
                                <div>
                                    <div class="fw-bold text-success">Điểm: ${completedTest.score}%</div>
                                    <small class="text-muted">Đúng ${completedTest.correctCount}/${completedTest.totalQuestions} câu</small>
                                </div>
                                <div class="text-end">
                                    <small class="text-muted">Thời gian: ${completedTest.timeTaken}</small>
                                    <div class="progress mt-1" style="width: 100px; height: 6px;">
                                        <div class="progress-bar bg-${completedTest.score >= 80 ? 'success' : completedTest.score >= 60 ? 'info' : 'warning'}" 
                                             style="width: ${completedTest.score}%"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ` : ''}
                    <div class="test-meta">
                        <div class="d-flex gap-3">
                            <small class="text-muted">
                                <i class="fas fa-question-circle me-1"></i>
                                ${test.questions.length} câu hỏi
                            </small>
                            <small class="text-muted">
                                <i class="fas fa-clock me-1"></i>
                                ${test.duration} phút
                            </small>
                        </div>
                        <div class="d-flex gap-2">
                            ${isCompleted ? `
                                <button class="btn btn-success btn-sm" onclick="event.stopPropagation(); viewTestResult('${test._id}')">
                                    <i class="fas fa-trophy me-1"></i>Xem kết quả
                                </button>
                            ` : ''}
                            <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); startTestDirectly('${test._id}')">
                                ${isCompleted ? 'Làm lại' : 'Làm bài'} <i class="fas fa-play ms-1"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}
function viewTestDetails(testId) {
    window.location.href = `test-details.html?id=${testId}`;
}
function startTestDirectly(testId) {
    if (!isAuthenticated()) {
        showToast('Vui lòng đăng nhập để làm bài kiểm tra', 'warning');
        return;
    }
    window.location.href = `test-take.html?id=${testId}`;
}
function filterTests(filterType) {
    currentFilter = filterType;
    console.log(' Filtering tests by:', filterType);
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('btn-primary', 'active');
        if (btn.getAttribute('data-filter') === 'A1' || 
            btn.getAttribute('data-filter') === 'A2' || 
            btn.getAttribute('data-filter') === 'B1') {
            btn.classList.remove('btn-outline-primary');
            btn.classList.add('btn-outline-secondary');
        } else {
            btn.classList.remove('btn-outline-secondary');
            btn.classList.add('btn-outline-primary');
        }
    });
    const activeBtn = document.querySelector(`[data-filter="${filterType}"]`);
    if (activeBtn) {
        activeBtn.classList.remove('btn-outline-primary', 'btn-outline-secondary');
        activeBtn.classList.add('btn-primary', 'active');
    }
    let filteredTests = allTests;
    if (filterType !== 'all') {
        filteredTests = allTests.filter(test => {
            if (filterType === 'Grammar' || filterType === 'Vocabulary' || filterType === 'Reading') {
                return test.category === filterType;
            }
            else if (['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(filterType)) {
                return test.level === filterType;
            }
            return false;
        });
    }
    console.log(` Filtered to ${filteredTests.length} tests (from ${allTests.length} total)`);
    displayTests(filteredTests);
}
function showCompletedTests() {
    if (!isAuthenticated()) {
        showToast('Vui lòng đăng nhập để xem bài đã hoàn thành', 'warning');
        return;
    }
    const localCompletedTests = JSON.parse(localStorage.getItem('completedTests') || '[]');
    document.getElementById('testListSection').classList.add('d-none');
    document.getElementById('completedTestsSection').classList.remove('d-none');
    const container = document.getElementById('completedTestsContainer');
    if (localCompletedTests.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <h4>Chưa hoàn thành bài kiểm tra nào</h4>
                    <p>Hãy làm một vài bài kiểm tra để xem kết quả tại đây!</p>
                </div>
            </div>
        `;
        return;
    }
    container.innerHTML = localCompletedTests.map(completedTest => `
        <div class="col-lg-6">
            <div class="test-card">
                <div class="d-flex justify-content-between align-items-start mb-3">
                    <div>
                        <h5 class="card-title mb-2">${completedTest.testTitle}</h5>
                        <div class="d-flex gap-2">
                            <span class="badge bg-primary">${completedTest.testCategory}</span>
                            <span class="badge bg-${getLevelBadgeColor(completedTest.testLevel)}">${completedTest.testLevel}</span>
                            <span class="badge bg-success">Điểm: ${completedTest.score}%</span>
                        </div>
                    </div>
                </div>
                <div class="progress-display mb-3">
                    <p class="mb-2"><strong>Hoàn thành:</strong> ${new Date(completedTest.completedAt).toLocaleString('vi-VN')}</p>
                    <p class="mb-2"><strong>Thời gian làm bài:</strong> ${completedTest.timeTaken}</p>
                    <div class="progress mb-2" style="height: 10px;">
                        <div class="progress-bar bg-${completedTest.score >= 80 ? 'success' : completedTest.score >= 60 ? 'info' : completedTest.score >= 40 ? 'warning' : 'danger'}" 
                             style="width: ${completedTest.score}%"></div>
                    </div>
                    <div class="d-flex justify-content-between">
                        <small class="text-muted">Đúng ${completedTest.correctCount}/${completedTest.totalQuestions} câu</small>
                        <small class="fw-bold">${completedTest.score}%</small>
                    </div>
                </div>
                <div class="d-flex gap-2">
                    <button class="btn btn-success flex-fill" onclick="viewTestResult('${completedTest.testId}')">
                        <i class="fas fa-trophy me-1"></i>Xem kết quả chi tiết
                    </button>
                    <button class="btn btn-outline-primary" onclick="retakeCompletedTest('${completedTest.testId}')">
                        <i class="fas fa-redo me-1"></i>Làm lại
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}
function viewTestResult(testId) {
    const completedTest = completedTests.find(ct => ct.testId === testId);
    const test = allTests.find(t => t._id === testId);
    if (!completedTest || !test) {
        showToast('Không tìm thấy kết quả bài kiểm tra', 'error');
        return;
    }
    document.getElementById('testListSection').classList.add('d-none');
    document.getElementById('completedTestsSection').classList.add('d-none');
    document.getElementById('resultsSection').classList.remove('d-none');
    showTestResults({
        score: completedTest.score,
        correctAnswers: completedTest.correctCount,
        totalQuestions: completedTest.totalQuestions,
        testTitle: completedTest.testTitle,
        timeTaken: completedTest.timeTaken,
        completedAt: completedTest.completedAt.$date
    });
}
function showTestResults(results) {
    document.getElementById('scoreDisplay').textContent = `${results.score}%`;
    document.getElementById('correctCount').textContent = results.correctAnswers;
    document.getElementById('incorrectCount').textContent = results.totalQuestions - results.correctAnswers;
    document.getElementById('totalQuestions').textContent = results.totalQuestions;
    let message = '';
    if (results.score >= 80) {
        message = 'Xuất sắc! Bạn đã làm rất tốt!';
    } else if (results.score >= 60) {
        message = 'Tốt! Tiếp tục cố gắng!';
    } else if (results.score >= 40) {
        message = 'Cần cải thiện thêm. Hãy ôn luyện kỹ hơn!';
    } else {
        message = 'Cần nỗ lực nhiều hơn. Đừng nản chí!';
    }
    document.getElementById('scoreMessage').textContent = message;
    saveTestResult(results);
    const detailedContainer = document.getElementById('detailedResults');
    detailedContainer.innerHTML = `
        <div class="alert alert-light mb-4">
            <div class="row">
                <div class="col-md-6">
                    <strong>Bài kiểm tra:</strong> ${currentTest.title}
                </div>
                <div class="col-md-6">
                    <strong>Thời gian hoàn thành:</strong> ${new Date().toLocaleString('vi-VN')}
                </div>
            </div>
            <div class="row mt-2">
                <div class="col-md-6">
                    <strong>Thời gian làm bài:</strong> ${results.timeTaken}
                </div>
                <div class="col-md-6">
                    <strong>Điểm đạt được:</strong> ${results.score}% (${results.correctAnswers}/${results.totalQuestions} câu đúng)
                </div>
            </div>
        </div>
        <div class="text-center">
            <a href="result.html?testId=${currentTest._id}" class="btn btn-primary me-3">
                <i class="fas fa-list-check me-2"></i>Xem chi tiết đầy đủ
            </a>
            <a href="test-details.html?id=${currentTest._id}" class="btn btn-outline-info">
                <i class="fas fa-info-circle me-2"></i>Xem thông tin bài test
            </a>
        </div>
    `;
}
function saveTestResult(results) {
    try {
        const testResult = {
            testId: currentTest._id,
            testTitle: currentTest.title,
            testCategory: currentTest.category,
            testLevel: currentTest.level,
            score: results.score,
            correctCount: results.correctAnswers,
            totalQuestions: results.totalQuestions,
            timeTaken: results.timeTaken,
            userAnswers: userAnswers,
            completedAt: new Date().toISOString(),
            imageUrl: currentTest.imageUrl || ''
        };
        let completedTests = JSON.parse(localStorage.getItem('completedTests') || '[]');
        completedTests.push(testResult);
        localStorage.setItem('completedTests', JSON.stringify(completedTests));
        console.log('✅ Test result saved to localStorage');
    } catch (error) {
        console.error('❌ Error saving test result:', error);
    }
}
function showCompletedTests() {
    if (!isAuthenticated()) {
        showToast('Vui lòng đăng nhập để xem bài đã hoàn thành', 'warning');
        return;
    }
    const localCompletedTests = JSON.parse(localStorage.getItem('completedTests') || '[]');
    document.getElementById('testListSection').classList.add('d-none');
    document.getElementById('completedTestsSection').classList.remove('d-none');
    const container = document.getElementById('completedTestsContainer');
    if (localCompletedTests.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <h4>Chưa hoàn thành bài kiểm tra nào</h4>
                    <p>Hãy làm một vài bài kiểm tra để xem kết quả tại đây!</p>
                </div>
            </div>
        `;
        return;
    }
    container.innerHTML = localCompletedTests.map(completedTest => `
        <div class="col-lg-6">
            <div class="test-card">
                <div class="d-flex justify-content-between align-items-start mb-3">
                    <div>
                        <h5 class="card-title mb-2">${completedTest.testTitle}</h5>
                        <div class="d-flex gap-2">
                            <span class="badge bg-primary">${completedTest.testCategory}</span>
                            <span class="badge bg-${getLevelBadgeColor(completedTest.testLevel)}">${completedTest.testLevel}</span>
                            <span class="badge bg-success">Điểm: ${completedTest.score}%</span>
                        </div>
                    </div>
                </div>
                <div class="progress-display mb-3">
                    <p class="mb-2"><strong>Hoàn thành:</strong> ${new Date(completedTest.completedAt).toLocaleString('vi-VN')}</p>
                    <p class="mb-2"><strong>Thời gian làm bài:</strong> ${completedTest.timeTaken}</p>
                    <div class="progress mb-2" style="height: 10px;">
                        <div class="progress-bar bg-${completedTest.score >= 80 ? 'success' : completedTest.score >= 60 ? 'info' : completedTest.score >= 40 ? 'warning' : 'danger'}" 
                             style="width: ${completedTest.score}%"></div>
                    </div>
                    <div class="d-flex justify-content-between">
                        <small class="text-muted">Đúng ${completedTest.correctCount}/${completedTest.totalQuestions} câu</small>
                        <small class="fw-bold">${completedTest.score}%</small>
                    </div>
                </div>
                <div class="d-flex gap-2">
                    <button class="btn btn-success flex-fill" onclick="viewTestResult('${completedTest.testId}')">
                        <i class="fas fa-trophy me-1"></i>Xem kết quả chi tiết
                    </button>
                    <button class="btn btn-outline-primary" onclick="retakeCompletedTest('${completedTest.testId}')">
                        <i class="fas fa-redo me-1"></i>Làm lại
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}
function retakeCompletedTest(testId) {
    startTest(testId);
}
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}
function calculateLocalResults() {
    let correctCount = 0;
    const totalQuestions = currentTest.questions.length;
    console.log('🔍 Debug calculateLocalResults:', {
        totalQuestions: totalQuestions,
        userAnswers: userAnswers,
        firstQuestion: currentTest.questions[0]
    });
    const results = currentTest.questions.map((question, index) => {
        const userAnswer = userAnswers[index];
        const correctAnswer = question.correctAnswer;
        const isCorrect = userAnswer === correctAnswer;
        if (isCorrect) correctCount++;
        console.log(`Question ${index + 1}:`, {
            questionText: question.questionText || question.question,
            userAnswer: userAnswer,
            correctAnswer: correctAnswer,
            isCorrect: isCorrect
        });
        return {
            question: question.questionText || question.question,
            userAnswer,
            correctAnswer,
            isCorrect,
            explanation: question.explanation || ''
        };
    });
    const score = Math.round((correctCount / totalQuestions) * 100);
    const timeTaken = formatTime((currentTest.duration * 60) - timeRemaining);
    console.log('📊 Local calculation results:', {
        score,
        correctCount,
        totalQuestions,
        timeTaken
    });
    return {
        score,
        correctAnswers: correctCount,
        totalQuestions,
        timeTaken,
        results
    };
}
function debugTestStructure(test) {
    console.log(' Debug Test Structure:');
    console.log('Test ID:', test._id);
    console.log('Test Title:', test.title);
    console.log('Questions count:', test.questions?.length || 0);
    if (test.questions && test.questions.length > 0) {
        const firstQuestion = test.questions[0];
        console.log('First question structure:', {
            questionId: firstQuestion.questionId,
            questionText: firstQuestion.questionText,
            question: firstQuestion.question,
            options: firstQuestion.options,
            correctAnswer: firstQuestion.correctAnswer
        });
    }
}
async function loadTestsFromJSON() {
    try {
        console.log(' Loading tests from JSON...');
        showLoading(document.getElementById('testContainer'));
        const testsResponse = await fetch('../json/tests.json');
        const testsData = await testsResponse.json();
        console.log(` Total tests from JSON: ${testsData.length}`);
        if (testsData.length > 0) {
            console.log(' First test from JSON:', {
                id: testsData[0]._id,
                title: testsData[0].title,
                questionsCount: testsData[0].questions?.length || 0,
                firstQuestionStructure: testsData[0].questions?.[0] ? {
                    questionId: testsData[0].questions[0].questionId,
                    questionText: testsData[0].questions[0].questionText,
                    question: testsData[0].questions[0].question,
                    options: testsData[0].questions[0].options?.length || 0,
                    correctAnswer: testsData[0].questions[0].correctAnswer
                } : 'No questions'
            });
        }
        if (isAuthenticated()) {
            try {
                const completedResponse = await fetch('../json/usertests.json');
                const completedData = await completedResponse.json();
                completedTests = completedData;
                console.log(` User completed tests from JSON: ${completedTests.length}`);
            } catch (error) {
                console.log('No completed tests data available');
                completedTests = [];
            }
        }
        allTests = testsData;
        displayTests(testsData);
        console.log(' Tests loaded from JSON successfully');
    } catch (error) {
        console.error(' Error loading tests from JSON:', error);
        displayFallbackTests();
    }
}

