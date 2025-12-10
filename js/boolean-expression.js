/**
 * Абстрактный базовый класс для логических выражений
 */
class BooleanExpression {
  equals(other) {
    throw new Error('equals() must be implemented');
  }

  toString() {
    throw new Error('toString() must be implemented');
  }

  hashCode() {
    throw new Error('hashCode() must be implemented');
  }
}

/**
 * Атом - простая переменная
 */
class Atom extends BooleanExpression {
  constructor(name) {
    super();
    this.name = name;
  }

  equals(other) {
    return other instanceof Atom && this.name === other.name;
  }

  toString() {
    return this.name;
  }

  hashCode() {
    return hashString(this.name);
  }
}

/**
 * Отрицание
 */
class Negation extends BooleanExpression {
  constructor(formula) {
    super();
    this.formula = formula;
  }

  equals(other) {
    return other instanceof Negation && this.formula.equals(other.formula);
  }

  toString() {
    return `¬${this.formula.toString()}`;
  }

  hashCode() {
    return hashString('not') ^ this.formula.hashCode();
  }
}

/**
 * Бинарная операция
 */
class BinaryOperation extends BooleanExpression {
  constructor(left, operatorSymbol, right) {
    super();
    this.left = left;
    this.operatorSymbol = operatorSymbol;
    this.right = right;
  }

  equals(other) {
    return other instanceof BinaryOperation &&
      this.operatorSymbol === other.operatorSymbol &&
      this.left.equals(other.left) &&
      this.right.equals(other.right);
  }

  toString() {
    const operatorMap = {
      'and': '∧',
      'or': '∨',
      '->': '→'
    };
    const op = operatorMap[this.operatorSymbol] || this.operatorSymbol;
    return `(${this.left.toString()} ${op} ${this.right.toString()})`;
  }

  hashCode() {
    return hashString(this.operatorSymbol) ^ this.left.hashCode() ^ this.right.hashCode();
  }
}

/**
 * Литерал - атом или его отрицание (для метода резолюций)
 */
class Literal {
  constructor(atomName, isPositive = true) {
    this.atomName = atomName;
    this.isPositive = isPositive;
  }

  negate() {
    return new Literal(this.atomName, !this.isPositive);
  }

  equals(other) {
    return other instanceof Literal &&
      this.atomName === other.atomName &&
      this.isPositive === other.isPositive;
  }

  toString() {
    return this.isPositive ? this.atomName : `¬${this.atomName}`;
  }

  hashCode() {
    return hashString(this.atomName) ^ (this.isPositive ? 1 : 0);
  }
}

/**
 * Клауза - дизъюнкция литералов (для метода резолюций)
 */
class Clause {
  constructor(literals = []) {
    this.literals = new Set(literals);
  }

  get isEmpty() {
    return this.literals.size === 0;
  }

  equals(other) {
    if (!(other instanceof Clause)) return false;
    if (this.literals.size !== other.literals.size) return false;

    for (const lit of this.literals) {
      let found = false;
      for (const otherLit of other.literals) {
        if (lit.equals(otherLit)) {
          found = true;
          break;
        }
      }
      if (!found) return false;
    }
    return true;
  }

  toString() {
    if (this.isEmpty) return '□'; // Пустая клауза (противоречие)
    const literalArray = Array.from(this.literals)
      .sort((a, b) => a.toString().localeCompare(b.toString()));
    return literalArray.map(l => l.toString()).join(' ∨ ');
  }

  hashCode() {
    let hash = 0;
    const literalArray = Array.from(this.literals)
      .sort((a, b) => a.toString().localeCompare(b.toString()));
    for (const lit of literalArray) {
      hash ^= lit.hashCode();
    }
    return hash;
  }
}

/**
 * Секвенция для метода Ван Хао
 */
class Sequent {
  constructor(antecedent = [], consequent = []) {
    this.antecedent = [...antecedent];
    this.consequent = [...consequent];
  }

  toString() {
    const left = this.antecedent.length > 0
      ? this.antecedent.map(e => e.toString()).join(', ')
      : '∅';
    const right = this.consequent.length > 0
      ? this.consequent.map(e => e.toString()).join(', ')
      : '∅';
    return `${left} ⊢ ${right}`;
  }
}

/**
 * Вспомогательная функция для хеширования строк
 */
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash;
}
