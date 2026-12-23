const fs = require('fs');
const path = require('path');

const CSV_FILE = path.join(__dirname, 'warehouse.csv');
const OUTPUT_JSON_FILE = path.join(__dirname, 'src/app/core/data/products-data.json');

// EUR to UAH
async function getLiveEurRate() {
  try {
    const response = await fetch('https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?valcode=EUR&json');
    if (response.ok) {
      const data = await response.json();
      if (data && data[0] && data[0].rate) {
        const rate = parseFloat(data[0].rate);
        console.log(`Actual 1 EUR = ${rate.toFixed(2)} ₴ ${data[0].exchangedate}\n`);
        return rate;
      }
    }
  } catch (error) {
    console.warn(`Error with get actual currency of EUR to UAH (${error.message})\n`);
  }
  return 0;
}

function detectCategory(name) {
  const n = name.toLowerCase();

  if (n.includes('гальм') || n.includes('тормоз') || n.includes('колодк') || 
      n.includes('супорт') || n.includes('барабан') || n.includes('диск гальм')) {
    return 'Гальмівна система';
  }

  if (n.includes('амортизатор') || n.includes('важіль') || n.includes('ричаг') || 
      n.includes('сайлентблок') || n.includes('саленблок') || n.includes('с/блок') || 
      n.includes('опора') || n.includes('тяга') || n.includes('наконечник') || 
      n.includes('стабілізатор') || n.includes('стабилизатор') || n.includes('втулка') || 
      n.includes('пружин') || n.includes('шрус') || n.includes('шркш') || 
      n.includes('маточин') || n.includes('ступиц') || n.includes('кермов') || 
      n.includes('рулев') || n.includes('підшипник') || n.includes('подшипник') || n.includes('кульов')) {
    return 'Підвіска та рульове';
  }

  if (n.includes('фільтр') || n.includes('фильтр') || n.includes('свічк') || n.includes('свеча') || 
      n.includes('ремінь') || n.includes('ремень') || n.includes('пасик') || n.includes('ролик') || 
      n.includes('грм')) {
    return 'Запчастини для ТО';
  }

  if (n.includes('олив') || n.includes('мастил') || n.includes('масло') || n.includes('антифриз') || 
      n.includes('омивач') || n.includes('омиватель') || n.includes('герметик') || n.includes('концентрат') || 
      n.includes('рідин') || n.includes('жидкость') || n.includes('тосол') || n.includes('змазка') || 
      n.includes('wd-40') || n.includes('ws-40')) {
    return 'Оливи і автохімія';
  }

  if (n.includes('прокладк') || n.includes('клапан') || n.includes('помпа') || n.includes('насос водян') || 
      n.includes('колінвал') || n.includes('коленвал') || n.includes('поршн') || n.includes('вкладиш') || 
      n.includes('глушник') || n.includes('глушител') || n.includes('гофра') || n.includes('радіатор') || 
      n.includes('радиатор') || n.includes('термостат') || n.includes('патрубок') || n.includes('гбц') || 
      n.includes('стартер') || n.includes('генератор') || n.includes('котушка') || n.includes('катушка')) {
    return 'Двигун і система вихлопу';
  }

  if (n.includes('двірник') || n.includes('дворник') || n.includes('щітка') || n.includes('щетка') || 
      n.includes('лампа') || n.includes('ручка') || n.includes('трос') || n.includes('замок') || 
      n.includes('бризковик') || n.includes('бризговик') || n.includes('підкрилок') || n.includes('подкрылок') || 
      n.includes('підлокотник') || n.includes('чехол') || n.includes('чохол') || n.includes('дзеркал') || 
      n.includes('зеркал') || n.includes('фара') || n.includes('ліхтар') || n.includes('фонарь')) {
    return 'Кузов та салон';
  }

  return 'Автоаксесуари та інструменти';
}

// 3. Автоматичне визначення марки та моделі авто
function detectCompatibility(name) {
  const n = name.toLowerCase();
  const compat = [];

  // Geely
  if (n.includes('geely') || n.includes('джилі') || n.includes('джили') || 
      n.includes(' ck') || n.includes(' mk') || n.includes('ec7') || n.includes('ec8') || 
      n.includes('emgrand') || n.includes('gc6') || n.includes('ex7') || n.includes('x7')) {
    let model = 'Всі моделі';
    if (n.includes('ck')) model = 'CK / CK-2';
    else if (n.includes('mk')) model = 'MK / MK Cross';
    else if (n.includes('ec7') || n.includes('emgrand')) model = 'Emgrand EC7';
    else if (n.includes('gc6')) model = 'GC6';
    compat.push({ make: 'GEELY', model: model });
  }

  // Chery
  if (n.includes('chery') || n.includes('чері') || n.includes('чери') || 
      n.includes('amulet') || n.includes('амулет') || n.includes('tiggo') || n.includes('тіго') || 
      n.includes('elara') || n.includes('елара') || n.includes('eastar') || n.includes('істар') || 
      n.includes('qq') || n.includes('kimo') || n.includes('кімо') || n.includes('jaggi') || 
      n.includes('джаггі') || n.includes('forza') || n.includes('форза') || n.includes('m11') || 
      n.includes('a11') || n.includes('a13') || n.includes('a15') || n.includes('a21') || n.includes('b11')) {
    let model = 'Всі моделі';
    if (n.includes('amulet') || n.includes('амулет') || n.includes('a11') || n.includes('a15')) model = 'Amulet (A15)';
    else if (n.includes('tiggo') || n.includes('тіго') || n.includes('t11')) model = 'Tiggo (T11 / FL)';
    else if (n.includes('elara') || n.includes('елара') || n.includes('a21')) model = 'Elara (A21)';
    else if (n.includes('eastar') || n.includes('b11')) model = 'Eastar';
    else if (n.includes('qq') || n.includes('s11')) model = 'QQ (S11)';
    else if (n.includes('kimo') || n.includes('s12')) model = 'Kimo';
    else if (n.includes('jaggi') || n.includes('s21')) model = 'Jaggi';
    compat.push({ make: 'CHERY', model: model });
  }

  // Great Wall / Haval
  if (n.includes('great wall') || n.includes('greatwall') || n.includes('hover') || 
      n.includes('ховер') || n.includes('safe') || n.includes('сейф') || n.includes('wingle') || 
      n.includes('вингл') || n.includes('haval') || n.includes('хавал')) {
    let model = 'Всі моделі';
    if (n.includes('h3')) model = 'Hover H3';
    else if (n.includes('h5')) model = 'Hover H5';
    else if (n.includes('safe') || n.includes('сейф')) model = 'Safe';
    compat.push({ make: 'GREAT WALL', model: model });
  }

  // BYD
  if (n.includes('byd') || n.includes(' бід') || n.includes(' f3') || n.includes(' f0') || n.includes(' s6')) {
    let model = n.includes('f0') ? 'F0' : 'F3';
    compat.push({ make: 'BYD', model: model });
  }

  // Daewoo / Chevrolet
  if (n.includes('lanos') || n.includes('ланос') || n.includes('sens') || n.includes('сенс') || 
      n.includes('matiz') || n.includes('матиз') || n.includes('nexia') || n.includes('нексия') || 
      n.includes('daewoo') || n.includes('деу') || n.includes('дэу') || n.includes('aveo') || n.includes('lacetti')) {
    let model = 'Lanos';
    if (n.includes('sens') || n.includes('сенс')) model = 'Sens';
    else if (n.includes('matiz') || n.includes('матиз')) model = 'Matiz';
    else if (n.includes('nexia') || n.includes('нексия')) model = 'Nexia';
    compat.push({ make: 'DAEWOO', model: model });
  }

  // Lifan
  if (n.includes('lifan') || n.includes('ліфан') || n.includes('лифан')) {
    compat.push({ make: 'LIFAN', model: '520 / 620' });
  }

  // MG
  if (n.includes('mg 550') || n.includes('mg 6') || n.includes('mg350') || n.includes('mg5')) {
    compat.push({ make: 'MG', model: 'MG 350 / 550 / 6' });
  }

  return compat;
}

// 4. Парсер рядка CSV із роздільником ";" та врахуванням лапок
function parseSemicolonCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ';' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

// 5. Очищення рядків від зайвих лапок
function cleanQuotes(str) {
  if (!str) return '';
  return str.replace(/^"+|"+$/g, '').trim();
}

// 6. Головний процес обробки
async function run() {
  if (!fs.existsSync(CSV_FILE)) {
    console.error(` Помилка: Файл ${CSV_FILE} не знайдено! Переконайтеся, що файл називається warehouse.csv`);
    return;
  }

  const eurRate = await getLiveEurRate();

  // Зчитуємо CSV та видаляємо UTF-8 BOM, якщо він є
  let csvContent = fs.readFileSync(CSV_FILE, 'utf-8');
  if (csvContent.charCodeAt(0) === 0xFEFF) {
    csvContent = csvContent.slice(1);
  }

  const lines = csvContent.split(/\r?\n/).filter(l => l.trim().length > 0);
  console.log(`Прочитано рядків з файлу: ${lines.length}`);

  const products = [];
  let idCounter = 1;

  for (let i = 1; i < lines.length; i++) {
    const cols = parseSemicolonCSVLine(lines[i]);
    if (cols.length < 10) continue;

    const brand = cleanQuotes(cols[1]) || 'AFTERMARKET';
    const articul = cleanQuotes(cols[2]);
    const name = cleanQuotes(cols[3])
    .replace(/\t+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

    if (!articul || !name) continue;

    // Читаємо тільки стару ціну
    let priceRaw = cleanQuotes(cols[5] || '0');
    priceRaw = priceRaw.replace(/\s+/g, '').replace(',', '.');

    const priceNum = parseFloat(priceRaw) || 0;

    const currency = cleanQuotes(cols[6] || 'UAH').toUpperCase();
    const quantity = parseInt(cleanQuotes(cols[9])) || 0;

    // Конвертація EUR -> UAH за актуальним курсом НБУ
    let priceUah = priceNum;
    if (currency === 'EUR') {
      priceUah = Math.round(priceNum * eurRate);
    } else {
      priceUah = Math.round(priceNum);
    }

    if (priceUah <= 0) priceUah = 999999;

    const category = detectCategory(name);
    const compatibility = detectCompatibility(name);

    products.push({
      id: idCounter++,
      name: name,
      code: articul,
      brand: brand.toUpperCase(),
      price: priceUah,
      stock: quantity > 0,
      category: category,
      compatibility: compatibility
    });
  }

  // Зберігаємо результат
  const outputDir = path.dirname(OUTPUT_JSON_FILE);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(OUTPUT_JSON_FILE, JSON.stringify(products, null, 2), 'utf-8');

  console.log('============================================');
  console.log(` УСПІХ! Базу автозапчастин оновлено!`);
  console.log(`- Оброблено та імпортовано деталей: ${products.length}`);
  console.log(`- Курс перерахунку EUR: ${eurRate.toFixed(4)} ₴`);
  console.log(`- Файл збережено в: ${OUTPUT_JSON_FILE}`);
  console.log('============================================');
}

run();