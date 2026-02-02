class SmartTranslate {
    constructor(options = {}) {
        this.options = {
            enableOnAllPages: true,
            maxTextLength: 500,
            autoDetectLanguage: true,
            preferredTargetLang: 'vi',
            enableSpeech: true,
            enableCache: true,
            ...options
        };
        this.tooltip = null;
        this.isTooltipVisible = false;
        this.currentSelection = '';
        this.translationCache = new Map();
        this.isTranslating = false;
        this.init();
    }
    init() {
        this.createTooltip();
        this.bindEvents();
        this.loadCache();
        console.log(' Smart Translate initialized');
    }
    createTooltip() {
        this.tooltip = document.createElement('div');
        this.tooltip.className = 'hover-translate-tooltip';
        this.tooltip.style.display = 'none';
        const content = document.createElement('div');
        content.className = 'tooltip-content';
        const word = document.createElement('div');
        word.className = 'tooltip-word';
        const translation = document.createElement('div');
        translation.className = 'tooltip-translation';
        const actions = document.createElement('div');
        actions.className = 'tooltip-actions';
        const speakBtn = document.createElement('button');
        speakBtn.className = 'tooltip-speak-btn';
        speakBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
        speakBtn.title = 'Phát âm';
        const closeBtn = document.createElement('button');
        closeBtn.className = 'tooltip-close-btn';
        closeBtn.innerHTML = '<i class="fas fa-times"></i>';
        closeBtn.title = 'Đóng';
        actions.appendChild(speakBtn);
        actions.appendChild(closeBtn);
        content.appendChild(word);
        content.appendChild(translation);
        content.appendChild(actions);
        this.tooltip.appendChild(content);
        document.body.appendChild(this.tooltip);
        this.tooltipWord = word;
        this.tooltipTranslation = translation;
        this.speakBtn = speakBtn;
        this.closeBtn = closeBtn;
    }
    bindEvents() {
        document.addEventListener('mouseup', (e) => {
            setTimeout(() => this.handleTextSelection(e), 10);
        });
        document.addEventListener('mousedown', (e) => {
            if (this.isTooltipVisible && !this.tooltip.contains(e.target)) {
                this.hideTooltip();
            }
        });
        this.speakBtn.addEventListener('click', () => {
            this.speakText(this.currentSelection);
        });
        this.closeBtn.addEventListener('click', () => {
            this.hideTooltip();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isTooltipVisible) {
                this.hideTooltip();
            }
        });
        window.addEventListener('resize', () => {
            if (this.isTooltipVisible) {
                this.hideTooltip();
            }
        });
    }
    handleTextSelection(e) {
        const selection = window.getSelection();
        const selectedText = selection.toString().trim();
        if (!selectedText) {
            this.hideTooltip();
            return;
        }
        if (selectedText.length > this.options.maxTextLength) {
            console.warn('Text quá dài để dịch:', selectedText.length);
            return;
        }
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        this.currentSelection = selectedText;
        this.showTooltip(rect, selectedText);
    }
    showTooltip(rect, text) {
        this.tooltipWord.textContent = text.length > 50 ? text.substring(0, 50) + '...' : text;
        this.tooltipTranslation.innerHTML = '<div class="loading-spinner"></div><span class="loading-text">Đang dịch...</span>';
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
        const viewportWidth = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
        const viewportHeight = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);
        this.tooltip.style.width = text.length > 30 ? '320px' : '280px';
        let topPosition = rect.bottom + scrollTop + 10;
        if (topPosition + 150 > scrollTop + viewportHeight) {
            topPosition = rect.top + scrollTop - 160;
        }
        let leftPosition = rect.left + scrollLeft + (rect.width / 2) - (parseInt(this.tooltip.style.width) / 2);
        if (leftPosition < 10) leftPosition = 10;
        if (leftPosition + parseInt(this.tooltip.style.width) > viewportWidth - 10) {
            leftPosition = viewportWidth - parseInt(this.tooltip.style.width) - 10;
        }
        this.tooltip.style.top = `${topPosition}px`;
        this.tooltip.style.left = `${leftPosition}px`;
        this.tooltip.style.display = 'block';
        this.isTooltipVisible = true;
        this.translateText(text);
    }
    hideTooltip() {
        this.tooltip.style.display = 'none';
        this.isTooltipVisible = false;
        this.currentSelection = '';
    }
    async translateText(text) {
        if (this.isTranslating) return;
        this.isTranslating = true;
        try {
            const cacheKey = text.toLowerCase().trim();
            if (this.translationCache.has(cacheKey)) {
                this.tooltipTranslation.textContent = this.translationCache.get(cacheKey);
                return;
            }
            let translation = await this.tryTranslationMethods(text);
            if (!translation) {
                translation = this.getFallbackTranslation(text);
            }
            if (this.options.enableCache) {
                this.translationCache.set(cacheKey, translation);
                this.saveCache();
            }
            this.tooltipTranslation.textContent = translation;
        } catch (error) {
            console.error('Translation error:', error);
            this.tooltipTranslation.textContent = 'Không thể dịch văn bản này';
        } finally {
            this.isTranslating = false;
        }
    }
    async tryTranslationMethods(text) {
        const isSingleWord = !text.includes(' ') && text.length > 1;
        if (isSingleWord) {
            const methods = [
                () => this.translateWithDictionaryAPI(text),
                () => this.translateWithMyMemory(text),
                () => this.translateWithLibreTranslate(text),
                () => this.translateWithGoogleTranslate(text)
            ];
            for (const method of methods) {
                try {
                    const result = await method();
                    if (result && result.trim()) {
                        return result;
                    }
                } catch (error) {
                    console.log('Translation method failed:', error.message);
                    continue;
                }
            }
        } else {
            const methods = [
                () => this.translateWithMyMemory(text),
                () => this.translateWithLibreTranslate(text),
                () => this.translateWithGoogleTranslate(text)
            ];
            for (const method of methods) {
                try {
                    const result = await method();
                    if (result && result.trim()) {
                        return result;
                    }
                } catch (error) {
                    console.log('Translation method failed:', error.message);
                    continue;
                }
            }
        }
        return null;
    }
    async translateWithDictionaryAPI(text) {
        const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(text.toLowerCase())}`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Dictionary API failed');
        }
        const data = await response.json();
        if (data && data.length > 0) {
            const entry = data[0];
            let result = [];
            if (entry.phonetic) {
                result.push(`🔊 ${entry.phonetic}`);
            }
            if (entry.meanings && entry.meanings.length > 0) {
                entry.meanings.slice(0, 2).forEach((meaning, idx) => {
                    const partOfSpeech = meaning.partOfSpeech;
                    const definitions = meaning.definitions.slice(0, 2);
                    definitions.forEach((def, defIdx) => {
                        if (idx === 0 && defIdx === 0) {
                            result.push(`\n📖 (${partOfSpeech}) ${def.definition}`);
                        } else {
                            result.push(`• ${def.definition}`);
                        }
                        if (def.example && defIdx === 0) {
                            result.push(`💡 "${def.example}"`);
                        }
                    });
                });
            }
            this.currentWordAudio = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=en&client=tw-ob`;
            return result.join('\n');
        }
        throw new Error('No dictionary entry found');
    }
    async translateWithMyMemory(text) {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|vi`;
        const response = await fetch(url);
        const data = await response.json();
        if (data?.responseData?.translatedText) {
            return data.responseData.translatedText;
        }
        throw new Error('MyMemory API failed');
    }
    async translateWithLibreTranslate(text) {
        const url = 'https://libretranslate.de/translate';
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                q: text,
                source: 'en',
                target: 'vi',
                format: 'text'
            })
        });
        const data = await response.json();
        if (data?.translatedText) {
            return data.translatedText;
        }
        throw new Error('LibreTranslate API failed');
    }
    async translateWithGoogleTranslate(text) {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(text)}`;
        const response = await fetch(url);
        const data = await response.json();
        if (data?.[0]?.[0]?.[0]) {
            let result = '';
            data[0].forEach(item => {
                if (item[0]) result += item[0];
            });
            return result;
        }
        throw new Error('Google Translate API failed');
    }
    getFallbackTranslation(text) {
        const commonTranslations = {
            'hello': 'xin chào', 'world': 'thế giới', 'computer': 'máy tính',
            'language': 'ngôn ngữ', 'english': 'tiếng Anh', 'vietnamese': 'tiếng Việt',
            'learn': 'học', 'study': 'nghiên cứu', 'student': 'học sinh',
            'teacher': 'giáo viên', 'school': 'trường học', 'book': 'sách',
            'vocabulary': 'từ vựng', 'grammar': 'ngữ pháp', 'lesson': 'bài học',
            'exercise': 'bài tập', 'test': 'kiểm tra', 'practice': 'thực hành',
            'question': 'câu hỏi', 'answer': 'câu trả lời', 'correct': 'đúng',
            'wrong': 'sai', 'good': 'tốt', 'bad': 'xấu', 'nice': 'đẹp',
            'beautiful': 'xinh đẹp', 'smart': 'thông minh', 'easy': 'dễ',
            'difficult': 'khó', 'hard': 'cứng/khó', 'soft': 'mềm',
            'big': 'to', 'small': 'nhỏ', 'long': 'dài', 'short': 'ngắn',
            'tall': 'cao', 'low': 'thấp', 'fast': 'nhanh', 'slow': 'chậm',
            'new': 'mới', 'old': 'cũ', 'young': 'trẻ', 'modern': 'hiện đại',
            'traditional': 'truyền thống', 'popular': 'phổ biến',
            'time': 'thời gian', 'today': 'hôm nay', 'tomorrow': 'ngày mai',
            'yesterday': 'hôm qua', 'morning': 'buổi sáng', 'afternoon': 'buổi chiều',
            'evening': 'buổi tối', 'night': 'đêm', 'day': 'ngày', 'week': 'tuần',
            'month': 'tháng', 'year': 'năm', 'hour': 'giờ', 'minute': 'phút',
            'second': 'giây', 'clock': 'đồng hồ', 'watch': 'đồng hồ đeo tay',
            'color': 'màu sắc', 'red': 'đỏ', 'blue': 'xanh dương', 'green': 'xanh lá',
            'yellow': 'vàng', 'orange': 'cam', 'purple': 'tím', 'pink': 'hồng',
            'black': 'đen', 'white': 'trắng', 'brown': 'nâu', 'gray': 'xám',
            'number': 'số', 'one': 'một', 'two': 'hai', 'three': 'ba',
            'four': 'bốn', 'five': 'năm', 'six': 'sáu', 'seven': 'bảy',
            'eight': 'tám', 'nine': 'chín', 'ten': 'mười', 'first': 'thứ nhất',
            'second': 'thứ hai', 'third': 'thứ ba', 'last': 'cuối cùng'
        };
        const lowerText = text.toLowerCase().trim();
        if (commonTranslations[lowerText]) {
            return commonTranslations[lowerText];
        }
        if (text.includes(' ')) {
            const words = text.toLowerCase().split(/\s+/);
            let translatedParts = [];
            let hasTranslation = false;
            words.forEach(word => {
                const cleanWord = word.replace(/[.,!?;:'"()[\]{}]/g, '');
                if (commonTranslations[cleanWord]) {
                    translatedParts.push(commonTranslations[cleanWord]);
                    hasTranslation = true;
                } else {
                    translatedParts.push(word);
                }
            });
            if (hasTranslation) {
                return translatedParts.join(' ');
            }
        }
        if (text.length < 5) {
            return `"${text}" (chưa có trong từ điển)`;
        } else {
            return 'Không thể dịch văn bản này. Vui lòng kiểm tra kết nối mạng.';
        }
    }
    speakText(text) {
        if (!this.options.enableSpeech) {
            console.warn('Text-to-speech disabled');
            return;
        }
        const audioUrl = this.currentWordAudio || `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=en&client=tw-ob`;
        const audio = new Audio(audioUrl);
        audio.play().catch(error => {
            console.error('Audio playback failed:', error);
            this.speakWithBrowserTTS(text);
        });
    }
    speakWithBrowserTTS(text) {
        if (!('speechSynthesis' in window)) {
            console.warn('Text-to-speech not supported');
            return;
        }
        speechSynthesis.cancel();
        if (text.length > 200) {
            const sentences = text.match(/[^\.!\?]+[\.!\?]+/g) || [text];
            let index = 0;
            const speakNext = () => {
                if (index < sentences.length) {
                    const utterance = new SpeechSynthesisUtterance(sentences[index].trim());
                    utterance.lang = 'en-US';
                    utterance.rate = 0.9;
                    utterance.pitch = 1;
                    utterance.volume = 1;
                    utterance.onend = () => {
                        index++;
                        speakNext();
                    };
                    speechSynthesis.speak(utterance);
                }
            };
            speakNext();
        } else {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            utterance.rate = 0.9;
            utterance.pitch = 1;
            utterance.volume = 1;
            speechSynthesis.speak(utterance);
        }
    }
    loadCache() {
        if (!this.options.enableCache) return;
        try {
            const cached = localStorage.getItem('smartTranslateCache');
            if (cached) {
                const data = JSON.parse(cached);
                this.translationCache = new Map(data);
                console.log(`Loaded ${this.translationCache.size} cached translations`);
            }
        } catch (error) {
            console.error('Failed to load translation cache:', error);
        }
    }
    saveCache() {
        if (!this.options.enableCache) return;
        try {
            const data = Array.from(this.translationCache.entries());
            localStorage.setItem('smartTranslateCache', JSON.stringify(data));
        } catch (error) {
            console.error('Failed to save translation cache:', error);
        }
    }
    clearCache() {
        this.translationCache.clear();
        localStorage.removeItem('smartTranslateCache');
        console.log('Translation cache cleared');
    }
}
document.addEventListener('DOMContentLoaded', () => {
    console.log(' Initializing Smart Translate globally...');
    window.smartTranslate = new SmartTranslate({
        enableOnAllPages: true,
        maxTextLength: 500,
        enableSpeech: true,
        enableCache: true
    });
    console.log(' Smart Translate enabled globally for all pages');
    setTimeout(() => {
        showGlobalNotification();
    }, 1000);
});
function showGlobalNotification() {
    if (sessionStorage.getItem('smartTranslateNotified')) return;
    const notification = document.createElement('div');
    notification.className = 'smart-translate-notification';
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-language text-primary me-2"></i>
            <span>Bôi đen văn bản để dịch nhanh</span>
            <button class="btn-close ms-auto" onclick="this.parentElement.parentElement.remove()"></button>
        </div>
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
    sessionStorage.setItem('smartTranslateNotified', 'true');
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SmartTranslate;
}

