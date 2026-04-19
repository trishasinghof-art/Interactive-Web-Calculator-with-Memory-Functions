const screen = document.getElementById('screen');
const buttons = document.querySelectorAll('.btn');

let memoryValue = 0;
let grandTotal = 0;
let showingMemory = false;

function updateScreen(value) {
  screen.value = value;
}

function getScreenValue() {
  return screen.value.trim();
}

function appendValue(value) {
  if (showingMemory) {
    updateScreen('');
    showingMemory = false;
  }

  const current = getScreenValue();

  if (value === '.') {
    const parts = current.split(/[+\-×÷]/);
    const lastPart = parts[parts.length - 1] || '';
    if (lastPart.includes('.')) {
      return;
    }
    if (!current || /[+\-×÷]$/.test(current)) {
      updateScreen(`${current}0.`);
      return;
    }
  }

  if (/^[+\-×÷%]$/.test(value) && /^[+\-×÷%]$/.test(current.slice(-1))) {
    updateScreen(current.slice(0, -1) + value);
    return;
  }

  if (current === '0' && /\d/.test(value)) {
    updateScreen(value);
    return;
  }

  updateScreen(current + value);
}

function normalizeExpression(expression) {
  return expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
}

function calculateExpression() {
  const expression = getScreenValue();

  if (!expression) {
    return;
  }

  try {
    const result = Function(`"use strict"; return (${normalizeExpression(expression)});`)();
    if (Number.isFinite(result)) {
      updateScreen(String(result));
      grandTotal += result;
    } else {
      updateScreen('Error');
      
    }
  } catch {
    updateScreen('Error');
  }
}

function clearScreen() {
  updateScreen('');
  showingMemory = false;
}

function readCurrentNumber() {
  const current = Number(getScreenValue());
  return Number.isFinite(current) ? current : 0;
}

function handleMemoryAction(action) {
  const currentValue = readCurrentNumber();

  if (action === 'm-plus') {
    memoryValue += currentValue;
    updateScreen(String(memoryValue));
    showingMemory = true;
    return;
  }

  if (action === 'm-minus') {
    memoryValue -= currentValue;
    updateScreen(String(memoryValue));
    showingMemory = true;
    return;
  }

  if (action === 'mrc') {
    if (showingMemory) {
      memoryValue = 0;
      updateScreen('0');
      showingMemory = false;
      return;
    }

    updateScreen(String(memoryValue));
    showingMemory = true;
    return;
  }

  if (action === 'gt') {
    updateScreen(String(grandTotal));
    showingMemory = true;
    return;
  }

  if (action === 'mu') {
    const current = getScreenValue();
    if (!current) {
      return;
    }

    if (current.startsWith('-')) {
      updateScreen(current.slice(1));
    } else {
      updateScreen(`-${current}`);
    }
  }
}

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const label = button.textContent.trim();

    if (label === 'AC') {
      clearScreen();
      return;
    }

    if (label === '=') {
      calculateExpression();
      return;
    }

    if (label === 'M+') {
      handleMemoryAction('m-plus');
      return;
    }

    if (label === 'M-') {
      handleMemoryAction('m-minus');
      return;
    }

    if (label === 'MRC') {
      handleMemoryAction('mrc');
      return;
    }

    if (label === 'GT') {
      handleMemoryAction('gt');
      return;
    }

    if (label === 'MU') {
      handleMemoryAction('mu');
      return;
    }

    if (label === '×' || label === '÷' || label === '−' || label === '+' || label === '%' || label === '.' || /^\d$/.test(label)) {
      appendValue(label);
    }
  });
});

updateScreen('0');