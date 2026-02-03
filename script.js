//* ================================================================
//   CALCULADORA – Script principal  (ES6+ · Vanilla)
//================================================================
//   Máquina de estados de la pantalla:
 //    TYPING  → solo la expresión grande, resultado OCULTO
 //    RESULT  → expresión pequeña arriba, resultado grande abajo (animado)
 //  ================================================================ */
(() => {
  'use strict';

  // ── refs DOM ──────────────────────────────────────────────
  const screenEl    = document.querySelector('.screen');
  const exprEl      = document.getElementById('expression');
  const resultEl    = document.getElementById('result');
  const histOverlay = document.getElementById('historyOverlay');
  const histPanel   = document.getElementById('historyPanel');
  const histList    = document.getElementById('historyList');
  const btnHistOpen = document.getElementById('btnHistOpen');
  const btnHistClose= document.getElementById('btnHistClose');
  const btnHistClear= document.getElementById('btnHistClear');

  // ── Estado ────────────────────────────────────────────────
  // Representamos la expresión como un array de tokens:
  //   ['12', '+', '5', '×', '3']
  // Así es trivial: mostrar, evaluar parcial, y manipular.
  let tokens        = [];          // tokens actuales
  let currentInput  = '';          // dígito que está escribiendo ahora
  let lastResult    = null;        // último resultado tras =
  let mode          = 'TYPING';    // 'TYPING' | 'RESULT'
  let history       = [];          // historial persistido

  // ── Cargar historial ──────────────────────────────────────
  (function loadHist() {
    try {
      const raw = localStorage.getItem('miui-calc-hist');
      if (raw) history = JSON.parse(raw);
    } catch { history = []; }
  })();

  const saveHist = () => {
    try { localStorage.setItem('miui-calc-hist', JSON.stringify(history)); }
    catch {}
  };

  // ================================================================
  //   PANTALLA – renderizado según estado
  // ================================================================
  const render = () => {
    if (mode === 'TYPING') {
      // Solo expresión grande, sin resultado
      screenEl.classList.add('mode-typing');
      screenEl.classList.remove('mode-result');

      // Construir texto de expresión: tokens + input actual
      const parts = [...tokens];
      if (currentInput !== '') parts.push(currentInput);
      exprEl.textContent = parts.length > 0 ? parts.join(' ') : '0';
      resultEl.textContent = '';

    } else {
      // RESULT: expresión pequeña arriba, resultado grande abajo
      screenEl.classList.remove('mode-typing');
      screenEl.classList.add('mode-result');

      // La expresión es la operación completa con =
      exprEl.textContent = tokens.join(' ') + ' =';

      // El resultado
      const res = String(lastResult);
      resultEl.textContent = res;

      // Auto-shrink según longitud
      resultEl.classList.toggle('shrink',  res.length > 10);
      resultEl.classList.toggle('shrink2', res.length > 15);
    }
  };

  // Resalta el botón del operador activo
  const highlightOp = () => {
    // El último token que NO es un número es el operador activo
    // (solo si el usuario ya presionó operador y aún no ha escrito número)
    const activeOp = (currentInput === '' && tokens.length > 0)
      ? tokens[tokens.length - 1]
      : null;

    document.querySelectorAll('.btn-op').forEach(b => {
      b.classList.toggle('active', b.dataset.value === activeOp);
    });
  };

  // ================================================================
  //   ACCIONES
  // ================================================================

  /** Digit 0-9 presionado */
  const actionDigit = (d) => {
    // Si estamos en RESULT, empezar nueva operación limpia
    if (mode === 'RESULT') {
      tokens       = [];
      currentInput = '';
      lastResult   = null;
      mode         = 'TYPING';
    }
    currentInput += d;
    // Límite de longitud
    if (currentInput.length > 15) currentInput = currentInput.slice(0, 15);
    render();
    highlightOp();
  };

  /** Punto decimal */
  const actionDecimal = () => {
    if (mode === 'RESULT') {
      tokens       = [];
      currentInput = '0.';
      lastResult   = null;
      mode         = 'TYPING';
      render(); highlightOp();
      return;
    }
    if (currentInput === '') currentInput = '0';
    if (!currentInput.includes('.')) currentInput += '.';
    render(); highlightOp();
  };

  /** Operador: +  −  ×  ÷ */
  const actionOperator = (op) => {
    if (mode === 'RESULT') {
      // Usar el último resultado como primer operando
      tokens       = [formatNum(lastResult)];
      currentInput = '';
      lastResult   = null;
      mode         = 'TYPING';
    }

    if (currentInput === '' && tokens.length > 0) {
      // El usuario presiona otro operador sin escribir número → reemplazar
      tokens[tokens.length - 1] = op;
    } else {
      // Si hay input, agregarlo como token y luego el operador
      if (currentInput !== '') {
        tokens.push(currentInput);
        currentInput = '';
      } else if (tokens.length === 0) {
        // Sin tokens ni input → usar 0
        tokens.push('0');
      }
      tokens.push(op);
    }
    render(); highlightOp();
  };

  /** Igual (=) – evaluar */
  const actionEquals = () => {
    if (mode === 'RESULT') return;   // ya en resultado, no hacer nada

    // Necesitamos al menos: operando, operador, operando
    // Si el input actual existe, agregarlo
    if (currentInput !== '') {
      tokens.push(currentInput);
      currentInput = '';
    }

    // Si el último token es un operador, agregamos un 0
    if (tokens.length > 0 && isOperator(tokens[tokens.length - 1])) {
      tokens.push('0');
    }

    // Si no hay suficientes tokens para operar, mostrar lo que hay
    if (tokens.length < 3) {
      // Solo un número, mostrar como resultado
      if (tokens.length === 1) {
        lastResult = parseFloat(tokens[0]);
        mode       = 'RESULT';
        render();
        return;
      }
      return;
    }

    // Evaluar respetando precedencia (× ÷ antes que + −)
    const result = evaluateTokens([...tokens]);

    if (result === null) {
      // Error (ej: div por 0)
      exprEl.textContent  = tokens.join(' ') + ' =';
      resultEl.textContent= 'Error';
      screenEl.classList.remove('mode-typing');
      screenEl.classList.add('mode-result');
      resultEl.classList.remove('shrink','shrink2');
      tokens       = [];
      currentInput = '';
      lastResult   = null;
      mode         = 'RESULT';
      highlightOp();
      return;
    }

    // Guardar en historial
    const exprStr = tokens.join(' ');
    history.unshift({ expr: exprStr, res: formatNum(result) });
    if (history.length > 60) history.pop();
    saveHist();

    lastResult   = result;
    mode         = 'RESULT';
    render();
    highlightOp();
  };

  /** AC – limpiar todo */
  const actionAC = () => {
    tokens       = [];
    currentInput = '';
    lastResult   = null;
    mode         = 'TYPING';
    render(); highlightOp();
  };

  /** ± – cambiar signo */
  const actionSign = () => {
    if (mode === 'RESULT' && lastResult !== null) {
      lastResult   = -lastResult;
      tokens       = [formatNum(lastResult)];
      currentInput = '';
      mode         = 'TYPING';
      // Mostrar como si estuviera escribiendo el número negativo
      render(); highlightOp();
      return;
    }
    if (currentInput !== '') {
      currentInput = currentInput.startsWith('-')
        ? currentInput.slice(1)
        : '-' + currentInput;
      render();
    }
  };

  /** % – dividir por 100 */
  const actionPercent = () => {
    if (mode === 'RESULT' && lastResult !== null) {
      lastResult   = lastResult / 100;
      tokens       = [formatNum(lastResult)];
      currentInput = '';
      mode         = 'TYPING';
      render(); highlightOp();
      return;
    }
    if (currentInput !== '') {
      currentInput = formatNum(parseFloat(currentInput) / 100);
      render();
    }
  };

  /** ⌫ Backspace */
  const actionBackspace = () => {
    if (mode === 'RESULT') { actionAC(); return; }
    if (currentInput.length > 1) {
      currentInput = currentInput.slice(0, -1);
    } else if (currentInput.length === 1) {
      currentInput = '';
    } else if (tokens.length > 0) {
      // Borrar el último token
      tokens.pop();
    }
    render(); highlightOp();
  };

  // ================================================================
  //   EVALUADOR con precedencia
  // ================================================================
  const isOperator = (t) => ['+','−','×','÷'].includes(t);

  /**
   * Evalúa un array de tokens respetando × ÷ antes que + −.
   * Retorna null si hay error (division por 0).
   */
  const evaluateTokens = (tks) => {
    // Paso 1: resolver × y ÷ (de izquierda a derecha)
    let i = 0;
    while (i < tks.length) {
      if (tks[i] === '×' || tks[i] === '÷') {
        const left  = parseFloat(tks[i - 1]);
        const right = parseFloat(tks[i + 1]);
        let res;
        if (tks[i] === '×') res = left * right;
        else {
          if (right === 0) return null;
          res = left / right;
        }
        tks.splice(i - 1, 3, formatNum(res));
        // no incrementar i, re-revisar
      } else {
        i++;
      }
    }
    // Paso 2: resolver + y −
    let result = parseFloat(tks[0]);
    for (let j = 1; j < tks.length; j += 2) {
      const op  = tks[j];
      const val = parseFloat(tks[j + 1]);
      if (op === '+') result += val;
      else            result -= val;
    }
    return result;
  };

  // ================================================================
  //   HISTORIAL – renderizar lista
  // ================================================================
  const renderHistory = () => {
    if (history.length === 0) {
      histList.innerHTML = '<li class="hist-empty">Aún no hay operaciones</li>';
      return;
    }
    histList.innerHTML = history.map((item, idx) =>
      `<li class="hist-item" data-idx="${idx}" role="button" tabindex="0">
         <span class="h-expr">${esc(item.expr)} =</span>
         <span class="h-res">${esc(item.res)}</span>
       </li>`
    ).join('');
  };

  const esc = (s) => String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  // ── Usar resultado del historial al hacer clic ──
  histList.addEventListener('click', (e) => {
    const item = e.target.closest('.hist-item');
    if (!item) return;
    const idx  = Number(item.dataset.idx);
    if (!history[idx]) return;

    // Cargar como resultado en pantalla
    lastResult   = parseFloat(history[idx].res);
    tokens       = history[idx].expr.split(' ');
    currentInput = '';
    mode         = 'RESULT';
    render(); highlightOp();
  });

  histList.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') e.target.closest('.hist-item')?.click();
  });

  // ================================================================
  //   OVERLAY HISTORIAL – abrir / cerrar
  // ================================================================
  const openHistory  = () => { renderHistory(); histOverlay.classList.add('open'); };
  const closeHistory = () => { histOverlay.classList.remove('open'); };

  btnHistOpen .addEventListener('click', openHistory);
  btnHistClose.addEventListener('click', closeHistory);
  histOverlay .addEventListener('click', (e) => {
    if (e.target === histOverlay) closeHistory(); // clic en fondo
  });
  btnHistClear.addEventListener('click', () => {
    history = [];
    saveHist();
    renderHistory();
  });

  // ── Cerrar con Escape ──
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && histOverlay.classList.contains('open')) {
      closeHistory();
      e.preventDefault();
      return;            // no proceder a actionAC
    }
  });

  // ================================================================
  //   EVENTOS – BOTONES (delegación sobre .pad)
  // ================================================================
  document.querySelector('.pad').addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    dispatch(btn.dataset.action, btn.dataset.value);
  });

  const dispatch = (action, value) => {
    switch (action) {
      case 'num':        actionDigit(value);    break;
      case 'decimal':    actionDecimal();       break;
      case 'op':         actionOperator(value); break;
      case 'equals':     actionEquals();        break;
      case 'ac':         actionAC();            break;
      case 'sign':       actionSign();          break;
      case 'percent':    actionPercent();       break;
      case 'backspace':  actionBackspace();     break;
    }
  };

  // ================================================================
  //   TECLADO
  // ================================================================
  const keyToAction = {
    '0':['num','0'], '1':['num','1'], '2':['num','2'],
    '3':['num','3'], '4':['num','4'], '5':['num','5'],
    '6':['num','6'], '7':['num','7'], '8':['num','8'], '9':['num','9'],
    '.':['decimal'],
    '+':['op','+'], '-':['op','−'], '*':['op','×'], '/':['op','÷'],
    'Enter':['equals'], '=':['equals'],
    'Backspace':['backspace'],
    'Escape':['ac'],
    '%':['percent']
  };

  /** Selector CSS de cada botón según tecla */
  const keyToSelector = {
    '0':'[data-value="0"]','1':'[data-value="1"]','2':'[data-value="2"]',
    '3':'[data-value="3"]','4':'[data-value="4"]','5':'[data-value="5"]',
    '6':'[data-value="6"]','7':'[data-value="7"]','8':'[data-value="8"]',
    '9':'[data-value="9"]',
    '.':'[data-action="decimal"]',
    '+':'[data-action="op"][data-value="+"]',
    '-':'[data-action="op"][data-value="−"]',
    '*':'[data-action="op"][data-value="×"]',
    '/':'[data-action="op"][data-value="÷"]',
    'Enter':'[data-action="equals"]',
    '=':    '[data-action="equals"]',
    'Backspace':'[data-action="backspace"]',
    'Escape':   '[data-action="ac"]',
    '%':        '[data-action="percent"]'
  };

  document.addEventListener('keydown', (e) => {
    // No intervenir si el overlay historial está abierto
    if (histOverlay.classList.contains('open')) return;
    // No intervenir si el foco es un input externo
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    const map = keyToAction[e.key];
    if (!map) return;
    e.preventDefault();

    dispatch(map[0], map[1]);
    flashButton(e.key);
  });

  /** Flash visual del botón correspondiente */
  const flashButton = (key) => {
    const sel = keyToSelector[key];
    if (!sel) return;
    const btn = document.querySelector('.pad ' + sel);
    if (!btn) return;
    btn.classList.add('key-press');
    setTimeout(() => btn.classList.remove('key-press'), 120);
  };

  // ================================================================
  //   UTILIDADES
  // ================================================================
  const formatNum = (n) => {
    if (n === null || isNaN(n)) return 'Error';
    // Evitar decimales flotantes ridículos
    const s = parseFloat(Number(n).toPrecision(12));
    return String(s);
  };

  // ================================================================
  //   INIT
  // ================================================================
  render();
  highlightOp();

})();