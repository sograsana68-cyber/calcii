let display = document.getElementById("display");

function limitLength() {
  if (display.value.length > 40) display.value = display.value.slice(0, 40);
}

function appendValue(value) {
  const last = display.value.slice(-1);
  const operators = ['+', '-', '*', '/'];

  // allow leading '-' for negative numbers
  if (operators.includes(value)) {
    if (display.value === '' && value !== '-') return;
    if (operators.includes(last)) {
      display.value = display.value.slice(0, -1) + value;
      return;
    }
  }

  if (value === '.') {
    const parts = display.value.split(/[^0-9.]/);
    if (parts[parts.length - 1].includes('.')) return;
    if (parts[parts.length - 1] === '') display.value += '0';
  }

  display.value += value;
  limitLength();
}

function clearDisplay() {
  display.value = '';
}

function backspace() {
  display.value = display.value.slice(0, -1);
}

let historyData = [];

function addHistory(expr, result) {
  historyData.unshift({ expr, result });
  if (historyData.length > 20) historyData.pop();
  renderHistory();
}

function renderHistory() {
  const list = document.getElementById('history');
  if (!list) return;
  list.innerHTML = '';
  historyData.forEach((h, i) => {
    const li = document.createElement('li');
    li.className = 'history-entry';
    li.innerHTML = `<button class="history-btn" onclick="loadHistory(${i})"><span class="history-expr">${h.expr}</span><span class="history-res">${h.result}</span></button>`;
    list.appendChild(li);
    // animate in
    setTimeout(() => li.classList.add('visible'), 10);
  });
}

function loadHistory(index) {
  const item = historyData[index];
  if (item) display.value = item.expr;
}

function clearHistory() {
  historyData.length = 0;
  renderHistory();
}

function calculate() {
  const expr = display.value.trim();
  if (expr === '') return;

  if (!/^[0-9+\-*/.() ]+$/.test(expr)) {
    display.value = 'Error';
    return;
  }

  try {
    const result = Function('"use strict"; return (' + expr + ')')();
    if (!isFinite(result) || Number.isNaN(result)) {
      display.value = 'Error';
    } else {
      const resStr = String(result);
      addHistory(expr, resStr);
      display.value = resStr;
      // flash the display briefly
      display.classList.add('flash');
      setTimeout(() => display.classList.remove('flash'), 350);
    }
  } catch (e) {
    display.value = 'Error';
  }
}

// keyboard support
window.addEventListener('keydown', (e) => {
  const allowed = ['+', '-', '*', '/', '.'];
  if (e.key >= '0' && e.key <= '9') {
    appendValue(e.key);
    e.preventDefault();
    return;
  }
  if (allowed.includes(e.key)) {
    appendValue(e.key);
    e.preventDefault();
    return;
  }
  if (e.key === 'Enter') {
    calculate();
    e.preventDefault();
    return;
  }
  if (e.key === 'Backspace') {
    backspace();
    e.preventDefault();
    return;
  }
  if (e.key === 'Escape') {
    clearDisplay();
    e.preventDefault();
    return;
  }
});

// Interactive pointer-driven background (smoothed)
(() => {
  let bgTarget = { x: 0.1, y: 0.1 };
  let bgCurrent = { x: 0.1, y: 0.1 };

  function onPointerMove(e) {
    const rect = document.documentElement.getBoundingClientRect();
    const clientX = (e.clientX !== undefined) ? e.clientX : (e.touches && e.touches[0] && e.touches[0].clientX);
    const clientY = (e.clientY !== undefined) ? e.clientY : (e.touches && e.touches[0] && e.touches[0].clientY);
    if (clientX == null || clientY == null) return;
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    bgTarget.x = Math.max(0, Math.min(1, x));
    bgTarget.y = Math.max(0, Math.min(1, y));
  }

  function onPointerLeave() {
    bgTarget.x = 0.5; bgTarget.y = 0.5;
  }

  function animateBg() {
    bgCurrent.x += (bgTarget.x - bgCurrent.x) * 0.12;
    bgCurrent.y += (bgTarget.y - bgCurrent.y) * 0.12;
    document.documentElement.style.setProperty('--bg-x', (bgCurrent.x * 100).toFixed(2) + '%');
    document.documentElement.style.setProperty('--bg-y', (bgCurrent.y * 100).toFixed(2) + '%');
    const mx = ((bgCurrent.x - 0.5) * 28).toFixed(2) + 'px';
    const my = ((bgCurrent.y - 0.5) * 18).toFixed(2) + 'px';
    document.documentElement.style.setProperty('--mx', mx);
    document.documentElement.style.setProperty('--my', my);
    requestAnimationFrame(animateBg);
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('touchmove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('mouseleave', onPointerLeave);
  window.addEventListener('pointerdown', () => document.body.classList.add('bg-active'));
  window.addEventListener('pointerup', () => document.body.classList.remove('bg-active'));
  window.addEventListener('touchstart', () => document.body.classList.add('bg-active'), { passive: true });
  window.addEventListener('touchend', () => document.body.classList.remove('bg-active'), { passive: true });
  animateBg();
})();