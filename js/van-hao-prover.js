/**
 * Автоматическое доказательство булевых выражений методом Ван Хао
 */
class VanHaoProver {
  constructor() {
    this.stepNumber = 0;
    this.output = [];
  }

  /**
   * Проверяет, является ли формула теоремой (доказуемой)
   */
  prove(formula) {
    this.stepNumber = 0;
    this.output = [];

    this.log('=== Метод Ван Хао ===', 'proof-title');
    this.log(`Доказываем: ${formula.toString()}`);
    this.log('');

    const initialSequent = new Sequent([], [formula]);
    const result = this.proveSequent(initialSequent, 0, '1');

    this.log('');
    this.log('=== Результат ===', 'proof-title');
    if (result) {
      this.log(`✓ Формула ${formula.toString()} ДОКАЗУЕМА (является теоремой)`, 'proof-success result success');
    } else {
      this.log(`✗ Формула ${formula.toString()} НЕ ДОКАЗУЕМА (не является теоремой)`, 'proof-error result failure');
    }

    return {
      result,
      output: this.output
    };
  }

  /**
   * Рекурсивное доказательство секвенции
   */
  proveSequent(sequent, branchDepth, branch) {
    const indentLevel = branch.split('.').length - 1;
    const indent = '  '.repeat(indentLevel);

    this.stepNumber++;
    const currentStep = this.stepNumber;

    this.log(`${indent}[Ветка ${branch}] Шаг ${currentStep}: ${sequent.toString()}`, 'proof-step');

    // Аксиома: если есть общий элемент в левой и правой частях
    const intersection = this.findIntersection(sequent.antecedent, sequent.consequent);
    if (intersection !== null) {
      this.log(`${indent}  → Аксиома (совпадение: ${intersection.toString()})`, 'proof-success axiom');
      this.log(`${indent}  💡 Одна и та же переменная ${intersection.toString()} слева и справа — секвенция верна`, 'proof-info');
      return true;
    }

    // Поиск формулы для редукции
    const reduction = this.findReduction(sequent);
    if (reduction === null) {
      this.log(`${indent}  → Тупик (нет формул для редукции)`, 'proof-error');
      this.log(`${indent}  💡 Только атомы, а совпадений нет — формула не доказуема`, 'proof-info');
      return false;
    }

    return this.applyReduction(sequent, reduction.formula, reduction.isLeft, branchDepth, indent, branch);
  }

  /**
   * Находит пересечение двух списков выражений
   */
  findIntersection(antecedent, consequent) {
    for (const a of antecedent) {
      for (const c of consequent) {
        if (this.expressionsEqual(a, c)) {
          return a;
        }
      }
    }
    return null;
  }

  /**
   * Проверяет равенство двух выражений
   */
  expressionsEqual(e1, e2) {
    return e1.equals(e2);
  }

  /**
   * Находит формулу для редукции
   */
  findReduction(sequent) {
    let toReduce = null;
    let isLeft = false;

    // Приоритет: импликация слева
    toReduce = sequent.antecedent.find(e => e instanceof BinaryOperation && e.operatorSymbol === '->');
    if (toReduce) return { formula: toReduce, isLeft: true };

    // Дизъюнкция слева
    toReduce = sequent.antecedent.find(e => e instanceof BinaryOperation && e.operatorSymbol === 'or');
    if (toReduce) return { formula: toReduce, isLeft: true };

    // Дизъюнкция справа
    toReduce = sequent.consequent.find(e => e instanceof BinaryOperation && e.operatorSymbol === 'or');
    if (toReduce) return { formula: toReduce, isLeft: false };

    // Конъюнкция слева
    toReduce = sequent.antecedent.find(e => e instanceof BinaryOperation && e.operatorSymbol === 'and');
    if (toReduce) return { formula: toReduce, isLeft: true };

    // Конъюнкция справа
    toReduce = sequent.consequent.find(e => e instanceof BinaryOperation && e.operatorSymbol === 'and');
    if (toReduce) return { formula: toReduce, isLeft: false };

    // Импликация справа
    toReduce = sequent.consequent.find(e => e instanceof BinaryOperation && e.operatorSymbol === '->');
    if (toReduce) return { formula: toReduce, isLeft: false };

    // Отрицание слева
    toReduce = sequent.antecedent.find(e => e instanceof Negation);
    if (toReduce) return { formula: toReduce, isLeft: true };

    // Отрицание справа
    toReduce = sequent.consequent.find(e => e instanceof Negation);
    if (toReduce) return { formula: toReduce, isLeft: false };

    return null;
  }

  /**
   * Применяет правила редукции
   */
  applyReduction(sequent, formula, isLeft, branchDepth, indent, branch) {
    if (formula instanceof BinaryOperation) {
      switch (formula.operatorSymbol) {
        case 'and':
          if (isLeft) {
            this.log(`${indent}  → Применяем правило: ∧ слева (${formula.toString()})`, 'proof-info');
            this.log(`${indent}  💡 Конъюнкция слева — добавляем оба операнда`, 'proof-info');

            const newSequent = new Sequent(
              sequent.antecedent.filter(e => !this.expressionsEqual(e, formula)),
              [...sequent.consequent]
            );
            newSequent.antecedent.push(formula.left);
            newSequent.antecedent.push(formula.right);
            return this.proveSequent(newSequent, branchDepth, branch);
          } else {
            this.log(`${indent}  → Применяем правило: ∧ справа (ветвление) (${formula.toString()})`, 'proof-info');
            this.log(`${indent}  💡 Конъюнкция справа — должны доказать оба операнда`, 'proof-info');

            const left = new Sequent(
              [...sequent.antecedent],
              sequent.consequent.filter(e => !this.expressionsEqual(e, formula))
            );
            left.consequent.push(formula.left);

            const right = new Sequent(
              [...sequent.antecedent],
              sequent.consequent.filter(e => !this.expressionsEqual(e, formula))
            );
            right.consequent.push(formula.right);

            return this.proveSequent(left, branchDepth + 1, `${branch}.1`) &&
                   this.proveSequent(right, branchDepth + 1, `${branch}.2`);
          }

        case 'or':
          if (isLeft) {
            this.log(`${indent}  → Применяем правило: ∨ слева (ветвление) (${formula.toString()})`, 'proof-info');
            this.log(`${indent}  💡 Дизъюнкция слева — проверяем каждый вариант`, 'proof-info');

            const left = new Sequent(
              sequent.antecedent.filter(e => !this.expressionsEqual(e, formula)),
              [...sequent.consequent]
            );
            left.antecedent.push(formula.left);

            const right = new Sequent(
              sequent.antecedent.filter(e => !this.expressionsEqual(e, formula)),
              [...sequent.consequent]
            );
            right.antecedent.push(formula.right);

            return this.proveSequent(left, branchDepth + 1, `${branch}.1`) &&
                   this.proveSequent(right, branchDepth + 1, `${branch}.2`);
          } else {
            this.log(`${indent}  → Применяем правило: ∨ справа (${formula.toString()})`, 'proof-info');
            this.log(`${indent}  💡 Дизъюнкция справа — достаточно доказать один операнд`, 'proof-info');

            const newSequent = new Sequent(
              [...sequent.antecedent],
              sequent.consequent.filter(e => !this.expressionsEqual(e, formula))
            );
            newSequent.consequent.push(formula.left);
            newSequent.consequent.push(formula.right);
            return this.proveSequent(newSequent, branchDepth, branch);
          }

        case '->':
          if (isLeft) {
            this.log(`${indent}  → Применяем правило: → слева (ветвление) (${formula.toString()})`, 'proof-info');
            this.log(`${indent}  💡 Импликация слева — либо A ложно, либо B истинно`, 'proof-info');

            const left = new Sequent(
              sequent.antecedent.filter(e => !this.expressionsEqual(e, formula)),
              [...sequent.consequent]
            );
            left.consequent.push(formula.left);

            const right = new Sequent(
              sequent.antecedent.filter(e => !this.expressionsEqual(e, formula)),
              [...sequent.consequent]
            );
            right.antecedent.push(formula.right);

            return this.proveSequent(left, branchDepth + 1, `${branch}.1`) &&
                   this.proveSequent(right, branchDepth + 1, `${branch}.2`);
          } else {
            this.log(`${indent}  → Применяем правило: → справа (${formula.toString()})`, 'proof-info');
            this.log(`${indent}  💡 Импликация справа — предполагаем A, доказываем B`, 'proof-info');

            const newSequent = new Sequent(
              [...sequent.antecedent],
              sequent.consequent.filter(e => !this.expressionsEqual(e, formula))
            );
            newSequent.antecedent.push(formula.left);
            newSequent.consequent.push(formula.right);
            return this.proveSequent(newSequent, branchDepth, branch);
          }
      }
    } else if (formula instanceof Negation) {
      if (isLeft) {
        this.log(`${indent}  → Применяем правило: ¬ слева (${formula.toString()})`, 'proof-info');
        this.log(`${indent}  💡 Отрицание слева — переносим формулу направо`, 'proof-info');

        const newSequent = new Sequent(
          sequent.antecedent.filter(e => !this.expressionsEqual(e, formula)),
          [...sequent.consequent]
        );
        newSequent.consequent.push(formula.formula);
        return this.proveSequent(newSequent, branchDepth, branch);
      } else {
        this.log(`${indent}  → Применяем правило: ¬ справа (${formula.toString()})`, 'proof-info');
        this.log(`${indent}  💡 Отрицание справа — переносим формулу налево`, 'proof-info');

        const newSequent = new Sequent(
          [...sequent.antecedent],
          sequent.consequent.filter(e => !this.expressionsEqual(e, formula))
        );
        newSequent.antecedent.push(formula.formula);
        return this.proveSequent(newSequent, branchDepth, branch);
      }
    }

    return false;
  }

  /**
   * Логирует сообщение
   */
  log(message, cssClass = '') {
    this.output.push({ message, cssClass });
  }
}
