/**
 * Парсер булевых выражений
 */
class Parser {
  constructor() {
    this.input = '';
    this.position = 0;
  }

  get currentChar() {
    return this.position < this.input.length ? this.input[this.position] : '\0';
  }

  /**
   * Парсит строку в булево выражение
   */
  parse(input) {
    this.input = this.preprocessInput(input.trim());
    this.position = 0;

    const result = this.parseImplication();

    this.skipWhitespace();
    if (this.position < this.input.length) {
      throw new Error(`Неожиданный символ на позиции ${this.position}: '${this.currentChar}'`);
    }

    return result;
  }

  /**
   * Предобработка входной строки
   */
  preprocessInput(input) {
    input = input.replace(/⊢/g, '=>');
    input = this.processImplicationOperator(input);
    input = this.processBinaryOperator(input, ';', 'or');
    input = this.processBinaryOperator(input, ',', 'and');
    input = this.processBinaryOperator(input, '|', 'or');
    input = this.processBinaryOperator(input, 'v', 'or');
    input = this.processBinaryOperator(input, '&', 'and');
    input = this.processBinaryOperator(input, '^', 'and');
    input = this.processNegationOperator(input);
    return input;
  }

  /**
   * Обрабатывает оператор импликации (=>)
   */
  processImplicationOperator(input) {
    let result = '';
    let i = 0;

    while (i < input.length) {
      if (i < input.length - 1 && input[i] === '=' && input[i + 1] === '>') {
        const leftPart = result;
        result = '';

        result += '(';
        result += leftPart.trim();
        result += ')';
        result += ' -> ';

        i += 2;

        const rightPartStart = i;
        let parenDepth = 0;
        while (i < input.length) {
          if (input[i] === '(') {
            parenDepth++;
          } else if (input[i] === ')') {
            parenDepth--;
          } else if (parenDepth === 0 && i < input.length - 1 && input[i] === '=' && input[i + 1] === '>') {
            break;
          }
          i++;
        }

        const rightPart = input.substring(rightPartStart, i);
        result += '(';
        result += rightPart.trim();
        result += ')';
      } else {
        result += input[i];
        i++;
      }
    }

    return result;
  }

  /**
   * Обрабатывает бинарные операторы
   */
  processBinaryOperator(input, operatorChar, replacement) {
    let result = '';
    let i = 0;

    while (i < input.length) {
      const c = input[i];

      if (c === '(') {
        result += '(';
        i++;

        const startPos = i;
        let parenDepth = 1;
        while (i < input.length && parenDepth > 0) {
          if (input[i] === '(') {
            parenDepth++;
          } else if (input[i] === ')') {
            parenDepth--;
          }

          if (parenDepth > 0) {
            i++;
          }
        }

        const innerContent = input.substring(startPos, i);
        const processedInner = this.processBinaryOperator(innerContent, operatorChar, replacement);
        result += processedInner;

        if (i < input.length && input[i] === ')') {
          result += ')';
          i++;
        }
      } else if (c === operatorChar) {
        const leftPart = result.trim();
        result = '';
        result += '(';
        result += leftPart;
        result += ')';
        result += ' ' + replacement + ' ';
        i++;

        let rightPart = '';
        let parenDepth = 0;

        while (i < input.length) {
          const nextChar = input[i];

          if (nextChar === '(') {
            parenDepth++;
            rightPart += nextChar;
            i++;
          } else if (nextChar === ')') {
            parenDepth--;
            rightPart += nextChar;
            i++;
          } else if (nextChar === operatorChar && parenDepth === 0) {
            break;
          } else {
            rightPart += nextChar;
            i++;
          }
        }

        result += '(';
        result += rightPart.trim();
        result += ')';
      } else {
        result += c;
        i++;
      }
    }

    return result;
  }

  /**
   * Обрабатывает оператор отрицания (!)
   */
  processNegationOperator(input) {
    let result = '';
    let i = 0;

    while (i < input.length) {
      if (input[i] === '!') {
        result += 'not(';
        i++;

        while (i < input.length && /\s/.test(input[i])) {
          i++;
        }

        if (i < input.length && input[i] === '(') {
          result += '(';
          i++;
          let parenDepth = 1;

          while (i < input.length && parenDepth > 0) {
            if (input[i] === '(') {
              parenDepth++;
            } else if (input[i] === ')') {
              parenDepth--;
            }

            result += input[i];
            i++;
          }
        } else {
          while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) {
            result += input[i];
            i++;
          }
        }

        result += ')';
      } else {
        result += input[i];
        i++;
      }
    }

    return result;
  }

  /**
   * Парсит импликацию (наивысший приоритет)
   */
  parseImplication() {
    let left = this.parseDisjunction();

    while (true) {
      this.skipWhitespace();

      if (this.match('->')) {
        this.position += 2;
        const right = this.parseDisjunction();
        left = new BinaryOperation(left, '->', right);
      } else {
        break;
      }
    }

    return left;
  }

  /**
   * Парсит дизъюнкцию
   */
  parseDisjunction() {
    let left = this.parseConjunction();

    while (true) {
      this.skipWhitespace();

      if (this.matchKeyword('or')) {
        this.position += 2;
        const right = this.parseConjunction();
        left = new BinaryOperation(left, 'or', right);
      } else {
        break;
      }
    }

    return left;
  }

  /**
   * Парсит конъюнкцию
   */
  parseConjunction() {
    let left = this.parsePrimary();

    while (true) {
      this.skipWhitespace();

      if (this.matchKeyword('and')) {
        this.position += 3;
        const right = this.parsePrimary();
        left = new BinaryOperation(left, 'and', right);
      } else {
        break;
      }
    }

    return left;
  }

  /**
   * Парсит примитивы (атомы, отрицания, скобки)
   */
  parsePrimary() {
    this.skipWhitespace();

    // not(expression)
    if (this.matchKeyword('not')) {
      this.position += 3;
      this.skipWhitespace();

      if (this.currentChar !== '(') {
        throw new Error(`Ожидалась '(' после 'not' на позиции ${this.position}`);
      }

      this.position++;
      const expression = this.parseImplication();
      this.skipWhitespace();

      if (this.currentChar !== ')') {
        throw new Error(`Ожидалась ')' на позиции ${this.position}`);
      }

      this.position++;
      return new Negation(expression);
    }

    // (expression)
    if (this.currentChar === '(') {
      this.position++;
      const expression = this.parseImplication();
      this.skipWhitespace();

      if (this.currentChar !== ')') {
        throw new Error(`Ожидалась ')' на позиции ${this.position}`);
      }

      this.position++;
      return expression;
    }

    // Atom
    return this.parseAtom();
  }

  /**
   * Парсит атом (переменную)
   */
  parseAtom() {
    this.skipWhitespace();

    if (!/[a-zA-Z]/.test(this.currentChar)) {
      throw new Error(`Ожидалось имя переменной на позиции ${this.position}, найдено: '${this.currentChar}'`);
    }

    let name = '';
    while (/[a-zA-Z0-9_]/.test(this.currentChar)) {
      name += this.currentChar;
      this.position++;
    }

    if (name === 'or' || name === 'and' || name === 'not') {
      throw new Error(`'${name}' является зарезервированным ключевым словом и не может быть именем переменной`);
    }

    return new Atom(name);
  }

  /**
   * Пропускает пробелы
   */
  skipWhitespace() {
    while (this.position < this.input.length && /\s/.test(this.currentChar)) {
      this.position++;
    }
  }

  /**
   * Проверяет совпадение с заданной строкой
   */
  match(text) {
    if (this.position + text.length > this.input.length) {
      return false;
    }

    return this.input.substring(this.position, this.position + text.length) === text;
  }

  /**
   * Проверяет совпадение с ключевым словом
   */
  matchKeyword(keyword) {
    if (this.position + keyword.length > this.input.length) {
      return false;
    }

    if (this.input.substring(this.position, this.position + keyword.length) !== keyword) {
      return false;
    }

    const nextPos = this.position + keyword.length;
    if (nextPos < this.input.length && /[a-zA-Z0-9_]/.test(this.input[nextPos])) {
      return false;
    }

    return true;
  }
}
