const fabricOptions = [...document.querySelectorAll('.swatch')];
const plasticOptions = [...document.querySelectorAll('.plastic-swatch')];
const materialOptions = [...document.querySelectorAll('.material-option')];
const greetingOptions = [...document.querySelectorAll('[data-greeting]')];
const canvas = document.querySelector('#product-canvas');
const ctx = canvas.getContext('2d');
const giftSceneCanvas = document.querySelector('#gift-scene');
const giftSceneContext = giftSceneCanvas.getContext('2d');
const imageCache = new Map();
const basePrice = 19990;
const priceText = (value) => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;

const state = {
  fabric: null,
  material: null,
  plastic: null,
  gift: null,
  giftConfirmed: false,
  greeting: null
};

let fabricSrc = 'assets/fabric-dark-gray-v2.webp';
let plasticSrc = 'assets/plastic-bronze-v2.png';
let renderId = 0;
let giftSceneRenderId = 0;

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
  document.querySelector('#step-gift').hidden = !materialDone;
  document.querySelector('#step-greeting').hidden = !state.giftConfirmed;
  const isComplete = state.greeting !== null;
  document.querySelector('#summary-final').hidden = !isComplete;
  document.querySelector('#buy-button')?.toggleAttribute('hidden', !isComplete);
}

function updateSummary() {
  let total = basePrice;
  if (state.material === 'metal') total += 5000;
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
    const [fabric, plastic] = await Promise.all([loadImage(fabricSrc), loadImage(plasticSrc)]);
    if (currentRender !== renderId) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(fabric, 0, 0, canvas.width, canvas.height);
    ctx.drawImage(plastic, 0, 0, canvas.width, canvas.height);
    const fabricName = state.fabric?.dataset.color ?? 'не выбранная';
    const materialName = state.material === 'metal' ? 'из цинкового сплава' : 'пластиковые';
    const detailName = state.material === 'metal' ? 'матовая титановая дымка' : state.plastic?.dataset.color ?? 'тёмные';
    canvas.setAttribute('aria-label', `СберБум 2.0, ткань ${fabricName}, ${materialName} детали, ${detailName}`);
  } catch (error) {
    console.error('Не удалось загрузить изображение конфигуратора', error);
  }
}

async function renderGiftScene() {
  const currentRender = ++giftSceneRenderId;
  try {
    const source = await loadImage('assets/gift-scene.webp');
    if (currentRender !== giftSceneRenderId) return;
    giftSceneCanvas.width = source.naturalWidth;
    giftSceneCanvas.height = source.naturalHeight;
    giftSceneContext.drawImage(source, 0, 0);
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = giftSceneCanvas.width;
    maskCanvas.height = giftSceneCanvas.height;
    const maskContext = maskCanvas.getContext('2d');
    maskContext.beginPath();
    maskContext.moveTo(2380, 402);
    maskContext.bezierCurveTo(2440, 385, 2560, 382, 2700, 382);
    maskContext.bezierCurveTo(2850, 382, 2945, 392, 2990, 420);
    maskContext.bezierCurveTo(3030, 450, 3035, 535, 3035, 620);
    maskContext.bezierCurveTo(3035, 760, 3015, 900, 2980, 990);
    maskContext.bezierCurveTo(2940, 1070, 2860, 1110, 2740, 1125);
    maskContext.bezierCurveTo(2600, 1140, 2460, 1120, 2370, 1080);
    maskContext.bezierCurveTo(2280, 1040, 2235, 960, 2215, 870);
    maskContext.bezierCurveTo(2195, 760, 2195, 650, 2220, 550);
    maskContext.bezierCurveTo(2240, 465, 2290, 415, 2380, 402);
    maskContext.closePath();
    maskContext.fillStyle = '#fff';
    maskContext.fill();

    // The presentation card stands in front of the speaker; keep it in its original color.
    maskContext.globalCompositeOperation = 'destination-out';
    maskContext.beginPath();
    maskContext.moveTo(2510, 724);
    maskContext.lineTo(3065, 700);
    maskContext.lineTo(3072, 1210);
    maskContext.lineTo(2510, 1220);
    maskContext.closePath();
    maskContext.fill();

    const recolorBounds = { x: 2150, y: 300, width: 950, height: 900 };
    const pixels = giftSceneContext.getImageData(recolorBounds.x, recolorBounds.y, recolorBounds.width, recolorBounds.height);
    const maskPixels = maskContext.getImageData(recolorBounds.x, recolorBounds.y, recolorBounds.width, recolorBounds.height).data;
    const { data } = pixels;
    const colors = {
      light: [214, 208, 197],
      sand: [169, 156, 141],
      blue: [22, 71, 110],
      green: [18, 62, 53],
      dark: [56, 58, 59]
    };
    const target = colors[state.fabric?.dataset.fabric ?? 'dark'];
    let lumaTotal = 0;
    let maskedPixels = 0;
    for (let index = 0; index < maskPixels.length; index += 4) {
      const coverage = maskPixels[index + 3] / 255;
      if (coverage < 0.5) continue;
      const luma = data[index] * 0.299 + data[index + 1] * 0.587 + data[index + 2] * 0.114;
      lumaTotal += luma;
      maskedPixels += 1;
    }
    const fabricLuma = lumaTotal / Math.max(1, maskedPixels);

    for (let index = 0; index < maskPixels.length; index += 4) {
      const coverage = maskPixels[index + 3] / 255;
      if (coverage < 0.01) continue;
      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      const luma = red * 0.299 + green * 0.587 + blue * 0.114;
      const texture = Math.max(0.52, Math.min(1.38, 0.76 + 0.24 * (luma / fabricLuma)));
      const highlight = Math.max(0, Math.min(0.18, (luma - 165) / 360));
      const blend = coverage * 0.98;
      const recolored = [
        target[0] * texture * (1 - highlight) + red * highlight,
        target[1] * texture * (1 - highlight) + green * highlight,
        target[2] * texture * (1 - highlight) + blue * highlight
      ];
      data[index] = red * (1 - blend) + recolored[0] * blend;
      data[index + 1] = green * (1 - blend) + recolored[1] * blend;
      data[index + 2] = blue * (1 - blend) + recolored[2] * blend;
    }
    giftSceneContext.putImageData(pixels, recolorBounds.x, recolorBounds.y);
    giftSceneCanvas.setAttribute('aria-label', `СберБум 2.0, упаковка в цвет ткани «${state.fabric?.dataset.color ?? 'Тёмно-серый'}»`);
  } catch (error) {
    console.error('Не удалось обновить превью тканевой упаковки', error);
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
    if (giftToggle.checked) renderGiftScene();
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

const giftToggle = document.querySelector('#gift-toggle');
giftToggle.addEventListener('change', () => {
  state.gift = giftToggle.checked ? 'yes' : null;
  state.giftConfirmed = giftToggle.checked;
  document.querySelector('#gift-preview').hidden = !giftToggle.checked;
  document.querySelector('#continue-gift').hidden = giftToggle.checked;
  if (giftToggle.checked) renderGiftScene();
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
