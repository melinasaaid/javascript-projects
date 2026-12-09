/* =========================================================
   CALCULATOR STATE
   `currentInput` stores the number being typed. `storedValue` keeps
   the first operand while the user enters the second operand.
========================================================= */
let currentInput = '0';
let storedValue = null;
let pendingOperator = null;
let shouldStartNewNumber = false;
let lastExpression = '';

// Cache DOM elements once instead of querying the page after every click.
const resultOutput = document.querySelector('#result');
const expressionOutput = document.querySelector('#expression');
const keypad = document.querySelector('#keypad');

/* =========================================================
   DISPLAY HELPERS
   The display is updated from application state, not used as the
   source of truth for calculations.
========================================================= */
function render() {
  resultOutput.textContent = formatNumber(currentInput);
  expressionOutput.textContent = lastExpression || (pendingOperator ? `${formatNumber(storedValue)} ${symbolFor(pendingOperator)}` : 'Ready');
}

function formatNumber(value) {
  if (value === 'Error') return value;
  const number = Number(value);
  if (!Number.isFinite(number)) return String(value);
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 10 }).format(number);
}

function symbolFor(operator) {
  return ({ '+': '+', '-': '−', '*': '×', '/': '÷' })[operator] || operator;
}

/* =========================================================
   INPUT HANDLERS
   These functions validate input before changing the calculator state.
========================================================= */
function enterDigit(digit) {
  if (shouldStartNewNumber || currentInput === 'Error') {
    currentInput = digit;
    shouldStartNewNumber = false;
  } else if (currentInput === '0') {
    currentInput = digit;
  } else if (currentInput.replace('-', '').length < 14) {
    currentInput += digit;
  }
  render();
}

function enterDecimal() {
  if (shouldStartNewNumber || currentInput === 'Error') {
    currentInput = '0.';
    shouldStartNewNumber = false;
  } else if (!currentInput.includes('.')) {
    currentInput += '.';
  }
  render();
}

function chooseOperator(operator) {
  if (currentInput === 'Error') clearAll();
  const value = Number(currentInput);
  if (pendingOperator && !shouldStartNewNumber) calculate();
  storedValue = Number(currentInput);
  pendingOperator = operator;
  shouldStartNewNumber = true;
  lastExpression = `${formatNumber(storedValue)} ${symbolFor(operator)}`;
  render();
}

/* =========================================================
   ARITHMETIC
   A small explicit operation switch avoids evaluating user input as code.
========================================================= */
function calculate() {
  if (pendingOperator === null || storedValue === null) return;
  const first = storedValue;
  const second = Number(currentInput);
  let answer;

  switch (pendingOperator) {
    case '+': answer = first + second; break;
    case '-': answer = first - second; break;
    case '*': answer = first * second; break;
    case '/': answer = second === 0 ? NaN : first / second; break;
    default: return;
  }

  lastExpression = `${formatNumber(first)} ${symbolFor(pendingOperator)} ${formatNumber(second)} =`;
  currentInput = Number.isFinite(answer) ? String(Number(answer.toPrecision(12))) : 'Error';
  storedValue = null;
  pendingOperator = null;
  shouldStartNewNumber = true;
  render();
}

function clearAll() {
  currentInput = '0'; storedValue = null; pendingOperator = null;
  shouldStartNewNumber = false; lastExpression = '';
  render();
}

function deleteLastCharacter() {
  if (shouldStartNewNumber || currentInput === 'Error') { currentInput = '0'; shouldStartNewNumber = false; }
  else currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : '0';
  render();
}

/* =========================================================
   EVENT DELEGATION
   One listener handles the keypad because buttons share data attributes.
========================================================= */
keypad.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.digit !== undefined) enterDigit(button.dataset.digit);
  else if (button.dataset.operator) chooseOperator(button.dataset.operator);
  else if (button.dataset.action === 'decimal') enterDecimal();
  else if (button.dataset.action === 'equals') calculate();
  else if (button.dataset.action === 'clear') clearAll();
  else if (button.dataset.action === 'delete') deleteLastCharacter();
});

/* Keyboard support mirrors the on-screen controls for faster, accessible use. */
document.addEventListener('keydown', (event) => {
  if (/^[0-9]$/.test(event.key)) enterDigit(event.key);
  else if (event.key === '.') enterDecimal();
  else if (['+', '-', '*', '/'].includes(event.key)) chooseOperator(event.key);
  else if (event.key === 'Enter' || event.key === '=') { event.preventDefault(); calculate(); }
  else if (event.key === 'Backspace') deleteLastCharacter();
  else if (event.key === 'Escape') clearAll();
});

// Initial render ensures the display matches the initial state.
render();
