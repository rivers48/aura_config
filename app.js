const fabricOptions = [...document.querySelectorAll('.swatch')];
const plasticOptions = [...document.querySelectorAll('.plastic-swatch')];
const materialOptions = [...document.querySelectorAll('.material-option')];
const panelOptions = [...document.querySelectorAll('[data-panel]')];
const greetingOptions = [...document.querySelectorAll('[data-greeting]')];
const canvas = document.querySelector('#product-canvas');
const ctx = canvas.getContext('2d');
const imageCache = new Map();
const basePrice = 19990;
const priceText = (value) => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;

const state = {
  fabric: null,
  material: null,
  plastic: null,
  topPanel: null,
  gift: null,
  giftConfirmed: false,
  greeting: null
};

let fabricSrc = 'assets/fabric-dark-gray-v2.webp';
let plasticSrc = 'assets/plastic-bronze-v2.png';
let renderId = 0;

function setRadioSelection(options, selected) {
  options.forEach((option) => {
    const active = option === selected;
    option.classList.toggle('selected', active);
    option.setAttribute('aria-checked', String(active));
  });
}

function setStepVisibility() {
  document.querySelector('#step-material').hidden = !state.fabric;
  document.querySelector('#plastic-color-picker').hidden = state.material !== 'plastic';
  const plasticDone = state.material === 'plastic' && Boolean(state.plastic);
  const materialDone = state.material === 'metal' || plasticDone;
  document.querySelector('#step-top-panel').hidden = !materialDone;
  document.querySelector('#step-gift').hidden = !state.topPanel;
  document.querySelector('#step-greeting').hidden = !state.giftConfirmed;
  const isComplete = state.greeting !== null;
  document.querySelector('#summary-final').hidden = !isComplete;
  document.querySelector('#buy-button')?.toggleAttribute('hidden', !isComplete);
}

function updateSummary() {
  let total = basePrice;
  if (state.material === 'metal') total += 5000;
  if (state.topPanel?.dataset.panel === 'textured') total += 1000;
  if (state.gift === 'yes') total += 1000;
  if (state.greeting === 'yes') total += 500;

  document.querySelector('#summary-color').textContent = state.fabric?.dataset.color ?? 'Не выбран';
  document.querySelector('#chosen-color').textContent = state.fabric?.dataset.color ?? 'Выберите цвет';

  const materialRow = document.querySelector('#summary-material-row');
  materialRow.hidden = state.material === null;
  const materialLabel = state.material === 'metal' ? 'Цинковый сплав' : 'Пластик';
  document.querySelector('#chosen-material').textContent = state.material ? materialLabel : 'Выберите материал';
  document.querySelector('#summary-material').textContent = materialLabel;

  const plasticRow = document.querySelector('#plastic-summary-row');
  plasticRow.hidden = state.material !== 'plastic' || state.plastic === null;
  document.querySelector('#summary-plastic').textContent = state.plastic?.dataset.color ?? 'Не выбран';
  document.querySelector('#plastic-label').textContent = state.plastic?.dataset.color ?? 'Выберите цвет';

  const panelRow = document.querySelector('#panel-summary-row');
  panelRow.hidden = !state.topPanel;
  const panelText = state.topPanel?.dataset.panel === 'textured' ? 'Фактурная · 1 000 ₽' : 'Гладкая';
  document.querySelector('#chosen-panel').textContent = state.topPanel ? (state.topPanel.dataset.panel === 'textured' ? 'Фактурная' : 'Гладкая') : 'Выберите вариант';
  document.querySelector('#summary-panel').textContent = panelText;

  const giftRow = document.querySelector('#gift-summary-row');
  giftRow.hidden = !state.giftConfirmed;
  const giftName = state.gift === 'yes' ? 'Премиальная тканевая упаковка' : 'Не добавлена';
  document.querySelector('#chosen-gift').textContent = state.giftConfirmed ? giftName : 'Выберите вариант';
  document.querySelector('#summary-gift').textContent = state.gift === 'yes' ? `${giftName} · 1 000 ₽` : giftName;

  const greetingRow = document.querySelector('#greeting-summary-row');
  greetingRow.hidden = state.greeting === null;
  const recipient = document.querySelector('#recipient-name').value.trim();
  document.querySelector('#chosen-greeting').textContent = state.greeting === null ? 'Выберите вариант' : state.greeting === 'yes' ? 'Добавлено' : 'Не нужно';
  const greetingText = document.querySelector('#greeting-text').value.trim();
  document.querySelector('#summary-greeting').textContent = state.greeting === 'yes'
    ? `${recipient || 'Без имени'}: ${greetingText || 'Приветствие'} · 500 ₽`
    : 'Не нужно';

  document.querySelector('#summary-total-price').textContent = priceText(total);
  document.querySelector('#current-price').textContent = priceText(total);

  const upgrades = [];
  if (state.material !== 'metal') upgrades.push('цинковый сплав +5 000 ₽');
  if (state.topPanel?.dataset.panel !== 'textured') upgrades.push('фактурная верхняя панель +1 000 ₽');
  if (state.gift !== 'yes') upgrades.push('упаковка +1 000 ₽');
  if (state.greeting !== 'yes') upgrades.push('приветствие +500 ₽');
  const upgradesEl = document.querySelector('#potential-upgrades');
  upgradesEl.textContent = upgrades.length ? `Можно добавить: ${upgrades.join(' · ')}` : 'Все доступные улучшения выбраны';

  document.querySelector('#greeting-preview').textContent = `Привет${recipient ? `, ${recipient}` : ''}! ${greetingText || 'Рады приветствовать вас.'}`;
}

function loadImage(src) {
  if (imageCache.has(src)) return imageCache.get(src);
  const image = new Image();
  const promise = new Promise((resolve, reject) => {
    image.onload = () => resolve(image);
    image.onerror = reject;
  });
  image.src = src;
  imageCache.set(src, promise);
  return promise;
}

async function renderProduct() {
  const currentRender = ++renderId;
  try {
    const sources = [loadImage(fabricSrc), loadImage(plasticSrc)];
    if (state.topPanel) sources.push(loadImage(state.topPanel.dataset.image));
    const [fabric, plastic, panel] = await Promise.all(sources);
    if (currentRender !== renderId) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(fabric, 0, 0, canvas.width, canvas.height);
    ctx.drawImage(plastic, 0, 0, canvas.width, canvas.height);
    if (panel) ctx.drawImage(panel, 486, 324, 528, 176);
    const fabricName = state.fabric?.dataset.color ?? 'не выбранная';
    const materialName = state.material === 'metal' ? 'из цинкового сплава' : 'пластиковые';
    const detailName = state.material === 'metal' ? 'матовая титановая дымка' : state.plastic?.dataset.color ?? 'тёмные';
    canvas.setAttribute('aria-label', `СберБум 2.0, ткань ${fabricName}, ${materialName} детали, ${detailName}`);
  } catch (error) {
    console.error('Не удалось загрузить изображение конфигуратора', error);
  }
}

function updateConfiguration({ scrollToNext = false } = {}) {
  plasticSrc = state.material === 'metal'
    ? 'assets/plastic-metal-overlay-v1.png'
    : state.plastic?.dataset.image ?? 'assets/plastic-bronze-v2.png';
  setStepVisibility();
  updateSummary();
  renderProduct();
  if (scrollToNext) {
    let next = null;
    if (!state.fabric) next = document.querySelector('#step-fabric');
    else if (!state.material) next = document.querySelector('#step-material');
    else if (state.material === 'plastic' && !state.plastic) next = document.querySelector('#plastic-color-picker');
    else if (!state.topPanel) next = document.querySelector('#step-top-panel');
    else if (!state.giftConfirmed) next = document.querySelector('#step-gift');
    else if (state.greeting === null) next = document.querySelector('#step-greeting');
    if (next) window.setTimeout(() => next.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
  }
}

fabricOptions.forEach((option) => {
  option.addEventListener('click', () => {
    setRadioSelection(fabricOptions, option);
    state.fabric = option;
    fabricSrc = option.dataset.image;
    updateConfiguration({ scrollToNext: true });
  });
});

materialOptions.forEach((option) => {
  option.addEventListener('click', () => {
    setRadioSelection(materialOptions, option);
    state.material = option.dataset.material;
    if (state.material === 'plastic' && !state.plastic) plasticSrc = 'assets/plastic-bronze-v2.png';
    updateConfiguration({ scrollToNext: true });
  });
});

plasticOptions.forEach((option) => {
  option.addEventListener('click', () => {
    setRadioSelection(plasticOptions, option);
    state.plastic = option;
    updateConfiguration({ scrollToNext: true });
  });
});

panelOptions.forEach((option) => {
  option.addEventListener('click', () => {
    setRadioSelection(panelOptions, option);
    state.topPanel = option;
    updateConfiguration({ scrollToNext: true });
  });
});

const giftToggle = document.querySelector('#gift-toggle');
giftToggle.addEventListener('change', () => {
  state.gift = giftToggle.checked ? 'yes' : null;
  state.giftConfirmed = giftToggle.checked;
  document.querySelector('#gift-preview').hidden = !giftToggle.checked;
  document.querySelector('#continue-gift').hidden = giftToggle.checked;
  updateConfiguration({ scrollToNext: giftToggle.checked });
});

document.querySelector('#continue-gift').addEventListener('click', () => {
  state.gift = 'no';
  state.giftConfirmed = true;
  document.querySelector('#continue-gift').hidden = true;
  updateConfiguration({ scrollToNext: true });
});

greetingOptions.forEach((option) => {
  option.addEventListener('click', () => {
    setRadioSelection(greetingOptions, option);
    state.greeting = option.dataset.greeting;
    document.querySelector('#greeting-fields').hidden = state.greeting !== 'yes';
    updateConfiguration({ scrollToNext: true });
  });
});

document.querySelectorAll('[data-message]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelector('#greeting-text').value = button.dataset.message;
    updateSummary();
  });
});

document.querySelector('#recipient-name').addEventListener('input', updateSummary);
document.querySelector('#greeting-text').addEventListener('input', updateSummary);

document.querySelector('.buy').addEventListener('click', (event) => {
  const button = event.currentTarget;
  button.innerHTML = 'Конфигурация сохранена <span>✓</span>';
  button.style.background = '#187d2c';
});

updateConfiguration();
