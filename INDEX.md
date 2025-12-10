# Propositional Calculus Prover - PWA

## 🚀 Быстрый старт

### 1. Запустите сервер

**Windows:**
```bash
start-server.bat
```

**Linux/Mac:**
```bash
chmod +x start-server.sh
./start-server.sh
```

**Python (все платформы):**
```bash
python -m http.server 8000
```

### 2. Откройте браузер

```
http://localhost:8000
```

### 3. Попробуйте примеры

Нажмите на любую формулу из раздела "Примеры формул" или введите свою формулу.

---

## 📚 Документация

| Файл | Описание |
|------|----------|
| [README.md](README.md) | Общее описание проекта |
| [QUICKSTART.md](QUICKSTART.md) | Быстрый старт и инструкции |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Архитектура приложения |
| [EXAMPLES.md](EXAMPLES.md) | Примеры формул и использования |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Сводка проекта |

---

## 📁 Структура проекта

```
PWA/
├── 📄 index.html              # Главная страница
├── 📄 manifest.json           # PWA манифест
├── 📄 sw.js                   # Service Worker
├── 🎨 favicon.svg             # Иконка
│
├── 📁 css/
│   └── styles.css             # Стили
│
├── 📁 js/
│   ├── app.js                 # Главная логика
│   ├── boolean-expression.js  # Классы выражений
│   ├── parser.js              # Парсер формул
│   ├── resolution-prover.js   # Метод резолюций
│   └── van-hao-prover.js      # Метод Ван Хао
│
├── 📁 icons/                  # PWA иконки
│   └── README.md
│
├── 📄 generate-icons.html     # Генератор иконок
├── 🔧 start-server.bat        # Запуск (Windows)
├── 🔧 start-server.sh         # Запуск (Unix)
│
└── 📚 docs/
    ├── README.md
    ├── QUICKSTART.md
    ├── ARCHITECTURE.md
    ├── EXAMPLES.md
    └── PROJECT_SUMMARY.md
```

---

## ✨ Возможности

- ✅ Доказательство булевых выражений методом резолюций
- ✅ Доказательство булевых выражений методом Ван Хао
- ✅ PWA - работает офлайн
- ✅ Адаптивный дизайн
- ✅ Установка как нативное приложение

---

## 📝 Синтаксис формул

| Операция | Синтаксис | Пример |
|----------|-----------|--------|
| Импликация | `->` или `=>` | `A -> B` |
| Конъюнкция | `and`, `&`, `^`, `,` | `A and B` |
| Дизъюнкция | `or`, `\|`, `v`, `;` | `A or B` |
| Отрицание | `not(...)` или `!` | `not(A)` |

---

## 🎯 Примеры формул

```
A -> (B -> A)
(A -> B) -> ((B -> C) -> (A -> C))
A or not(A)
not(A and not(A))
(A and B) -> A
```

---

## 🛠️ Технологии

- Vanilla JavaScript (ES6+)
- CSS3
- Service Worker API
- PWA

---

## 📱 Браузеры

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Edge 80+
- ✅ Safari 13+
- ✅ Opera 67+

---

## 🎓 Использование

1. Введите булево выражение
2. Выберите метод доказательства
3. Изучите пошаговое решение

---

## 📄 Лицензия

Образовательный проект

---

**Начните с [QUICKSTART.md](QUICKSTART.md) для детальных инструкций!**
