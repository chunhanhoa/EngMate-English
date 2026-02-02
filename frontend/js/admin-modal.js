document.addEventListener('DOMContentLoaded', () => {
    if (!isAdmin()) return;
    const vocabForm = document.getElementById('addVocabForm');
    if (vocabForm) {
        const vocabModal = document.getElementById('addVocabModal');
        vocabModal.addEventListener('show.bs.modal', loadVocabTopics);
        const wordInput = vocabForm.querySelector('input[name="word"]');
        if (wordInput) {
            wordInput.addEventListener('blur', async () => {
                const word = wordInput.value.trim();
                if (!word) return;
                const inputs = vocabForm.querySelectorAll('input, select');
                const btn = vocabForm.querySelector('button[type="submit"]');
                const originalBtnText = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Đang lấy dữ liệu...';
                btn.disabled = true;
                try {
                    const dictRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
                    const dictData = await dictRes.json();
                    if (Array.isArray(dictData) && dictData.length > 0) {
                        const entry = dictData[0];
                        if (entry.phonetic) {
                            vocabForm.querySelector('input[name="pronunciation"]').value = entry.phonetic;
                        }
                        if (entry.meanings && entry.meanings.length > 0) {
                            const firstMeaning = entry.meanings[0];
                            const typeSelect = vocabForm.querySelector('select[name="type"]');
                            if (typeSelect) {
                                typeSelect.value = firstMeaning.partOfSpeech; 
                            }
                            const defWithExample = firstMeaning.definitions.find(d => d.example);
                            if (defWithExample) {
                                vocabForm.querySelector('input[name="example"]').value = defWithExample.example;
                                vocabForm.querySelector('input[name="example_meaning"]').value = await translateText(defWithExample.example);
                            }
                        }
                    }
                    const meaning = await translateText(word);
                    vocabForm.querySelector('input[name="meaning"]').value = meaning;
                    window.showToast('Đã tự động điền dữ liệu!', 'success');
                } catch (error) {
                    console.error('Auto-fill error:', error);
                } finally {
                    btn.innerHTML = originalBtnText;
                    btn.disabled = false;
                }
            });
        }
        vocabForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(vocabForm);
            const rawData = Object.fromEntries(formData.entries());
             const topicSelect = document.getElementById('vocabTopicSelect');
             const selectedOption = topicSelect.options[topicSelect.selectedIndex];
             const topicNameRaw = selectedOption ? selectedOption.text.split('(')[0].trim() : '';
            if (!rawData.topic || isNaN(parseInt(rawData.topic))) {
                window.showToast('Vui lòng chọn chủ đề hợp lệ', 'warning');
                return;
            }
            const imageInput = vocabForm.querySelector('input[name="imageFile"]');
            let imageUrl = rawData.image || ''; 
            if (imageInput && imageInput.files.length > 0) {
                const uploadFormData = new FormData();
                uploadFormData.append('avatar', imageInput.files[0]);
                try {
                    const btn = vocabForm.querySelector('button[type="submit"]');
                    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Đang upload ảnh...';
                    const uploadRes = await window.apiCall('/upload/avatar', {
                        method: 'POST',
                        body: uploadFormData,
                         headers: {} 
                    });
                    imageUrl = uploadRes.url;
                } catch (err) {
                     console.error('Upload failed:', err);
                     window.showToast('Lỗi upload ảnh: ' + err.message, 'warning');
                     return;
                }
            }
            const payload = {
                Word_TV: rawData.word,
                Meaning_TV: rawData.meaning,
                Example_TV: rawData.example || '',
                Audio_TV: rawData.pronunciation || '', 
                Image_TV: imageUrl,
                Level_TV: rawData.level, 
                ID_CD: parseInt(rawData.topic),
                ID_LT: getTypeID(rawData.type), 
                PartOfSpeech: rawData.type,
                TopicName: topicNameRaw,
                Example_Meaning: rawData.example_meaning
            };
            console.log('Sending payload:', payload);
            try {
                await window.apiCall('/vocabulary', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
                window.showToast('Thêm từ vựng thành công!', 'success');
                vocabForm.reset();
                bootstrap.Modal.getInstance(vocabModal).hide();
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            } catch (error) {
                console.error('Error adding vocabulary:', error);
                window.showToast('Lỗi thêm từ vựng: ' + error.message, 'danger');
            }
        });
    }
async function translateText(text) {
    try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|vi`;
        const res = await fetch(url);
        const data = await res.json();
        return data.responseData.translatedText;
    } catch (e) {
        return '';
    }
}
    const grammarForm = document.getElementById('addGrammarForm');
    if (grammarForm) {
        grammarForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(grammarForm);
            const rawData = Object.fromEntries(formData.entries());
            const payload = {
                Title_NP: rawData.title,
                Content_NP: rawData.content,
                Description_NP: rawData.summary || '',
                Level: rawData.level,
                TopicName: 'Grammar', 
                Examples: rawData.tags ? rawData.tags.split(',').map(tag => tag.trim()) : [] 
            };
            try {
                await window.apiCall('/grammar', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
                window.showToast('Thêm ngữ pháp thành công!', 'success');
                grammarForm.reset();
                bootstrap.Modal.getInstance(document.getElementById('addGrammarModal')).hide();
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            } catch (error) {
                console.error('Error adding grammar:', error);
                window.showToast('Lỗi thêm ngữ pháp: ' + error.message, 'danger');
            }
        });
    }
});
function getTypeID(type) {
    const map = {
        'noun': 'n',
        'verb': 'v',
        'adjective': 'adj',
        'adverb': 'adv',
        'preposition': 'prep'
    };
    return map[type] || 'other';
}
async function loadVocabTopics() {
    console.log('loadVocabTopics called');
    const select = document.getElementById('vocabTopicSelect');
    if (!select) {
        console.error('Select element #vocabTopicSelect not found!');
        return;
    }
    if (select.dataset.loaded) {
        console.log('Topics already loaded');
        return;
    }
    try {
        console.log('Fetching topics from /vocabulary/topics...');
        const topics = await window.apiCall('/vocabulary/topics');
        console.log('Topics received:', topics);
        let html = '<option value="">Chọn chủ đề...</option>';
        if (Array.isArray(topics)) {
             topics.forEach(topic => {
                html += `<option value="${topic.ID_CD}">${topic.Name_CD} (${topic.Level})</option>`;
            });
        } else {
            console.error('Topics response is not an array:', topics);
        }
        select.innerHTML = html;
        select.dataset.loaded = 'true';
    } catch (error) {
        console.error('Error loading topics:', error);
        window.showToast('Không thể tải danh sách chủ đề: ' + error.message, 'warning');
        if (select) delete select.dataset.loaded; 
    }
}

