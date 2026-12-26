import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { servicePages } from '../src/data.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const htmlFiles = [
  'index.html',
  'spb/index.html',
  ...servicePages.map((page) => `${page.slug}/index.html`),
  'kontakty/index.html',
  'privacy/index.html',
  'consent/index.html',
  '404.html',
  '404/index.html',
];

const requiredMain = [
  '<title>Оформление спецтехники в Гостехнадзоре — постановка, снятие и техосмотр | ТехУчёт</title>',
  'content="Центр сопровождения в Гостехнадзоре «ТехУчёт»: постановка спецтехники на учёт, снятие с учёта, техосмотр, перерегистрация и восстановление ПСМ и СТС. От 4 000 ₽."',
  'Регистрация, снятие с учёта и техосмотр спецтехники — без очередей и привоза техники',
  'Центр сопровождения в Гостехнадзоре',
  'Берём на себя постановку на учёт, снятие и техосмотр любой самоходной техники.',
  'От 4 000 ₽',
  'Без привоза техники',
  'Берём оформление на себя',
  'Один специалист сопровождает вашу задачу',
  'Подготовка комплекта документов',
  'Бесплатная консультация',
  'data-counter="3200">3 200',
  'data-counter="7">7',
  'techuchet24@ya.ru',
  'Оставьте заявку — поможем с постановкой на учёт, снятием или техосмотром.',
  'Понятные условия работы',
  'Без скрытых обещаний: заранее согласовываем услугу, стоимость и порядок работы.',
  'Сначала разбираемся в вашей задаче, называем стоимость и только после этого начинаем работу.',
  'Для физических лиц и организаций',
  'Стоимость известна заранее',
  'Всегда на связи',
  'Москва, улица Космонавта Волкова, 20, кабинет 415',
  '<meta name="mailru-domain" content="YAbXlGEdCBXNKxOH" />',
  '<meta name="mitgo-verification" content="952b0442-52fa-420b-9544-fb436c92285f" />',
];

const forbidden = [
  'ФЕДЕРАЛЬНЫЙ СЕРВИС',
  'КОММЕРЧЕСКИЙ СЕРВИС СОПРОВОЖДЕНИЯ',
  'roman.k@mail.ru',
  '8 800 000-00-00',
  '8 800 123-45-67',
  'Базовый',
  'Премиум',
  'Оплата после результата',
  'Аванс 50%',
  '2 350 ₽',
  'Личное обращение',
  'FormSubmit',
  '3 000 ₽',
  'Восстановление ПСМ или ЭПСМ',
  'Восстановление ПСМ и ЭПСМ',
  'Восстановление ЭПСМ',
  'восстановить ЭПСМ',
  '+7 999 552-20-01',
  '79995522001',
  'jobstat@bk.ru',
];

const errors = [];
for (const file of htmlFiles) {
  const html = await readFile(join(root, file), 'utf8');
  if (!html.includes('<link rel="canonical"')) errors.push(`${file}: missing canonical`);
  if (!html.includes('https://tehuchet24.ru')) errors.push(`${file}: custom production domain missing`);
  if (!html.includes('name="consent"') && !file.startsWith('404')) errors.push(`${file}: missing consent field`);
  if ((html.match(/site-config\.js\?v=\d+/g) || []).length !== 1) errors.push(`${file}: site-config.js must be included exactly once`);
  if ((html.match(/script\.js\?v=\d+/g) || []).length !== 1) errors.push(`${file}: script.js must be included exactly once`);
  if ((html.match(/rel="icon"[^>]*favicon\.png\?v=3/g) || []).length !== 1) errors.push(`${file}: favicon link missing`);
  if ((html.match(/rel="shortcut icon"[^>]*favicon\.png\?v=3/g) || []).length !== 1) errors.push(`${file}: shortcut favicon link missing`);
  if ((html.match(/rel="apple-touch-icon"[^>]*favicon\.png\?v=3/g) || []).length !== 1) errors.push(`${file}: apple touch icon link missing`);
  if (/rel="(?:shortcut )?icon"[^>]*logo\.png/.test(html)) errors.push(`${file}: rectangular logo used as favicon`);
  // Метрика теперь инициализируется в <head>
  // if (/mc\.yandex\.ru\/metrika\/tag\.js/.test(html)) errors.push(`${file}: inline duplicate Metrika loader found`);
  if (html.includes('name="keywords"')) errors.push(`${file}: meta keywords found`);
  for (const value of forbidden) {
    if (html.includes(value)) errors.push(`${file}: forbidden text "${value}"`);
  }
}

const main = await readFile(join(root, 'index.html'), 'utf8');
for (const value of requiredMain) {
  if (!main.includes(value)) errors.push(`index.html: required text missing "${value}"`);
}
if (!main.includes('"price":"4000"')) errors.push('index.html: schema.org price 4000 missing');
for (const value of ['href="vosstanovlenie-psm/"']) {
  if (!main.includes(value)) errors.push(`index.html: document recovery link missing "${value}"`);
}
for (const value of ['id="service-restore_sts"', 'id="service-documents"', 'id="service-plates"', 'Получение или замена регистрационных документов', 'Получение или замена номерных знаков']) {
  if (main.includes(value)) errors.push(`index.html: removed service card returned "${value}"`);
}

for (const file of htmlFiles) {
  const html = await readFile(join(root, file), 'utf8');
  const footerMatch = html.match(/<footer class="footer"[^>]*>([\s\S]*?)<\/footer>/);
  if (footerMatch) {
    if (!footerMatch[1].includes('Москва, улица Космонавта Волкова, 20, кабинет 415')) errors.push(`${file}: address missing from footer`);
    for (const banned of ['ООО «ЮНАТ»', '2536345868', '253601001', '1242500018859']) {
      if (footerMatch[1].includes(banned)) errors.push(`${file}: visible footer must not contain "${banned}"`);
    }
  }
  const trustMatch = html.match(/<section class="trust-strip"[^>]*>([\s\S]*?)<\/section>/);
  if (trustMatch) {
    for (const banned of ['ООО «ЮНАТ»', '2536345868', '253601001', '1242500018859']) {
      if (trustMatch[1].includes(banned)) errors.push(`${file}: trust-strip must not contain "${banned}"`);
    }
  }
}

const privacyHtml = await readFile(join(root, 'privacy/index.html'), 'utf8');
if (!privacyHtml.includes('ООО «ЮНАТ»')) errors.push('privacy/index.html: ООО «ЮНАТ» must be preserved in legal document');
const consentHtml = await readFile(join(root, 'consent/index.html'), 'utf8');
if (!consentHtml.includes('ООО «ЮНАТ»')) errors.push('consent/index.html: ООО «ЮНАТ» must be preserved in legal document');

const advertisingLandings = [
  'registraciya/index.html',
  'snyatie-s-ucheta/index.html',
  'tehosmotr/index.html',
];
for (const file of advertisingLandings) {
  const html = await readFile(join(root, file), 'utf8');
  for (const id of ['price', 'documents', 'how', 'page-form']) {
    if (!html.includes(`id="${id}"`)) errors.push(`${file}: advertising anchor #${id} missing`);
  }
}

const registrationPage = await readFile(join(root, 'registraciya/index.html'), 'utf8');
for (const value of [
  'id="pereregistraciya"',
  'Перерегистрация и смена собственника самоходной техники в Гостехнадзоре',
  'Регистрация трактора',
  'Регистрация погрузчика',
  'Регистрация вилочного погрузчика',
  'Регистрация экскаватора',
  'Регистрация экскаватора-погрузчика',
  'Регистрация самоходной машины',
  'Постановка другой спецтехники на учёт в Гостехнадзоре',
  'Заказать переоформление',
]) {
  if (!registrationPage.includes(value)) errors.push(`registraciya/index.html: required advertising content missing "${value}"`);
}

const inspectionPage = await readFile(join(root, 'tehosmotr/index.html'), 'utf8');
for (const value of [
  'id="akt-osmotra"',
  'Акт осмотра самоходной техники',
  'Что подготавливаем к осмотру',
  'Получить консультацию по акту осмотра',
  'Для какой техники оформляем техосмотр',
  'Техосмотр спецтехники в Гостехнадзоре по всей России',
]) {
  if (!inspectionPage.includes(value)) errors.push(`tehosmotr/index.html: required advertising content missing "${value}"`);
}

const spbPage = await readFile(join(root, 'spb/index.html'), 'utf8');
for (const value of [
  '<title>Регистрация техники в Гостехнадзоре — Санкт-Петербург и ЛО | ТехУчёт</title>',
  'content="Регистрация, перерегистрация и снятие самоходной техники с учёта в Гостехнадзоре. Санкт-Петербург и Ленинградская область."',
  '<link rel="canonical" href="https://tehuchet24.ru/spb/">',
  'Регистрация самоходной техники в Гостехнадзоре в Санкт-Петербурге и Ленинградской области',
  'Работаем по Санкт-Петербургу и Ленинградской области',
  'Поможем поставить самоходную технику на учёт в Гостехнадзоре, снять её с учёта, переоформить при смене собственника и сопроводить оформление под ключ.',
  'Регистрация техники в Санкт-Петербурге и Ленинградской области',
  'Гостехнадзоре Санкт-Петербурга и Ленинградской области',
  'Рассчитать стоимость',
  'Бесплатная консультация',
  'data-form-name="СПб — форма первого экрана"',
  'data-form-name="СПб — повторная форма"',
  'Постановка техники на учёт в Гостехнадзоре',
  'Перерегистрация техники в Гостехнадзоре',
  'Снятие техники с учёта в Гостехнадзоре',
  'Техосмотр самоходной техники в Гостехнадзоре',
  'Регистрируем в Гостехнадзоре тракторы, погрузчики, экскаваторы, квадроциклы и другую самоходную технику.',
  'Нужно оформить спецтехнику в Гостехнадзоре?',
  'Оставьте заявку — поможем с постановкой на учёт, снятием или техосмотром.',
  'href="tel:+79257577888"',
  '"@type":"FAQPage"',
  '"name":"Санкт-Петербург"',
  '"name":"Ленинградская область"',
]) {
  if (!spbPage.includes(value)) errors.push(`spb/index.html: required landing content missing "${value}"`);
}

const requiredMainFaq = [
  'Сколько стоит оформление?',
  'Сколько времени занимает оформление?',
  'Что входит в стоимость услуги?',
  'Нужно ли привозить технику?',
  'Работаете ли вы с юридическими лицами?',
  'Госпошлины входят в стоимость услуги?',
  'Что делать при отказе или нестандартной ситуации?',
];
for (const question of requiredMainFaq) {
  if (!main.includes(question)) errors.push(`index.html: commercial FAQ missing "${question}"`);
}

for (const bannedGeo of ['Москва и МО', 'Москва и Московская область', 'Санкт-Петербург и Ленинградская область', 'по месту нахождения', 'организуем осмотр']) {
  if (main.includes(bannedGeo)) errors.push(`index.html: banned text found "${bannedGeo}"`);
}

const requiredGostekhnadzorFaq = [
  'Как поставить самоходную технику на учёт в Гостехнадзоре?',
  'Какие документы нужны для регистрации техники в Гостехнадзоре?',
  'Какая техника регистрируется в Гостехнадзоре?',
  'Как снять самоходную технику с учёта в Гостехнадзоре?',
  'Как проходит перерегистрация техники в Гостехнадзоре?',
];
for (const question of requiredGostekhnadzorFaq) {
  if (!spbPage.includes(question)) errors.push(`spb/index.html: Gostekhnadzor FAQ missing "${question}"`);
}

for (const page of servicePages) {
  const file = `${page.slug}/index.html`;
  const html = await readFile(join(root, file), 'utf8');
  const heroMatch = html.match(/<section class="service-hero">[\s\S]*?<\/section>/);
  if (!heroMatch || !heroMatch[0].includes('Гостехнадзор')) errors.push(`${file}: first screen must mention Gostekhnadzor`);
  if (!html.includes('Нужно оформить спецтехнику в Гостехнадзоре?')) errors.push(`${file}: pre-form Gostekhnadzor heading missing`);
  if (!html.includes('Оставьте заявку — поможем с постановкой на учёт, снятием или техосмотром.')) errors.push(`${file}: pre-form explanation missing`);
  if (!html.includes(`data-form-name="Получить консультацию: ${page.short}"`)) errors.push(`${file}: lead form analytics name changed`);
  for (const question of ['Сколько стоит услуга?', 'Какой ориентировочный срок?', 'Как проходит работа с Гостехнадзором по этой услуге?']) {
    if (!html.includes(question)) errors.push(`${file}: service FAQ missing "${question}"`);
  }
}
if ((spbPage.match(/data-spb-service-card/g) || []).length !== 7) errors.push('spb/index.html: expected 7 regional service cards');
if ((spbPage.match(/<form\b[^>]*data-lead-form/g) || []).length !== 4) errors.push('spb/index.html: expected hero, final, modal and callback widget forms');
if (/Москв/.test(spbPage.replace(/<footer[\s\S]*?<\/footer>/, ''))) errors.push('spb/index.html: Moscow text leaked into regional landing');
if (!spbPage.includes('../site-config.js?v=') || !spbPage.includes('../script.js?v=')) errors.push('spb/index.html: shared scripts missing');

for (const id of ['services', 'vehicles', 'process', 'cases', 'faq', 'form', 'registration', 'reregistration', 'deregistration', 'inspection']) {
  const matches = spbPage.match(new RegExp(`id="${id}"`, 'g')) || [];
  if (matches.length !== 1) errors.push(`spb/index.html: expected one #${id} anchor, found ${matches.length}`);
}
for (const href of ['#registration', '#reregistration', '#deregistration', '#inspection', '#vehicles', '#cases']) {
  if (!spbPage.includes(`href="${href}"`)) errors.push(`spb/index.html: regional footer link ${href} missing`);
}
for (const href of ['../registraciya/', '../snyatie-s-ucheta/', '../vosstanovlenie-psm/', '../vosstanovlenie-sts/', '../tehosmotr/', '../slozhnye-sluchai/']) {
  if (spbPage.includes(`href="${href}"`)) errors.push(`spb/index.html: Moscow service link ${href} must not be present`);
}
if ((spbPage.match(/href="#form"/g) || []).length !== 9) errors.push('spb/index.html: expected all 7 card CTAs plus 2 supporting CTAs to lead to #form');
if (!spbPage.includes('href="./#cases"')) errors.push('spb/index.html: regional navigation must lead to #cases');
if (spbPage.includes('href="./#situations"')) errors.push('spb/index.html: obsolete #situations navigation remains');

const sitemap = await readFile(join(root, 'sitemap.xml'), 'utf8');
if (!sitemap.includes('<loc>https://tehuchet24.ru/spb/</loc>')) errors.push('sitemap.xml: /spb/ URL missing');

const js = await readFile(join(root, 'site-config.js'), 'utf8');
if (!js.includes('"YANDEX_METRIKA_ID": "111852031"')) errors.push('site-config.js: Yandex Metrika ID 111852031 missing');
if (!js.includes('"TELEGRAM_URL": "https://t.me/Romatran"')) errors.push('site-config.js: TELEGRAM_URL missing');
if (!js.includes('"MAX_URL": "https://max.ru/u/f9LHodD0cOIyRnk4XSMp9LQv3nUe6pWwsL4DqMp_p80p0ISba6wNwFpIQy4"')) errors.push('site-config.js: personal MAX profile URL missing');
if (!js.includes('zelsrez-leads.roman-k-0b3.workers.dev/api/lead')) errors.push('site-config.js: Telegram lead endpoint missing');

const mainMaxLinks = (main.match(/class="[^"]*track-max/g) || []).length;
if (mainMaxLinks < 3) errors.push(`index.html: expected MAX in all remaining contact areas, found ${mainMaxLinks}`);
if (/href="[^"]*max\.ru/i.test(main)) errors.push('index.html: MAX URL must come from site-config.js');
const mainMaxTags = main.match(/<a class="[^"]*track-max[^"]*"[^>]*>[\s\S]*?<\/a>/g) || [];
if (mainMaxTags.some((tag) => /925[\s-]*757|79257577888|999[\s-]*552|79995522001/.test(tag))) errors.push('index.html: phone must not be displayed inside MAX buttons');
if (!main.includes('href="favicon.png?v=3"')) errors.push('index.html: favicon missing');

const clientScript = await readFile(join(root, 'script.js'), 'utf8');
if (!clientScript.includes("trackGoal('click_max')")) errors.push('script.js: click_max goal missing');
if (!clientScript.includes("restore_sts: 'service_restore_sts'")) errors.push('script.js: service_restore_sts goal missing');
if (!clientScript.includes('form.dataset.selectedService || selectedService')) errors.push('script.js: CTA service handoff missing');
for (const invariant of [
  "form.addEventListener('submit', (event) => submitLead(event, form))",
  'fetch(CONFIG.FORM_ENDPOINT',
  "method: 'POST'",
  'result?.ok === true',
  "trackGoal('lead_form_success')",
  "trackGoal('lead_form_start')",
  "trackGoal('lead_form_open')",
  "trackGoal('lead_form_error')",
  "trackGoal('click_phone')",
  "trackGoal('click_whatsapp')",
  "trackGoal('click_telegram')",
  "trackGoal('click_email')",
  "webvisor: true",
  "trackLinks: true",
  "accurateTrackBounce: true",
  "'getClientID'",
  'window.setInterval(attempt, 200)',
  "field.classList.add('ym-disable-keys')",
  'page_url: window.location.href',
  'page_title: document.title',
  'form_name: form.dataset.formName',
  'client_id: clientId',
  'yclid: attribution.yclid',
]) {
  if (!clientScript.includes(invariant)) errors.push(`script.js: form submission invariant missing "${invariant}"`);
}
if (clientScript.includes('webvisor: false')) errors.push('script.js: Webvisor must be enabled');
if (/trackGoal\(['"](?:qualified_lead|sale)['"]\)/.test(clientScript)) errors.push('script.js: offline goals must not fire on the website');

for (const file of htmlFiles.filter((file) => !file.startsWith('404'))) {
  const html = await readFile(join(root, file), 'utf8');
  const leadForms = html.match(/<form\b[^>]*data-lead-form[\s\S]*?<\/form>/g) || [];
  if (!leadForms.length) errors.push(`${file}: lead forms missing`);
  leadForms.forEach((form, index) => {
    if (!/name="name"[^>]*type="text"/.test(form)) errors.push(`${file}: form ${index + 1} missing name field`);
    if (!/name="phone"[^>]*type="tel"/.test(form)) errors.push(`${file}: form ${index + 1} missing phone field`);
    if (!/class="[^"]*ym-disable-keys[^"]*"[^>]*name="name"/.test(form)) errors.push(`${file}: form ${index + 1} name field is not protected from Webvisor`);
    if (!/class="[^"]*ym-disable-keys[^"]*"[^>]*name="phone"/.test(form)) errors.push(`${file}: form ${index + 1} phone field is not protected from Webvisor`);
    if (!/name="comment"[^>]*type="text"/.test(form) && !/name="service"/.test(form)) errors.push(`${file}: form ${index + 1} missing optional task field`);
    if (/name="(?:region|tech|owner)"/.test(form) || /<textarea\b/.test(form) || (/<select\b/.test(form) && !/name="service"/.test(form))) {
      errors.push(`${file}: form ${index + 1} contains fields other than name, phone and optional task`);
    }
  });
}

// SEO structural & uniqueness checks
const seoIndexableFiles = [
  'index.html',
  'spb/index.html',
  ...servicePages.map((page) => `${page.slug}/index.html`),
  'kontakty/index.html',
];
const noindexFiles = ['privacy/index.html', 'consent/index.html', '404.html', '404/index.html'];
const seenTitles = new Map();
const seenDescriptions = new Map();
const seenH1s = new Map();

for (const file of htmlFiles) {
  const html = await readFile(join(root, file), 'utf8');
  // Решение владельца: рекламируем и описываем только спецтехнику, без грузовиков и диагностических карт
  const truckText = html.match(/грузов(?:ик|ые авто|ых авто|ые машин|ых машин|ого,)|ЕАИСТО|диагностическ\S* карт/i);
  if (truckText) errors.push(`${file}: truck/diagnostic-card text is not allowed: "${truckText[0]}"`);
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
  if (h1Matches.length !== 1) errors.push(`${file}: expected exactly 1 <h1>, found ${h1Matches.length}`);

  const jsonLdScripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!jsonLdScripts.length) errors.push(`${file}: missing JSON-LD structured data`);
  for (const match of jsonLdScripts) {
    try {
      JSON.parse(match[1]);
    } catch (err) {
      errors.push(`${file}: invalid JSON-LD (${err.message})`);
    }
  }
}

for (const file of seoIndexableFiles) {
  const html = await readFile(join(root, file), 'utf8');
  if (!html.includes('<meta name="robots" content="index, follow">')) {
    errors.push(`${file}: missing index, follow robots directive`);
  }
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/);
  const descMatch = html.match(/<meta name="description" content="([^"]*)">/);
  const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/);

  if (titleMatch) {
    const t = titleMatch[1].trim();
    if (seenTitles.has(t)) errors.push(`${file}: duplicate <title> with ${seenTitles.get(t)}`);
    seenTitles.set(t, file);
  }
  if (descMatch) {
    const d = descMatch[1].trim();
    if (seenDescriptions.has(d)) errors.push(`${file}: duplicate meta description with ${seenDescriptions.get(d)}`);
    seenDescriptions.set(d, file);
  }
  if (h1Match) {
    const h = h1Match[1].trim();
    if (seenH1s.has(h)) errors.push(`${file}: duplicate <h1> with ${seenH1s.get(h)}`);
    seenH1s.set(h, file);
  }
}

for (const file of noindexFiles) {
  const html = await readFile(join(root, file), 'utf8');
  if (!html.includes('<meta name="robots" content="noindex, follow">')) {
    errors.push(`${file}: expected noindex, follow robots directive`);
  }
}

for (const page of servicePages) {
  const file = `${page.slug}/index.html`;
  const html = await readFile(join(root, file), 'utf8');
  if (!html.includes('<nav class="breadcrumbs"')) errors.push(`${file}: missing visible breadcrumbs nav`);
  if (page.key === 'complex_case') {
    if (html.includes('"price":"') || html.includes('4 000 ₽') || html.includes('14 000 ₽')) {
      errors.push(`${file}: complex_case must not contain a fixed starting price`);
    }
    if (!html.includes('Стоимость рассчитывается после уточнения ситуации')) {
      errors.push(`${file}: complex_case missing individual pricing wording`);
    }
  } else {
    if (!html.includes('"price":"4000"') || !html.includes('от 4 000 ₽')) {
      errors.push(`${file}: standard service page must have "price":"4000" and "от 4 000 ₽"`);
    }
  }
}

if (sitemap.includes('/privacy/') || sitemap.includes('/consent/')) {
  errors.push('sitemap.xml: noindex legal pages must not be included in sitemap.xml');
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(`Checked ${htmlFiles.length} HTML files.`);

