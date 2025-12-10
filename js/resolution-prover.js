/**
 * Автоматическое доказательство булевых выражений методом резолюций
 */
class ResolutionProver {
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

    this.log('=== Метод Резолюций ===', 'proof-title');
    this.log(`Доказываем: ${formula.toString()}`);
    this.log('');

    // Шаг 1: Отрицаем формулу
    const negatedFormula = new Negation(formula);
    this.log(`Шаг 1: Отрицаем формулу: ${negatedFormula.toString()}`, 'proof-step');
    this.log('');

    // Шаг 2: Преобразуем в КНФ
    this.log('Шаг 2: Преобразуем в КНФ:', 'proof-step');
    this.log('  - Убираем импликации (A→B = ¬A∨B)');
    this.log('  - Проталкиваем отрицания (законы де Моргана)');
    this.log('  - Применяем дистрибутивность');
    const cnf = this.convertToCNF(negatedFormula);
    this.log(`  Результат: ${cnf.toString()}`);
    this.log('');

    // Шаг 3: Извлекаем клаузы
    const clauses = this.extractClauses(cnf);
    this.log('Шаг 3: Извлекаем клаузы:', 'proof-step');
    for (let i = 0; i < clauses.length; i++) {
      this.log(`  C${i + 1}: ${clauses[i].toString()}`);
    }
    this.log('');

    // Шаг 4: Применяем метод резолюций
    this.log('Шаг 4: Применяем правило резолюций:', 'proof-step');
    this.log('');
    const result = this.applyResolution(clauses);

    this.log('');
    this.log('=== Результат ===', 'proof-title');
    if (result) {
      this.log(`✓ Формула ${formula.toString()} ДОКАЗУЕМА (является теоремой)`, 'proof-success result success');
      this.log('  💡 Получили пустую клаузу — противоречие в отрицании формулы', 'proof-info');
    } else {
      this.log(`✗ Формула ${formula.toString()} НЕ ДОКАЗУЕМА (не является теоремой)`, 'proof-error result failure');
      this.log('  💡 Не удалось получить пустую клаузу', 'proof-info');
    }

    return {
      result,
      output: this.output
    };
  }

  /**
   * Применяет метод резолюций к множеству клауз
   */
  applyResolution(initialClauses) {
    const clauses = new Set(initialClauses.map(c => this.clauseToString(c)));
    const clauseObjects = new Map(initialClauses.map(c => [this.clauseToString(c), c]));
    let iteration = 0;

    while (true) {
      iteration++;
      this.log(`Итерация ${iteration}:`, 'iteration');

      const clauseList = Array.from(clauses).map(key => clauseObjects.get(key));
      this.log('  Текущие клаузы:');
      for (let i = 0; i < clauseList.length; i++) {
        this.log(`    C${i + 1}: ${clauseList[i].toString()}`);
      }
      this.log('');
      this.log('  Ищем противоречие:');
      this.log('');

      let foundNew = false;
      const newClauses = new Map();

      for (let i = 0; i < clauseList.length; i++) {
        for (let j = i + 1; j < clauseList.length; j++) {
          const resolvent = this.resolve(clauseList[i], clauseList[j], i + 1, j + 1);

          if (resolvent !== null) {
            if (resolvent.isEmpty) {
              this.log(' ✓', 'proof-success');
              this.log('  ⚡ Получена пустая клауза □!', 'proof-success');
              this.log('  💡 Противоречие найдено!', 'proof-info');
              return true;
            }

            const resolventKey = this.clauseToString(resolvent);
            if (!clauses.has(resolventKey) && !newClauses.has(resolventKey)) {
              this.log(` → новая клауза C${clauses.size + newClauses.size + 1}`);
              newClauses.set(resolventKey, resolvent);
              foundNew = true;
            } else {
              this.log(' (уже есть)');
            }
          }
        }
      }

      if (!foundNew) {
        this.log('  → Новых клауз не получено. Доказательство не найдено.', 'proof-error');
        return false;
      }

      for (const [key, clause] of newClauses) {
        clauses.add(key);
        clauseObjects.set(key, clause);
      }

      this.log('');

      if (iteration > 1000) {
        this.log('  → Превышен лимит итераций.', 'proof-error');
        return false;
      }
    }
  }

  /**
   * Применяет правило резолюции к двум клаузам
   */
  resolve(c1, c2, index1, index2) {
    for (const lit1 of c1.literals) {
      const complementary = lit1.negate();

      for (const lit2 of c2.literals) {
        if (lit2.equals(complementary)) {
          const resolvent = new Clause();

          for (const l of c1.literals) {
            if (!l.equals(lit1)) {
              resolvent.literals.add(l);
            }
          }

          for (const l of c2.literals) {
            if (!l.equals(complementary)) {
              resolvent.literals.add(l);
            }
          }

          this.log(`  🔹 Гашение ${lit1.toString()} и ${complementary.toString()}:`);
          this.log(`     C${index1}: ${c1.toString()}`);
          this.log(`     C${index2}: ${c2.toString()}`);
          this.log(`     Результат: ${resolvent.isEmpty ? '□' : resolvent.toString()}`, '', false);

          return resolvent;
        }
      }
    }

    return null;
  }

  /**
   * Преобразует формулу в конъюнктивную нормальную форму (КНФ)
   */
  convertToCNF(expr) {
    expr = this.eliminateImplications(expr);
    expr = this.pushNegationsInward(expr);
    expr = this.distributeOrOverAnd(expr);
    return expr;
  }

  /**
   * Удаляет импликации из формулы
   */
  eliminateImplications(expr) {
    if (expr instanceof Atom) return expr;

    if (expr instanceof Negation) {
      return new Negation(this.eliminateImplications(expr.formula));
    }

    if (expr instanceof BinaryOperation) {
      const left = this.eliminateImplications(expr.left);
      const right = this.eliminateImplications(expr.right);

      if (expr.operatorSymbol === '->') {
        return new BinaryOperation(new Negation(left), 'or', right);
      }

      return new BinaryOperation(left, expr.operatorSymbol, right);
    }

    return expr;
  }

  /**
   * Продвигает отрицания к атомам (законы де Моргана)
   */
  pushNegationsInward(expr) {
    if (expr instanceof Atom) return expr;

    if (expr instanceof Negation) {
      if (expr.formula instanceof Negation) {
        return this.pushNegationsInward(expr.formula.formula);
      }

      if (expr.formula instanceof BinaryOperation && expr.formula.operatorSymbol === 'and') {
        return this.pushNegationsInward(new BinaryOperation(
          new Negation(expr.formula.left),
          'or',
          new Negation(expr.formula.right)
        ));
      }

      if (expr.formula instanceof BinaryOperation && expr.formula.operatorSymbol === 'or') {
        return this.pushNegationsInward(new BinaryOperation(
          new Negation(expr.formula.left),
          'and',
          new Negation(expr.formula.right)
        ));
      }

      return new Negation(this.pushNegationsInward(expr.formula));
    }

    if (expr instanceof BinaryOperation) {
      return new BinaryOperation(
        this.pushNegationsInward(expr.left),
        expr.operatorSymbol,
        this.pushNegationsInward(expr.right)
      );
    }

    return expr;
  }

  /**
   * Применяет дистрибутивность для получения КНФ
   */
  distributeOrOverAnd(expr) {
    if (expr instanceof Atom || expr instanceof Negation) return expr;

    if (expr instanceof BinaryOperation) {
      const left = this.distributeOrOverAnd(expr.left);
      const right = this.distributeOrOverAnd(expr.right);

      if (expr.operatorSymbol === 'or') {
        if (left instanceof BinaryOperation && left.operatorSymbol === 'and') {
          return new BinaryOperation(
            this.distributeOrOverAnd(new BinaryOperation(left.left, 'or', right)),
            'and',
            this.distributeOrOverAnd(new BinaryOperation(left.right, 'or', right))
          );
        }

        if (right instanceof BinaryOperation && right.operatorSymbol === 'and') {
          return new BinaryOperation(
            this.distributeOrOverAnd(new BinaryOperation(left, 'or', right.left)),
            'and',
            this.distributeOrOverAnd(new BinaryOperation(left, 'or', right.right))
          );
        }
      }

      return new BinaryOperation(left, expr.operatorSymbol, right);
    }

    return expr;
  }

  /**
   * Извлекает клаузы из КНФ
   */
  extractClauses(cnf) {
    const clauses = [];
    this.extractClausesRecursive(cnf, clauses);
    return clauses;
  }

  extractClausesRecursive(expr, clauses) {
    if (expr instanceof BinaryOperation && expr.operatorSymbol === 'and') {
      this.extractClausesRecursive(expr.left, clauses);
      this.extractClausesRecursive(expr.right, clauses);
    } else {
      clauses.push(this.extractClause(expr));
    }
  }

  extractClause(expr) {
    const literals = [];
    this.extractLiterals(expr, literals);
    return new Clause(literals);
  }

  extractLiterals(expr, literals) {
    if (expr instanceof Atom) {
      literals.push(new Literal(expr.name, true));
    } else if (expr instanceof Negation && expr.formula instanceof Atom) {
      literals.push(new Literal(expr.formula.name, false));
    } else if (expr instanceof BinaryOperation && expr.operatorSymbol === 'or') {
      this.extractLiterals(expr.left, literals);
      this.extractLiterals(expr.right, literals);
    }
  }

  /**
   * Преобразует клаузу в строку для сравнения
   */
  clauseToString(clause) {
    return clause.toString();
  }

  /**
   * Логирует сообщение
   */
  log(message, cssClass = '', addNewLine = true) {
    this.output.push({ message, cssClass });
    if (addNewLine && message !== '') {
      // Логика обработки новых строк уже встроена в вывод
    }
  }
}
