const fabricOptions = [...document.querySelectorAll('.swatch')];
const plasticOptions = [...document.querySelectorAll('.plastic-swatch')];
const materialOptions = [...document.querySelectorAll('.material-option')];
const canvas = document.querySelector('#product-canvas');
const ctx = canvas.getContext('2d');
const thumb = document.querySelector('#thumb-image');
const chosenFabric = document.querySelector('#chosen-color');
const summaryFabric = document.querySelector('#summary-color');
const chosenPlastic = document.querySelector('#plastic-label');
const summaryPlastic = document.querySelector('#summary-plastic');
const summaryMaterial = document.querySelector('#summary-material');
const plasticSection = document.querySelector('.plastic-config');
const plasticSummaryRow = document.querySelector('#plastic-summary-row');
const colorChargeRow = document.querySelector('#color-charge-row');
const metalChargeRow = document.querySelector('#metal-charge-row');
const chosenMaterial = document.querySelector('#chosen-material');
const currentPrice = document.querySelector('#current-price');
const comparePrice = document.querySelector('#compare-price');
const discount = document.querySelector('#discount');
const summaryTotalPrice = document.querySelector('#summary-total-price');
const imageCache = new Map();
let fabricSrc = 'assets/fabric-dark-gray-v2.webp';
let plasticSrc = 'assets/plastic-graphite-v2.png';
let material = 'plastic';
let renderId = 0;
const priceText = (value) => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;

function updateConfiguration() {
  const isMetal = material === 'metal';
  const activePlastic = document.querySelector('.plastic-swatch.selected');
  plasticSrc = isMetal ? 'assets/plastic-metal-overlay-v1.png' : activePlastic.dataset.image;
  chosenMaterial.textContent = isMetal ? 'Металл' : 'Пластик';
  summaryMaterial.textContent = chosenMaterial.textContent;
  plasticSection.hidden = isMetal;
  plasticSummaryRow.hidden = isMetal;
  colorChargeRow.hidden = isMetal;
  metalChargeRow.hidden = !isMetal;
  const price = isMetal ? 34990 : 19990;
  currentPrice.textContent = priceText(price);
  summaryTotalPrice.textContent = priceText(price);
  comparePrice.hidden = isMetal;
  discount.hidden = isMetal;
  renderProduct();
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
    // Fabric-only assets are already cut out; the selected plastic fills the holes.
    ctx.drawImage(plastic, 0, 0, canvas.width, canvas.height);
    canvas.setAttribute('aria-label', `СберБум 2.0, ткань ${chosenFabric.textContent}, материал основания и крышки ${chosenMaterial.textContent}${material === 'plastic' ? `, пластик ${chosenPlastic.textContent}` : ''}`);
  } catch (error) {
    console.error('Не удалось загрузить изображение конфигуратора', error);
  }
}

fabricOptions.forEach((option) => {
  option.addEventListener('click', () => {
    fabricOptions.forEach((item) => {
      const active = item === option;
      item.classList.toggle('selected', active);
      item.setAttribute('aria-checked', String(active));
    });
    fabricSrc = option.dataset.image;
    chosenFabric.textContent = option.dataset.color;
    summaryFabric.textContent = option.dataset.color;
    thumb.src = option.dataset.thumb;
    updateConfiguration();
  });
});

materialOptions.forEach((option) => {
  option.addEventListener('click', () => {
    materialOptions.forEach((item) => {
      const active = item === option;
      item.classList.toggle('selected', active);
      item.setAttribute('aria-checked', String(active));
    });
    material = option.dataset.material;
    updateConfiguration();
  });
});

plasticOptions.forEach((option) => {
  option.addEventListener('click', () => {
    plasticOptions.forEach((item) => {
      const active = item === option;
      item.classList.toggle('selected', active);
      item.setAttribute('aria-checked', String(active));
    });
    chosenPlastic.textContent = option.dataset.color;
    summaryPlastic.textContent = option.dataset.color;
    updateConfiguration();
  });
});

renderProduct();

document.querySelector('.buy').addEventListener('click', (event) => {
  const button = event.currentTarget;
  button.innerHTML = 'Добавлено в прототип <span>✓</span>';
  button.style.background = '#187d2c';
  window.setTimeout(() => {
    button.innerHTML = 'Добавить в корзину <span>→</span>';
    button.style.background = '';
  }, 1600);
});
