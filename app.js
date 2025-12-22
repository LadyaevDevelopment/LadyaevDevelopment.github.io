class MemorizerApp {
    constructor() {
        this.terms = [];
        this.currentTerm = null;
        this.isRandomMode = false;
        this.stopWords = new Set([
            'и', 'в', 'на', 'с', 'по', 'для', 'к', 'из', 'у', 'о', 'за', 'над', 'под',
            'при', 'через', 'между', 'перед', 'а', 'но', 'или', 'да', 'же', 'ли',
            'бы', 'не', 'ни', 'то', 'так', 'как', 'что', 'чтобы', 'если', 'когда'
        ]);

        this.elements = {
            termListScreen: document.getElementById('termListScreen'),
            learningScreen: document.getElementById('learningScreen'),
            termList: document.getElementById('termList'),
            addTermBtn: document.getElementById('addTermBtn'),
            randomModeBtn: document.getElementById('randomModeBtn'),
            backBtn: document.getElementById('backBtn'),
            currentTermTitle: document.getElementById('currentTermTitle'),
            termDisplay: document.getElementById('termDisplay'),
            questionDisplay: document.getElementById('questionDisplay'),
            answerInput: document.getElementById('answerInput'),
            checkBtn: document.getElementById('checkBtn'),
            skipBtn: document.getElementById('skipBtn'),
            nextBtn: document.getElementById('nextBtn'),
            feedback: document.getElementById('feedback'),
            addTermModal: document.getElementById('addTermModal'),
            closeModalBtn: document.getElementById('closeModalBtn'),
            cancelBtn: document.getElementById('cancelBtn'),
            saveTermBtn: document.getElementById('saveTermBtn'),
            newTermName: document.getElementById('newTermName'),
            newTermDefinition: document.getElementById('newTermDefinition')
        };

        this.init();
    }

    async init() {
        await this.loadTerms();
        this.renderTermList();
        this.attachEventListeners();
    }

    cleanText(text) {
        return text
            .replace(/[\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]/g, ' ')
            .replace(/[\u2013\u2014]/g, '-')
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/[\u201C\u201D]/g, '"')
            .replace(/[\u2026]/g, '...')
            .replace(/\s+/g, ' ')
            .trim();
    }

    async loadTerms() {
        try {
            const response = await fetch('terms.json');
            let terms = await response.json();
            terms = terms.map(term => ({
                ...term,
                term: this.cleanText(term.term),
                definition: this.cleanText(term.definition)
            }));

            const savedTerms = localStorage.getItem('customTerms');
            if (savedTerms) {
                let customTerms = JSON.parse(savedTerms);
                customTerms = customTerms.map(term => ({
                    ...term,
                    term: this.cleanText(term.term),
                    definition: this.cleanText(term.definition)
                }));
                this.terms = [...terms, ...customTerms];
            } else {
                this.terms = terms;
            }
        } catch (error) {
            console.error('Ошибка загрузки терминов:', error);
            this.terms = [];

            const savedTerms = localStorage.getItem('customTerms');
            if (savedTerms) {
                let customTerms = JSON.parse(savedTerms);
                customTerms = customTerms.map(term => ({
                    ...term,
                    term: this.cleanText(term.term),
                    definition: this.cleanText(term.definition)
                }));
                this.terms = customTerms;
            }
        }
    }

    renderTermList() {
        this.elements.termList.innerHTML = '';

        if (this.terms.length === 0) {
            this.elements.termList.innerHTML = '<p style="text-align: center; color: #666; margin-top: 20px;">Нет доступных терминов. Добавьте новый термин.</p>';
            return;
        }

        this.terms.forEach(term => {
            const termItem = document.createElement('div');
            termItem.className = 'term-item';
            termItem.innerHTML = `
                <h3>${term.term}</h3>
                <p>${term.definition}</p>
            `;
            termItem.addEventListener('click', () => this.startLearning(term));
            this.elements.termList.appendChild(termItem);
        });
    }

    attachEventListeners() {
        this.elements.addTermBtn.addEventListener('click', () => this.openAddTermModal());
        this.elements.randomModeBtn.addEventListener('click', () => this.startRandomMode());
        this.elements.backBtn.addEventListener('click', () => this.goBack());
        this.elements.checkBtn.addEventListener('click', () => this.checkAnswer());
        this.elements.skipBtn.addEventListener('click', () => this.skipIteration());
        this.elements.nextBtn.addEventListener('click', () => this.nextIteration());
        this.elements.closeModalBtn.addEventListener('click', () => this.closeAddTermModal());
        this.elements.cancelBtn.addEventListener('click', () => this.closeAddTermModal());
        this.elements.saveTermBtn.addEventListener('click', () => this.saveTerm());

        this.elements.answerInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.checkAnswer();
            }
        });
    }

    startLearning(term) {
        this.currentTerm = term;
        this.isRandomMode = false;
        this.showLearningScreen();
        this.showInitialTerm();
    }

    startRandomMode() {
        if (this.terms.length === 0) {
            alert('Нет доступных терминов для изучения.');
            return;
        }

        this.isRandomMode = true;
        this.showLearningScreen();
        this.nextRandomIteration();
    }

    showLearningScreen() {
        this.elements.termListScreen.classList.remove('active');
        this.elements.learningScreen.classList.add('active');
    }

    goBack() {
        this.elements.learningScreen.classList.remove('active');
        this.elements.termListScreen.classList.add('active');
        this.currentTerm = null;
        this.isRandomMode = false;
    }

    showInitialTerm() {
        this.elements.currentTermTitle.textContent = this.currentTerm.term;

        const termNameDiv = this.elements.termDisplay.querySelector('.term-name');
        const definitionDiv = this.elements.termDisplay.querySelector('.definition');

        termNameDiv.textContent = this.currentTerm.term;
        definitionDiv.textContent = this.currentTerm.definition;

        this.elements.termDisplay.classList.remove('hidden');
        this.elements.questionDisplay.classList.add('hidden');
        this.elements.nextBtn.classList.remove('hidden');
        this.elements.feedback.classList.remove('show');
    }

    nextIteration() {
        if (this.isRandomMode) {
            this.nextRandomIteration();
        } else {
            this.showQuestion();
        }
    }

    nextRandomIteration() {
        if (this.terms.length === 0) return;

        this.currentTerm = this.terms[Math.floor(Math.random() * this.terms.length)];
        this.elements.currentTermTitle.textContent = `RANDOM: ${this.currentTerm.term}`;

        this.showQuestion();
    }

    showQuestion() {
        const words = this.tokenizeDefinition(this.currentTerm.definition);
        const meaningfulWords = words.filter(word => this.isMeaningfulWord(word));

        if (meaningfulWords.length === 0) {
            alert('В определении нет подходящих слов для пропуска.');
            this.goBack();
            return;
        }

        const randomWord = meaningfulWords[Math.floor(Math.random() * meaningfulWords.length)];
        this.currentMissingWord = randomWord;

        const questionText = this.createQuestionText(this.currentTerm.definition, randomWord);

        this.elements.termDisplay.classList.add('hidden');
        this.elements.questionDisplay.classList.remove('hidden');

        const questionTermNameElement = this.elements.questionDisplay.querySelector('.question-term-name');
        questionTermNameElement.textContent = this.currentTerm.term;

        const questionTextElement = this.elements.questionDisplay.querySelector('.question-text');
        questionTextElement.innerHTML = questionText;

        this.elements.answerInput.value = '';
        this.elements.answerInput.disabled = false;
        this.elements.checkBtn.classList.remove('hidden');
        this.elements.skipBtn.classList.remove('hidden');
        this.elements.nextBtn.classList.add('hidden');
        this.elements.feedback.classList.remove('show');

        setTimeout(() => this.elements.answerInput.focus(), 100);
    }

    tokenizeDefinition(definition) {
        return definition.match(/[а-яёА-ЯЁa-zA-Z]+/g) || [];
    }

    isMeaningfulWord(word) {
        return word.length > 2 && !this.stopWords.has(word.toLowerCase());
    }

    createQuestionText(definition, missingWord) {
        const regex = new RegExp(`(^|[^а-яёА-ЯЁa-zA-Z])(${this.escapeRegex(missingWord)})([^а-яёА-ЯЁa-zA-Z]|$)`, 'i');
        return definition.replace(regex, '$1<span class="blank">__________</span>$3');
    }

    escapeRegex(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    checkAnswer() {
        const userAnswer = this.elements.answerInput.value.trim();

        if (!userAnswer) {
            this.showFeedback('Пожалуйста, введите ответ.', 'error');
            return;
        }

        const isCorrect = userAnswer.toLowerCase() === this.currentMissingWord.toLowerCase();

        if (isCorrect) {
            this.showFeedback('Правильно!', 'success');
            this.elements.answerInput.disabled = true;
            this.elements.checkBtn.classList.add('hidden');
            this.elements.skipBtn.classList.add('hidden');
            this.elements.nextBtn.classList.remove('hidden');
        } else {
            this.showFeedback(`Неправильно. Правильный ответ: <strong>${this.currentMissingWord}</strong>`, 'error');
        }
    }

    skipIteration() {
        this.nextIteration();
    }

    showFeedback(message, type) {
        this.elements.feedback.innerHTML = message;
        this.elements.feedback.className = `feedback show ${type}`;
    }

    openAddTermModal() {
        this.elements.addTermModal.classList.add('active');
        this.elements.newTermName.value = '';
        this.elements.newTermDefinition.value = '';
        setTimeout(() => this.elements.newTermName.focus(), 100);
    }

    closeAddTermModal() {
        this.elements.addTermModal.classList.remove('active');
    }

    saveTerm() {
        const term = this.cleanText(this.elements.newTermName.value);
        const definition = this.cleanText(this.elements.newTermDefinition.value);

        if (!term || !definition) {
            alert('Пожалуйста, заполните все поля.');
            return;
        }

        const newTerm = {
            id: Date.now(),
            term: term,
            definition: definition
        };

        this.terms.push(newTerm);

        let customTerms = [];
        const savedTerms = localStorage.getItem('customTerms');
        if (savedTerms) {
            customTerms = JSON.parse(savedTerms);
        }
        customTerms.push(newTerm);
        localStorage.setItem('customTerms', JSON.stringify(customTerms));

        this.renderTermList();
        this.closeAddTermModal();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new MemorizerApp();
});
