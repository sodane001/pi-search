const form = document.querySelector('#search-form');
const input = document.querySelector('#digits');
const inputMessage = document.querySelector('#input-message');
const resultBody = document.querySelector('#result-body');
const resultQuery = document.querySelector('#result-query');
const resultMessage = document.querySelector('#result-message');
const tagLabel = document.querySelector('#tag-label');
const position = document.querySelector('#position');
const preview = document.querySelector('#digit-preview');
const announcement = document.querySelector('#announcement');
const format = new Intl.NumberFormat('ja-JP');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let animationFrame;

function clearError() {
  input.removeAttribute('aria-invalid');
  inputMessage.hidden = true;
}

function shorten(value) {
  return value.length > 36 ? `${value.slice(0, 17)}…${value.slice(-17)}` : value;
}

function animatePosition(target) {
  if (reducedMotion.matches) {
    position.textContent = format.format(target);
    return;
  }
  const start = performance.now();
  const duration = target < 50 ? 440 : 720;
  position.textContent = '0';

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const count = Math.floor(target * (1 - (1 - progress) ** 3));
    position.textContent = format.format(count);
    if (progress < 1) animationFrame = requestAnimationFrame(tick);
  }

  animationFrame = requestAnimationFrame(tick);
}

function showMatch(index, query) {
  const beforeStart = Math.max(0, index - 10);
  const afterStart = index + query.length;
  const before = (beforeStart === 0 ? '3.' : '…') + PI_DECIMALS.slice(beforeStart, index);
  const after = PI_DECIMALS.slice(afterStart, afterStart + 10) + '…';
  const match = document.createElement('mark');
  match.className = 'match-reveal';
  match.textContent = shorten(query);
  preview.replaceChildren(before, match, after);
  resultQuery.textContent = `「${shorten(query)}」が最初に現れる位置`;
  animatePosition(index + 1);
  announcement.textContent = `「${shorten(query)}」は小数点以下 ${format.format(index + 1)} 桁目に初めて現れます。`;
}

function search() {
  const query = input.value.trim().replace(/[０-９]/g, digit => String(digit.charCodeAt(0) - 0xff10));
  if (!/^[0-9]+$/.test(query)) {
    inputMessage.textContent = query ? '数字（0〜9）だけを入力してください。' : '探したい数字を入力してください。';
    inputMessage.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  clearError();
  input.value = query;
  cancelAnimationFrame(animationFrame);
  announcement.textContent = '';

  const dataAvailable = typeof PI_DECIMALS === 'string';
  const index = dataAvailable ? PI_DECIMALS.indexOf(query) : -1;
  const found = index >= 0;
  resultBody.hidden = !found;
  resultMessage.hidden = found;
  tagLabel.textContent = found ? '見つかりました' : '検索終了';

  if (found) {
    showMatch(index, query);
  } else {
    const message = dataAvailable
      ? `「${shorten(query)}」は、小数点以下100万桁の範囲では見つかりませんでした。`
      : '円周率のデータを読み込めませんでした。ページを再読み込みしてください。';
    resultMessage.textContent = message;
    announcement.textContent = message;
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  search();
});
input.addEventListener('input', clearError);
form.querySelectorAll('[data-example]').forEach(button => {
  button.addEventListener('click', () => {
    input.value = button.dataset.example;
    search();
  });
});
