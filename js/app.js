/**
 * Главный файл приложения
 */

// Регистрация Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('ServiceWorker зарегистрирован:', registration.scope);
      })
      .catch(error => {
        console.log('Ошибка регистрации ServiceWorker:', error);
      });
  });
}

// Обработка установки PWA
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;

  const installPrompt = document.getElementById('install-prompt');
  const installBtn = document.getElementById('install-btn');

  if (installPrompt && installBtn) {
    installPrompt.style.display = 'block';

    installBtn.addEventListener('click', () => {
      installPrompt.style.display = 'none';
      deferredPrompt.prompt();

      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('Пользователь принял установку PWA');
        } else {
          console.log('Пользователь отклонил установку PWA');
        }
        deferredPrompt = null;
      });
    });
  }
});

// Основная логика приложения
document.addEventListener('DOMContentLoaded', () => {
  const formulaInput = document.getElementById('formula-input');
  const proveResolutionBtn = document.getElementById('prove-resolution');
  const proveVanHaoBtn = document.getElementById('prove-vanhao');
  const clearBtn = document.getElementById('clear-btn');
  const showRulesBtn = document.getElementById('show-rules-btn');
  const outputBox = document.getElementById('output');
  const exampleButtons = document.querySelectorAll('.example-btn');
  const operatorButtons = document.querySelectorAll('.operator-btn');

  // Обработчики виртуальной клавиатуры
  operatorButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-value');
      const cursorPos = formulaInput.selectionStart;
      const currentValue = formulaInput.value;

      if (value === 'backspace') {
        // Удаление символа перед курсором
        if (cursorPos > 0) {
          formulaInput.value = currentValue.substring(0, cursorPos - 1) + currentValue.substring(cursorPos);
          formulaInput.setSelectionRange(cursorPos - 1, cursorPos - 1);
        }
      } else {
        // Вставка операторов в позицию курсора
        const newValue = currentValue.substring(0, cursorPos) + value + currentValue.substring(cursorPos);
        formulaInput.value = newValue;

        // Установка курсора после вставленного текста
        const newCursorPos = cursorPos + value.length;
        formulaInput.setSelectionRange(newCursorPos, newCursorPos);
      }

      formulaInput.focus();
    });
  });

  // Обработчики примеров
  exampleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const formula = btn.getAttribute('data-formula');
      formulaInput.value = formula;
      formulaInput.focus();
    });
  });

  // Обработчик показа правил Ван Хао
  showRulesBtn.addEventListener('click', () => {
    displayVanHaoRules();
  });

  // Обработчик очистки
  clearBtn.addEventListener('click', () => {
    formulaInput.value = '';
    outputBox.innerHTML = '<p class="placeholder">Результаты доказательства появятся здесь...</p>';
    outputBox.classList.remove('has-content');
    formulaInput.focus();
  });

  // Обработчик доказательства методом резолюций
  proveResolutionBtn.addEventListener('click', () => {
    const formulaText = formulaInput.value.trim();
    if (!formulaText) {
      alert('Пожалуйста, введите булево выражение');
      return;
    }

    try {
      const parser = new Parser();
      const formula = parser.parse(formulaText);

      const prover = new ResolutionProver();
      const { result, output } = prover.prove(formula);

      displayOutput(output);
    } catch (error) {
      displayError(error.message);
    }
  });

  // Обработчик доказательства методом Ван Хао
  proveVanHaoBtn.addEventListener('click', () => {
    const formulaText = formulaInput.value.trim();
    if (!formulaText) {
      alert('Пожалуйста, введите булево выражение');
      return;
    }

    try {
      const parser = new Parser();
      const formula = parser.parse(formulaText);

      const prover = new VanHaoProver();
      const { result, output } = prover.prove(formula);

      displayOutput(output);
    } catch (error) {
      displayError(error.message);
    }
  });

  // Обработчик Enter в поле ввода
  formulaInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      proveResolutionBtn.click();
    }
  });

  /**
   * Отображает вывод доказательства
   */
  function displayOutput(output) {
    outputBox.innerHTML = '';
    outputBox.classList.add('has-content');

    output.forEach(({ message, cssClass }) => {
      const div = document.createElement('div');

      if (cssClass) {
        div.className = cssClass;
      }

      // Обработка специальных символов и форматирование
      const formattedMessage = formatMessage(message);
      div.innerHTML = formattedMessage;

      outputBox.appendChild(div);
    });

    // Прокрутка к результату
    outputBox.scrollTop = outputBox.scrollHeight;
  }

  /**
   * Форматирует сообщение для отображения
   */
  function formatMessage(message) {
    // Экранирование HTML
    const escapeHtml = (text) => {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    };

    let formatted = escapeHtml(message);

    // Подсветка ключевых слов
    formatted = formatted.replace(/Шаг \d+:/g, '<strong>$&</strong>');
    formatted = formatted.replace(/Итерация \d+:/g, '<strong>$&</strong>');
    formatted = formatted.replace(/\[Ветка [^\]]+\]/g, '<strong>$&</strong>');

    // Подсветка символов
    formatted = formatted.replace(/✓/g, '<span class="proof-success">✓</span>');
    formatted = formatted.replace(/✗/g, '<span class="proof-error">✗</span>');
    formatted = formatted.replace(/⚡/g, '<span class="proof-success">⚡</span>');
    formatted = formatted.replace(/💡/g, '<span class="proof-info">💡</span>');
    formatted = formatted.replace(/🔹/g, '<span class="proof-info">🔹</span>');

    return formatted;
  }

  /**
   * Отображает ошибку
   */
  function displayError(errorMessage) {
    outputBox.innerHTML = '';
    outputBox.classList.add('has-content');

    const errorDiv = document.createElement('div');
    errorDiv.className = 'result failure';
    errorDiv.innerHTML = `
      <strong>Ошибка парсинга:</strong><br>
      ${escapeHtml(errorMessage)}
    `;

    outputBox.appendChild(errorDiv);
  }

  /**
   * Экранирует HTML
   */
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Отображает правила метода Ван Хао
   */
  function displayVanHaoRules() {
    outputBox.innerHTML = '';
    outputBox.classList.add('has-content');

    const rulesOutput = [
      { message: '=== Правила метода Ван Хао ===', cssClass: 'proof-title' },
      { message: '', cssClass: '' },
      { message: 'Аксиома:', cssClass: 'proof-section' },
      { message: '  Γ, A ⊢ A, Δ', cssClass: 'proof-step axiom' },
      { message: '  (если одна и та же формула слева и справа, секвенция верна)', cssClass: 'proof-info' },
      { message: '', cssClass: '' },
      { message: 'Конъюнкция (∧):', cssClass: 'proof-section' },
      { message: '  ∧ слева:  Γ, A ∧ B ⊢ Δ  =>  Γ, A, B ⊢ Δ', cssClass: 'proof-step' },
      { message: '  ∧ справа: Γ ⊢ A ∧ B, Δ  =>  (Γ ⊢ A, Δ) и (Γ ⊢ B, Δ)', cssClass: 'proof-step' },
      { message: '', cssClass: '' },
      { message: 'Дизъюнкция (∨):', cssClass: 'proof-section' },
      { message: '  ∨ слева:  Γ, A ∨ B ⊢ Δ  =>  (Γ, A ⊢ Δ) и (Γ, B ⊢ Δ)', cssClass: 'proof-step' },
      { message: '  ∨ справа: Γ ⊢ A ∨ B, Δ  =>  Γ ⊢ A, B, Δ', cssClass: 'proof-step' },
      { message: '', cssClass: '' },
      { message: 'Импликация (→):', cssClass: 'proof-section' },
      { message: '  → слева:  Γ, A → B ⊢ Δ  =>  (Γ ⊢ A, Δ) и (Γ, B ⊢ Δ)', cssClass: 'proof-step' },
      { message: '  → справа: Γ ⊢ A → B, Δ  =>  Γ, A ⊢ B, Δ', cssClass: 'proof-step' },
      { message: '', cssClass: '' },
      { message: 'Отрицание (¬):', cssClass: 'proof-section' },
      { message: '  ¬ слева:  Γ, ¬A ⊢ Δ  =>  Γ ⊢ A, Δ', cssClass: 'proof-step' },
      { message: '  ¬ справа: Γ ⊢ ¬A, Δ  =>  Γ, A ⊢ Δ', cssClass: 'proof-step' },
      { message: '', cssClass: '' },
      { message: 'Обозначения:', cssClass: 'proof-info' },
      { message: '  Γ, Δ - множества формул (контекст)', cssClass: 'proof-info' },
      { message: '  A, B - произвольные формулы', cssClass: 'proof-info' },
      { message: '  ⊢ - символ секвенции (означает "влечет")', cssClass: 'proof-info' }
    ];

    displayOutput(rulesOutput);
    outputBox.scrollTop = 0;
  }
});
