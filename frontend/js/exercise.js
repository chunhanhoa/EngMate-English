let allExercises = [];
let allTopics = [];
let currentExerciseIndex = 0;
let currentTopicExercises = [];
let userAnswers = [];
let score = 0;
let startTime = null;
document.addEventListener('DOMContentLoaded', () => {
    loadExercisesFromJSON();
});
async function loadExercisesFromJSON() {
    try {
        console.log(' Loading exercises from JSON...');
        showLoading(document.getElementById('topicsContainer'));
        const response = await fetch('../json/exercise.json');
        if (!response.ok) {
            throw new Error('Cannot load exercise data');
        }
        allExercises = await response.json();
        console.log(` Loaded ${allExercises.length} exercises`);
        groupExercisesByTopic();
        displayTopics();
    } catch (error) {
        console.error(' Error loading exercises:', error);
        document.getElementById('topicsContainer').innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-danger">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Không thể tải bài tập: ${error.message}
                </div>
            </div>
        `;
    }
}
function groupExercisesByTopic() {
    const topicsMap = {};
    allExercises.forEach(exercise => {
        const topicName = exercise.TopicName;
        const topicId = exercise.ID_CD;
        if (!topicsMap[topicId]) {
            topicsMap[topicId] = {
                ID_CD: topicId,
                Name_CD: topicName,
                Description_CD: `Bài tập trắc nghiệm về ${topicName}`,
                ExerciseCount: 0,
                Level: exercise.Level
            };
        }
        topicsMap[topicId].ExerciseCount++;
    });
    allTopics = Object.values(topicsMap);
    console.log(` Found ${allTopics.length} topics:`, allTopics);
}
function displayTopics() {
    const container = document.getElementById('topicsContainer');
    if (allTopics.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    Chưa có chủ đề bài tập nào.
                </div>
            </div>
        `;
        return;
    }
    container.innerHTML = allTopics.map(topic => `
        <div class="col-md-6 col-lg-4">
            <div class="card h-100 border-0 exercise-card shadow-sm" onclick="startTopicExercise(${topic.ID_CD})">
                <div class="card-body p-4">
                    <div class="d-flex align-items-center mb-3">
                        <div class="topic-icon-wrapper me-3">
                            <i class="fas fa-clipboard-question text-primary fs-2"></i>
                        </div>
                        <h3 class="card-title h4 fw-bold mb-0">${topic.Name_CD}</h3>
                    </div>
                    <p class="card-text text-muted mb-4">${topic.Description_CD}</p>
                    <div class="d-flex justify-content-between align-items-center mt-auto">
                        <span class="badge bg-light text-dark">
                            <i class="fas fa-question-circle me-1"></i> ${topic.ExerciseCount} câu hỏi
                        </span>
                        <span class="badge bg-primary">
                            ${topic.Level}
                        </span>
                    </div>
                    <button class="btn btn-outline-primary w-100 mt-3">
                        <i class="fas fa-play me-2"></i> Bắt đầu làm bài
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}
function startTopicExercise(topicId) {
    console.log(` Starting exercise for topic ${topicId}`);
    const topicExercises = allExercises.filter(ex => ex.ID_CD === topicId);
    if (topicExercises.length === 0) {
        showToast('Chủ đề này chưa có câu hỏi!', 'warning');
        return;
    }
    console.log(` Found ${topicExercises.length} exercises, redirecting to topic page...`);
    window.location.href = `topic.html?id=${topicId}`;
}
function showLoading(container) {
    container.innerHTML = `
        <div class="col-12 text-center py-5">
            <div class="spinner-border text-primary mb-3" role="status">
                <span class="visually-hidden">Đang tải...</span>
            </div>
            <p class="text-muted">Đang tải bài tập...</p>
        </div>
    `;
}

