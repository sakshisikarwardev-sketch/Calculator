"use strict";
(() => {
// ----- State: what the calculator remembers -----
let currentValue = "0";   // what is shown on screen (as text)
let previousValue = "";   // first number, saved when an operator is pressed
let operator = null;      // "+", "-", "*" or "/"
let justCalculated = false;

const currentEl = document.getElementById("current");
const historyEl = document.getElementById("history");
const ERROR = "Error";
const MAX_LENGTH = 15;    // longest number a user can type
const MAX_RESULT = 1e15;  // biggest result we allow
const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

// ----- Show state on screen -----
function updateDisplay() {
  currentEl.textContent = currentValue;
  historyEl.textContent = operator
    ? `${previousValue} ${symbols[operator]}`
    : "";
}

// ----- Actions -----
function inputNumber(digit) {
  if (justCalculated) {            // start fresh after pressing "="
    currentValue = "0";
    justCalculated = false;
  }
  if (!/^[0-9]$/.test(digit)) return;               // only real digits
  if (currentValue.length >= MAX_LENGTH) return;    // stop endless input
  currentValue = currentValue === "0" ? digit : currentValue + digit;
}

function inputDecimal() {
  if (justCalculated) {
    currentValue = "0";
    justCalculated = false;
  }
  if (currentValue.length >= MAX_LENGTH) return;
  if (!currentValue.includes(".")) currentValue += ".";
}

function chooseOperator(op) {
  if (!Object.hasOwn(symbols, op)) return;       // only + - * /
  if (operator && !justCalculated) calculate(); // chain: 2 + 3 + 4
  if (currentValue === ERROR) return;
  previousValue = currentValue;
  operator = op;
  currentValue = "0";
  justCalculated = false;
}

function calculate() {
  if (!operator) return;
  const a = parseFloat(previousValue);
  const b = parseFloat(currentValue);
  let result;

  switch (operator) {
    case "+": result = a + b; break;
    case "-": result = a - b; break;
    case "*": result = a * b; break;
    case "/":
      if (b === 0) {
        clearAll();
        currentValue = ERROR;
        return;
      }
      result = a / b;
      break;
  }

  // reject NaN, Infinity and huge numbers
  if (!Number.isFinite(result) || Math.abs(result) >= MAX_RESULT) {
    clearAll();
    currentValue = ERROR;
    return;
  }

  // round to avoid 0.1 + 0.2 = 0.30000000000000004
  currentValue = String(parseFloat(result.toFixed(10)));
  previousValue = "";
  operator = null;
  justCalculated = true;
}

function clearAll() {
  currentValue = "0";
  previousValue = "";
  operator = null;
  justCalculated = false;
}

function deleteLast() {
  if (justCalculated) return;
  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
}

function percent() {
  currentValue = String(parseFloat(currentValue) / 100);
}

// ----- Handle button clicks (one listener for all buttons) -----
document.querySelector(".keys").addEventListener("click", (e) => {
  if (!e.isTrusted) return;                 // ignore script-made clicks
  const btn = e.target.closest("button");
  if (!btn) return;

  const { action, value } = btn.dataset;
  if (currentValue === ERROR) clearAll();

  if (action === "number") inputNumber(value);
  else if (action === "decimal") inputDecimal();
  else if (action === "operator") chooseOperator(value);
  else if (action === "equals") calculate();
  else if (action === "clear") clearAll();
  else if (action === "delete") deleteLast();
  else if (action === "percent") percent();

  updateDisplay();
});

// ----- Keyboard support -----
document.addEventListener("keydown", (e) => {
  if (!e.isTrusted || e.ctrlKey || e.metaKey || e.altKey) return;
  if (currentValue === ERROR) clearAll();

  if (e.key >= "0" && e.key <= "9") inputNumber(e.key);
  else if (e.key === ".") inputDecimal();
  else if ("+-*/".includes(e.key)) chooseOperator(e.key);
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); calculate(); }
  else if (e.key === "Backspace") deleteLast();
  else if (e.key === "Escape") clearAll();
  else return;

  updateDisplay();
});

updateDisplay();

})();
