import {
  site,
  spbSite,
  services,
  serviceOptions,
  problems,
  processSteps,
  cases,
  faq,
  mainFaq,
  spbLanding,
} from './data.mjs';

const jsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

function head({ title, description, canonical, prefix = '', schemas = [], robots = 'index, follow' }) {
  return `
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="${robots}">
  <meta name="theme-color" content="#17324D">
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:locale" content="ru_RU">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${site.brand}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${site.baseUrl}/og.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${site.baseUrl}/og.png">
  <title>${title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="icon" type="image/png" href="${prefix}favicon.png?v=3">
  <link rel="shortcut icon" type="image/png" href="${prefix}favicon.png?v=3">
  <link rel="apple-touch-icon" href="${prefix}favicon.png?v=3">
  <link rel="preload" href="${prefix}style.css?v=14" as="style">
  <link rel="stylesheet" href="${prefix}style.css?v=14">
  <script type="text/javascript">
    (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
    m[i].l=1*new Date();
    for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
    k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
    (window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
    ym(111852031, "init", {
      clickmap:true,
      trackLinks:true,
      accurateTrackBounce:true,
      webvisor:true
    });
  </script>
  <noscript><div><img src="https://mc.yandex.ru/watch/111852031" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
  <script src="${prefix}site-config.js?v=13"></script>
  <script src="${prefix}antifraud-sensor.js?v=3" data-counter="111852031" defer></script>
  <script src="${prefix}script.js?v=16" defer></script>
  <script src="${prefix}analytics-tracker.js?v=1" defer></script>
  ${schemas.map((schema) => `<script type="application/ld+json">${jsonLd(schema)}</script>`).join('\n  ')}`;
}

function organizationSchema({ includeAddress = true } = {}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.company,
    alternateName: site.brand,
    url: `${site.baseUrl}/`,
    logo: `${site.baseUrl}/logo.png`,
    telephone: site.phone,
    email: site.email,
    sameAs: [site.whatsapp, site.telegram],
    identifier: [
      { '@type': 'PropertyValue', name: 'ИНН', value: site.inn },
      { '@type': 'PropertyValue', name: 'КПП', value: site.kpp },
      { '@type': 'PropertyValue', name: 'ОГРН', value: site.ogrn },
    ],
    areaServed: { '@type': 'Country', name: 'Россия' },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '08:00',
      closes: '19:00',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: site.phone,
      email: site.email,
      contactType: 'customer service',
      areaServed: 'RU',
      availableLanguage: 'Russian',
    },
  };
  if (includeAddress) {
    schema.address = {
      '@type': 'PostalAddress',
      streetAddress: 'улица Космонавта Волкова, 20, кабинет 415',
      addressLocality: 'Москва',
      addressCountry: 'RU',
    };
  }
  return schema;
}

function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.brand,
    alternateName: 'ТехУчёт — центр сопровождения в Гостехнадзоре',
    url: `${site.baseUrl}/`,
  };
}

function faqSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

function serviceSchema({ name, description, url, areaServed = null, includePrice = true }) {
  const offers = includePrice
    ? {
        '@type': 'Offer',
        priceCurrency: 'RUB',
        price: '4000',
        description: 'Стоимость от 4 000 ₽. Точная стоимость определяется после уточнения задачи.',
      }
    : {
        '@type': 'Offer',
        priceCurrency: 'RUB',
        description: 'Стоимость рассчитывается после уточнения ситуации.',
      };
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url,
    provider: { '@type': 'Organization', name: site.company, alternateName: site.brand, url: `${site.baseUrl}/` },
    areaServed: areaServed || [
      { '@type': 'City', name: 'Москва' },
      { '@type': 'AdministrativeArea', name: 'Московская область' },
      { '@type': 'Country', name: 'Россия' },
    ],
    offers,
  };
}


function mainOfferBenefits() {
  return `<ul class="offer-benefits" id="price">
    <li class="offer-benefits__item offer-benefits__item--accent"><strong>Без привоза техники</strong></li>
    <li class="offer-benefits__item"><span>Оформление под ключ</span></li>
    <li class="offer-benefits__item offer-benefits__item--price">
      <strong class="price-value">от 4 000 ₽</strong>
      <span class="price-caption">Стоимость услуг</span>
    </li>
    <li class="offer-benefits__item"><span>По договору</span></li>
    <li class="offer-benefits__item offer-benefits__item--full"><span>Для физических и юридических лиц</span></li>
  </ul>`;
}

function mainHeroActions() {
  return `<div class="hero__actions offer-actions">
    <button class="btn btn--primary" type="button" data-modal-open data-select-service="Консультация" data-lead-intent="order">Узнать стоимость</button>
    <a class="btn btn--outline track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener">Написать в WhatsApp</a>
  </div>`;
}

function takeCareBlock() {
  return `<section class="section section--alt take-care-section" id="care">
    <div class="container">
      <div class="section-heading section-heading--left">
        <h2>Берём оформление на себя</h2>
      </div>
      <div class="take-care-grid">
        <article class="take-care-card">
          <div class="take-care-card__icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </div>
          <h3>Один специалист сопровождает вашу задачу</h3>
          <p>От первого обращения до завершения оформления.</p>
        </article>
        <article class="take-care-card">
          <div class="take-care-card__icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          </div>
          <h3>Подготовка комплекта документов</h3>
          <p>Проверяем документы, готовим заявления и сопровождаем процедуру.</p>
        </article>
        <article class="take-care-card">
          <div class="take-care-card__icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          </div>
          <h3>По договору</h3>
          <p>Фиксируем услугу и условия сотрудничества.</p>
        </article>
        <article class="take-care-card">
          <div class="take-care-card__icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/></svg>
          </div>
          <h3>Для компаний и владельцев техники</h3>
          <p>Безналичный расчёт и закрывающие документы для организаций.</p>
        </article>
      </div>
      <div class="take-care-trust">
        <span>По договору</span>
        <span class="take-care-trust__dot" aria-hidden="true">·</span>
        <span>Безналичный расчёт</span>
        <span class="take-care-trust__dot" aria-hidden="true">·</span>
        <span>Закрывающие документы</span>
        <span class="take-care-trust__dot" aria-hidden="true">·</span>
        <span>Для физических лиц и организаций</span>
        <span class="take-care-trust__dot" aria-hidden="true">·</span>
        <span>Сопровождение до результата</span>
      </div>
    </div>
  </section>`;
}

function workConditionsBlock() {
  const conditions = [
    {
      title: 'Работаем по договору',
      desc: 'До начала работы согласовываем услугу и условия сотрудничества.',
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    },
    {
      title: 'Стоимость известна заранее',
      desc: 'Перед началом работы сообщаем стоимость сопровождения по вашей задаче.',
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    },
    {
      title: 'Один специалист ведёт задачу',
      desc: 'Вы знаете, с кем связаться и на каком этапе находится оформление.',
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    },
    {
      title: 'Безналичный расчёт',
      desc: 'Работаем с физическими лицами и организациями.',
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
    },
    {
      title: 'Закрывающие документы',
      desc: 'После оказания услуги предоставляем необходимые документы по расчёту.',
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
    },
    {
      title: 'Всегда на связи',
      desc: 'По ходу работы можно уточнить статус задачи у специалиста.',
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    },
  ];

  return `<section class="section conditions-section" id="conditions">
    <div class="container">
      <div class="section-heading">
        <h2>Понятные условия работы</h2>
        <p>Без скрытых обещаний: заранее согласовываем услугу, стоимость и порядок работы.</p>
      </div>
      <div class="conditions-grid">
        ${conditions.map((item) => `<article class="conditions-card">
          <div class="conditions-card__icon" aria-hidden="true">
            ${item.icon}
          </div>
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
        </article>`).join('')}
      </div>
      <div class="conditions-note">
        <p>Сначала разбираемся в вашей задаче, называем стоимость и только после этого начинаем работу.</p>
      </div>
      <div class="conditions-actions">
        <button class="btn btn--primary" type="button" data-modal-open data-select-service="Консультация" data-lead-intent="order">Узнать стоимость</button>
        <a class="btn btn--outline track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener">Написать в WhatsApp</a>
      </div>
    </div>
  </section>`;
}

function offerBenefits(term = '3–5', region = '', priceText = 'от 4 000 ₽') {
  const regionItem = region ? `<li class="offer-benefits__item"><span>${region}</span></li>` : '';
  return `<ul class="offer-benefits" id="price"><li class="offer-benefits__item offer-benefits__item--price"><strong class="price-value">${priceText}</strong><span class="price-caption">Стоимость услуг</span></li><li class="offer-benefits__item offer-benefits__item--term"><strong class="price-value">${term} рабочих дней</strong><span class="price-caption">Ориентировочный срок</span></li><li class="offer-benefits__item"><span>По договору</span></li>${regionItem}<li class="offer-benefits__item"><span>Для физлиц и организаций</span></li><li class="offer-benefits__item offer-benefits__item--full"><span>Сопровождение оформления в Гостехнадзоре под ключ</span></li></ul>`;
}

function offerActions(service = 'Консультация', event = '') {
  return `<div class="hero__actions offer-actions"><button class="btn btn--primary" type="button" data-modal-open data-select-service="${service}" data-lead-intent="order" data-service-event="${event}">Заказать услугу</button><button class="btn btn--outline" type="button" data-modal-open data-select-service="${service}" data-lead-intent="consultation" data-service-event="${event}">Бесплатная консультация</button><a class="offer-whatsapp track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener">WhatsApp ↗</a></div>`;
}

function b2bBlock() {
  return `<section class="section b2b-section" id="b2b">
    <div class="container">
      <div class="b2b-card">
        <div class="b2b-card__content">
          <h2>Для юридических лиц и парков спецтехники</h2>
          <p class="b2b-card__desc">Работаем по договору с компаниями и владельцами парков техники по всей России. Безналичный расчёт, закрывающие документы, постановка и снятие нескольких единиц техники.</p>
          <p class="b2b-card__note">Несколько единиц техники? Рассчитаем стоимость сопровождения.</p>
        </div>
        <div class="b2b-card__action">
          <button class="btn btn--primary" type="button" data-modal-open data-select-service="Регистрация спецтехники" data-lead-intent="order">Получить расчёт</button>
        </div>
      </div>
    </div>
  </section>`;
}

function advantageBlock() {
  return `<section class="section section--highlight advantage-section" id="no-transport">
    <div class="container">
      <div class="advantage-strip">
        <div class="advantage-strip__content">
          <h2>Без привоза техники</h2>
          <p class="advantage-strip__desc">Помогаем оформить регистрационные действия без привоза техники на осмотр. Берём все этапы сопровождения в Гостехнадзоре на себя.</p>
        </div>
        <div class="advantage-strip__action">
          <button class="btn btn--primary" type="button" data-modal-open data-select-service="Консультация" data-lead-intent="consultation">Узнать подробнее</button>
        </div>
      </div>
    </div>
  </section>`;
}

function trustBlock() {
  return `<section class="trust-strip"><div class="container"><h2>Работаем по договору</h2><ul><li>Работаем с физлицами и организациями</li><li>Бесплатная первичная консультация</li><li>Берём оформление в Гостехнадзоре на себя</li></ul></div></section>`;
}

function pravaMainSection() {
  return `<section class="section section--alt" id="prava">
    <div class="container">
      <div class="section-heading section-heading--left">
        <h2>Права на спецтехнику и авто: замена, дубликат и обучение</h2>
        <p>Помогаем обновить права с истёкшим сроком действия, получить дубликат утерянного удостоверения, а также пройти обучение, подготовку и сдать экзамены на спецтехнику и автомобиль.</p>
      </div>
      <div class="problem-grid">
        <article class="problem-card">
          <h3><a class="nav-card__title-link" href="prava/">Обновление и замена просроченных прав</a></h3>
          <p>Если срок действия прав закончился или изменились личные данные — поможем быстро обновить удостоверение тракториста-машиниста и заново получить действующие права.</p>
          <a class="text-link" href="prava/" data-select-service="Замена и обновление прав">Обновить права →</a>
        </article>
        <article class="problem-card">
          <h3><a class="nav-card__title-link" href="prava/">Восстановление прав (получение дубликата)</a></h3>
          <p>Удостоверение утеряно, похищено или пришло в негодность? Проверим ситуацию, подготовим пакет документов и сопроводим получение официального дубликата в Гостехнадзоре.</p>
          <a class="text-link" href="prava/" data-select-service="Восстановление прав (дубликат)">Получить дубликат →</a>
        </article>
        <article class="problem-card">
          <h3><a class="nav-card__title-link" href="prava/#obuchenie">Обучение на права: спецтехника и авто</a></h3>
          <p>Занимаемся обучением, подготовкой и сопровождением сдачи экзаменов на права на спецтехнику (категории AI–AIV, B, C, D, E, F) и на права на автомобиль через лицензированные учебные центры.</p>
          <a class="text-link" href="prava/#obuchenie" data-select-service="Обучение на права (спецтехника и авто)">Узнать про обучение →</a>
        </article>
      </div>
      <div class="conditions-actions" style="margin-top: 28px; justify-content: flex-start;">
        <a class="btn btn--primary" href="prava/">Подробнее о правах и обучении →</a>
        <button class="btn btn--outline" type="button" data-modal-open data-select-service="Права на спецтехнику и обучение" data-lead-intent="consultation">Получить консультацию по правам</button>
      </div>
    </div>
  </section>
  <section class="section" id="diagnostika-gruzovye">
    <div class="container">
      <div class="section-heading section-heading--left">
        <h2>Техосмотр и диагностические карты для грузовых автомобилей</h2>
        <p>Оформляем технический осмотр и официальные диагностические карты (ЕАИСТО) для грузового, коммерческого и легкового автотранспорта — для постановки на учёт, работы на линии и ОСАГО.</p>
      </div>
      <div class="problem-grid">
        <article class="problem-card">
          <h3><a class="nav-card__title-link" href="tehosmotr/#diagnostika-avto">Грузовые автомобили и тягачи</a></h3>
          <p>Диагностические карты для малотоннажных и тяжёлых грузовиков (категории N1, N2, N3), самосвалов, седельных тягачей, бортовых машин, фургонов и прицепов.</p>
          <a class="text-link" href="tehosmotr/#diagnostika-avto" data-select-service="Диагностическая карта для грузового авто">Подробнее по грузовым авто →</a>
        </article>
        <article class="problem-card">
          <h3><a class="nav-card__title-link" href="tehosmotr/#diagnostika-avto">Для регистрации в ГИБДД и ОСАГО</a></h3>
          <p>Официальное внесение диагностической карты в систему ЕАИСТО для постановки на учёт, перерегистрации при смене владельца, оформления страховки и путевых листов.</p>
          <a class="text-link" href="tehosmotr/#diagnostika-avto" data-select-service="Техосмотр и диагностическая карта">Оформить диагностическую карту →</a>
        </article>
        <article class="problem-card">
          <h3><a class="nav-card__title-link" href="tehosmotr/">Для частных владельцев и автопарков</a></h3>
          <p>Работаем как с одной единицей транспорта, так и с корпоративными парками грузовых машин и спецтехники по договору с закрывающими документами.</p>
          <a class="text-link" href="#lead-form" data-modal-open data-select-service="Техосмотр и диагностическая карта (грузовые авто)" data-lead-intent="order">Рассчитать стоимость →</a>
        </article>
      </div>
    </div>
  </section>`;
}

function serviceNavigation() {
  const allServices = [
    {
      title: 'Регистрация спецтехники',
      desc: 'Оформление постановки самоходной техники на учёт в Гостехнадзоре. Сопровождение под ключ до получения СТС и номеров.',
      meta: '<strong>от 4 000 ₽</strong> · 3–5 рабочих дней',
      service: 'Постановка на учёт',
      event: 'registration',
      url: 'registraciya/',
      linkText: 'Постановка на учёт →',
    },
    {
      title: 'Снятие спецтехники с учёта',
      desc: 'Сопровождение снятия самоходной техники с регистрационного учёта в Гостехнадзоре при продаже, смене владельца или утилизации.',
      meta: '<strong>от 4 000 ₽</strong> · 2–5 рабочих дней',
      service: 'Снятие с учёта',
      event: 'deregistration',
      url: 'snyatie-s-ucheta/',
      linkText: 'Снять с учёта →',
    },
    {
      title: 'Перерегистрация спецтехники',
      desc: 'Внесение изменений в регистрационные данные Гостехнадзора при смене собственника, договора лизинга или реквизитов.',
      meta: '<strong>от 4 000 ₽</strong> · 3–5 рабочих дней',
      service: 'Внесение изменений',
      event: 'registration',
      url: 'registraciya/#pereregistraciya',
      linkText: 'Переоформление →',
    },
    {
      title: 'Техосмотр и диагностические карты',
      desc: 'Техосмотр спецтехники в Гостехнадзоре без привоза техники, а также оформление техосмотра и диагностических карт для грузовых и легковых авто.',
      meta: '<strong>от 4 000 ₽</strong> · Спецтехника и грузовые авто',
      service: 'Технический осмотр',
      event: 'inspection',
      url: 'tehosmotr/',
      linkText: 'Пройти техосмотр →',
    },
    {
      title: 'Права на спецтехнику и авто',
      desc: 'Замена просроченных прав, получение дубликата при утере, а также обучение, подготовка и сдача экзаменов на спецтехнику и автомобиль.',
      meta: '<strong>от 4 000 ₽</strong> · Замена, дубликат, обучение',
      service: 'Права и обучение (спецтехника / авто)',
      event: 'prava',
      url: 'prava/',
      linkText: 'Права и обучение →',
    },
    {
      title: 'Восстановление ПСМ и СТС',
      desc: 'Помогаем получить дубликат ПСМ или оформить <a class="text-link" href="vosstanovlenie-sts/">восстановление СТС</a> в Гостехнадзоре при утрате либо повреждении.',
      meta: '<strong>от 4 000 ₽</strong> · 3–5 рабочих дней',
      service: 'Восстановление ПСМ и СТС',
      event: 'restore_psm',
      url: 'vosstanovlenie-psm/',
      linkText: 'Восстановление ПСМ →',
    },
  ];

  return `<section class="service-navigation" id="services">
    <div class="container">
      <div class="section-heading">
        <h2>Все услуги по оформлению спецтехники в Гостехнадзоре</h2>
        <p>Берём оформление на себя: готовим документы, сопровождаем регистрационные процедуры и доводим до результата.</p>
      </div>
      <div class="service-navigation__grid service-navigation__grid--main">
        ${allServices.map((item) => `<article class="nav-card nav-card--article">
          <h3 class="nav-card__title"><a class="nav-card__title-link" href="${item.url}">${item.title}</a></h3>
          <span class="nav-card__desc">${item.desc}</span>
          <div class="nav-card__footer">
            <span class="nav-card__meta">${item.meta}</span>
            <a class="nav-card__more" href="${item.url}">${item.linkText}</a>
          </div>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}

function commercialDetails(page) {
  if (page.key === 'registration') {
    return `<section class="section section--alt" id="owners">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Какую технику можно поставить на учёт в Гостехнадзоре</h2>
          <p>Регистрируем самоходную технику всех категорий для физических лиц, индивидуальных предпринимателей и юридических лиц (включая технику в лизинге и парки машин).</p>
        </div>
        <div class="problem-grid">
          <article class="problem-card">
            <h3>Тракторы и сельхозтехника</h3>
            <p>Постановка на учёт колёсных и гусеничных тракторов (МТЗ, Беларус, John Deere, Кировец и др.), комбайнов и прицепного оборудования по бумажному ПСМ или электронному ЭПСМ.</p>
          </article>
          <article class="problem-card">
            <h3>Вилочные, фронтальные и мини-погрузчики</h3>
            <p>Регистрация складских электро- и автопогрузчиков мощностью свыше 4 кВт, фронтальных, телескопических и мини-погрузчиков (Bobcat, Toyota, LiuGong, XCMG).</p>
          </article>
          <article class="problem-card">
            <h3>Экскаваторы и экскаваторы-погрузчики</h3>
            <p>Оформление в Гостехнадзоре колёсных и гусеничных экскаваторов, экскаваторов-погрузчиков (JCB 3CX/4CX, CAT, Komatsu, Terex) для строительных компаний и частных владельцев.</p>
          </article>
          <article class="problem-card">
            <h3>Квадроциклы, мотовездеходы и снегоходы</h3>
            <p>Регистрация внедорожной мототехники (категории AI и AII) при покупке новой техники в салоне, ввозе из-за рубежа или переоформлении с рук по договору купли-продажи.</p>
          </article>
          <article class="problem-card">
            <h3>Дорожно-строительная и коммунальная техника</h3>
            <p>Постановка на учёт катков, асфальтоукладчиков, автогрейдеров, бульдозеров, буровых установок и коммунальных уборочных машин.</p>
          </article>
          <article class="problem-card">
            <h3>Регистрация для юридических лиц и ИП</h3>
            <p>Работаем по официальному договору с безналичной оплатой и предоставлением закрывающих документов. Помогаем сформировать комплект документов и зарегистрировать как одну единицу, так и весь парк спецтехники.</p>
          </article>
        </div>
      </div>
    </section>`;
  }

  if (page.key === 'deregistration') {
    return `<section class="section section--alt">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Продажа, смена собственника и утилизация спецтехники</h2>
          <p>Порядок снятия самоходной машины с учёта в Гостехнадзоре и итоговый документ зависят от причины обращения:</p>
        </div>
        <div class="problem-grid">
          <article class="problem-card">
            <h3>Продажа техники и смена собственника</h3>
            <p>Перед передачей трактора, погрузчика или экскаватора покупателю прежний владелец снимает машину с учёта. Гостехнадзор вносит отметку в ПСМ (или ЭПСМ), после чего возможна <a class="text-link" href="../registraciya/#pereregistraciya">перерегистрация на нового собственника</a>.</p>
          </article>
          <article class="problem-card">
            <h3>Списание и утилизация</h3>
            <p>Если техника физически изношена и не подлежит восстановлению, оформляется снятие с учёта в связи с утилизацией. Сдаются СТС и госномер, выдаётся документ об утилизации, и ФНС прекращает начисление транспортного налога.</p>
          </article>
          <article class="problem-card">
            <h3>Выкуп из лизинга или смена региона</h3>
            <p>При завершении договора лизинга и переходе спецтехники на баланс лизингополучателя, а также при переезде собственника в другой субъект РФ проводим снятие с учёта по договору.</p>
          </article>
        </div>
      </div>
    </section>`;
  }

  if (page.key === 'inspection') {
    return `<section class="section section--alt">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Для какой техники и автотранспорта оформляем техосмотр</h2>
          <p>Помогаем пройти технический осмотр как для самоходной спецтехники в Гостехнадзоре, так и для грузовых и легковых автомобилей (оформление диагностических карт ЕАИСТО):</p>
        </div>
        <div class="problem-grid">
          <article class="problem-card">
            <h3>Тракторы, погрузчики и спецтехника</h3>
            <p>Ежегодный технический осмотр колёсных и гусеничных тракторов, складских вилочных и фронтальных погрузчиков, экскаваторов и дорожно-строительных машин с получением свидетельства ТО или <a class="text-link" href="#akt-osmotra">акта осмотра</a>.</p>
          </article>
          <article class="problem-card">
            <h3>Грузовые и легковые автомобили</h3>
            <p>Оформление официальных <a class="text-link" href="#diagnostika-avto">диагностических карт (ЕАИСТО)</a> для грузовых автомобилей (категории N1, N2, N3), тягачей, самосвалов, фургонов, прицепов и легкового автотранспорта для ГИБДД и ОСАГО.</p>
          </article>
          <article class="problem-card">
            <h3>Для автопарков юридических лиц и ИП</h3>
            <p>Сопровождаем плановый техосмотр и оформление диагностических карт для строительных, логистических, складских и коммунальных предприятий по договору и безналичному расчёту.</p>
          </article>
        </div>
      </div>
    </section>`;
  }

  if (page.key === 'restore_psm') {
    return `<section class="section section--alt">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>В каких случаях оформляется дубликат ПСМ и как проходит процедура</h2>
          <p>Паспорт самоходной машины (ПСМ) — основной правоустанавливающий и технический документ. Без него невозможны ни продажа, ни постановка спецтехники на учёт в Гостехнадзоре.</p>
        </div>
        <div class="problem-grid">
          <article class="problem-card">
            <h3>Утеря или хищение бумажного ПСМ</h3>
            <p>Готовим заявление, письменное объяснение обстоятельств утраты и комплект документов о праве собственности для получения официального дубликата ПСМ в подразделении Гостехнадзора.</p>
          </article>
          <article class="problem-card">
            <h3>Износ бланка или отсутствие свободных полей</h3>
            <p>Если бумажный ПСМ повреждён, выцвел, надорван либо в нём закончились графы для записи нового владельца, старый бланк сдаётся в Гостехнадзор в обмен на новый дубликат.</p>
          </article>
          <article class="problem-card">
            <h3>Отличие от восстановления СТС</h3>
            <p>Если оригинал ПСМ сохранён у вас на руках, а потеряна только ламинированная карточка учёта, дубликат ПСМ не нужен — достаточно оформить <a class="text-link" href="../vosstanovlenie-sts/">восстановление свидетельства о регистрации (СТС)</a>.</p>
          </article>
        </div>
      </div>
    </section>`;
  }

  if (page.key === 'restore_sts') {
    return `<section class="section section--alt">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Чем восстановление СТС отличается от восстановления ПСМ</h2>
          <p>Свидетельство о регистрации самоходной машины (СТС) подтверждает, что спецтехника состоит на государственном учёте и допущена к работе.</p>
        </div>
        <div class="problem-grid">
          <article class="problem-card">
            <h3>Когда нужен дубликат СТС</h3>
            <p>Карточка СТС постоянно находится у механизатора или водителя и чаще всего теряется или приходит в негодность на объекте. При наличии оригинала ПСМ (или ЭПСМ) дубликат СТС оформляется в Гостехнадзоре за 3–5 рабочих дней.</p>
          </article>
          <article class="problem-card">
            <h3>Замена СТС при смене данных собственника</h3>
            <p>Новое свидетельство о регистрации также выдаётся при переименовании юридического лица, смене адреса регистрации собственника или внесении изменений в конструкцию машины.</p>
          </article>
          <article class="problem-card">
            <h3>Если утеряны и СТС, и ПСМ</h3>
            <p>Когда утрачены оба документа одновременно, сначала выполняется <a class="text-link" href="../vosstanovlenie-psm/">восстановление дубликата ПСМ в Гостехнадзоре</a>, и одновременно с ним выдаётся новое СТС.</p>
          </article>
        </div>
      </div>
    </section>`;
  }

  if (page.key === 'prava') {
    return `<section class="section section--alt" id="prava-services">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Услуги по правам: замена, дубликат и обучение под ключ</h2>
          <p>Помогаем разобраться с документами, сроками и обращением в Гостехнадзор: обновление просроченных прав, получение дубликата при утере, а также обучение и сдача экзаменов на спецтехнику и автомобиль.</p>
        </div>
        <div class="problem-grid">
          <article class="problem-card">
            <h3>Замена и обновление прав</h3>
            <p>Подходит, если закончился срок действия удостоверения тракториста-машиниста, изменились личные данные или нужно актуализировать документы. Проверим пакет бумаг, подскажем по медсправке и поможем заново получить действующие права.</p>
            <a class="text-link" href="#page-form" data-modal-open data-select-service="Замена и обновление прав на спецтехнику" data-lead-intent="order">Оставить заявку на замену →</a>
          </article>
          <article class="problem-card">
            <h3>Восстановление прав (получение дубликата)</h3>
            <p>Подходит, если удостоверение утеряно, украдено, испорчено или требуется восстановить документы после перерыва. Проверим исходную ситуацию, подскажем список документов и сопроводим получение дубликата в Гостехнадзоре.</p>
            <a class="text-link" href="#page-form" data-modal-open data-select-service="Восстановление прав (получение дубликата)" data-lead-intent="order">Получить дубликат прав →</a>
          </article>
          <article class="problem-card">
            <h3>Обучение и экзамены: спецтехника и авто</h3>
            <p>Занимаемся обучением на права на спецтехнику (тракторы, погрузчики, экскаваторы, квадроциклы — категории AI–AIV, B, C, D, E, F) и на права на автомобиль. Подберём лицензированную учебную организацию, организуем подготовку и сопроводим сдачу экзаменов.</p>
            <a class="text-link" href="#page-form" data-modal-open data-select-service="Обучение на права (спецтехнику и авто)" data-lead-intent="order">Узнать условия обучения →</a>
          </article>
        </div>
      </div>
    </section>`;
  }

  if (page.key === 'complex_case') {
    return `<section class="section section--alt">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Типичные причины отказа Гостехнадзора и порядок решения</h2>
          <p>Даже при наличии самой техники инспекция отказывает в приёме документов, если нарушены формальные требования к цепочке переходов права собственности или оформлению ПСМ.</p>
        </div>
        <div class="problem-grid">
          <article class="problem-card">
            <h3>Разрыв цепочки договоров купли-продажи</h3>
            <p>Если спецтехника перепродавалась через нескольких владельцев без промежуточной постановки на учёт, восстанавливаем и выверяем полный комплект договоров и актов приёма-передачи до последнего собственника.</p>
          </article>
          <article class="problem-card">
            <h3>Техника не снята с учёта прежним владельцем</h3>
            <p>Помогаем урегулировать вопрос со старой регистрацией и провести <a class="text-link" href="../snyatie-s-ucheta/">снятие спецтехники с прежнего учёта</a> для последующего оформления на нового покупателя.</p>
          </article>
          <article class="problem-card">
            <h3>Ошибки в ПСМ, ЭПСМ и договорах</h3>
            <p>Устраняем неточности в номерах рамы, двигателя или коробки передач, отсутствующие печати в бумажном ПСМ или незавершённую передачу прав собственника в системе ЭПСМ.</p>
          </article>
        </div>
      </div>
    </section>`;
  }

  return '';
}

function maxContactContent() {
  return 'MAX';
}

function quickContacts({ modifier = '', includePhone = true } = {}) {
  const className = ['quick-contacts', modifier].filter(Boolean).join(' ');
  const phoneLink = includePhone ? `<a class="quick-contact quick-contact--phone track-phone" href="${site.phoneHref}">Позвонить</a>` : '';
  return `<div class="${className}" aria-label="Быстрые контакты">${phoneLink}
    <a class="quick-contact quick-contact--whatsapp track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
    <a class="quick-contact quick-contact--telegram track-telegram" href="${site.telegram}" target="_blank" rel="noopener">Telegram</a>
    <a class="quick-contact quick-contact--max track-max is-disabled" aria-label="MAX" aria-disabled="true" title="Ссылка на MAX будет добавлена после её получения">${maxContactContent()}</a>
  </div>`;
}

function header(prefix = '', sectionBase = null, { homeHref = null, situationsId = 'situations', isRegional = false, showPrava = null } = {}) {
  const home = homeHref || prefix || './';
  const sections = sectionBase || home;
  const displayPrava = showPrava !== null ? showPrava : !isRegional;
  return `<header class="header" id="header">
    <div class="container header__inner">
      <a class="logo" href="${home}" aria-label="ТехУчёт — главная">
        <img class="logo__img" src="${prefix}logo-dark.png?v=2" width="932" height="268" alt="ТехУчёт — Гостехнадзор">
        <span class="logo__tagline">${isRegional ? "Санкт-Петербург, ЛО и вся Россия" : "Москва, МО и по всей России"}</span>
      </a>
      <nav class="nav" aria-label="Основная навигация">
        <a href="${sections}#services">Услуги</a>
        ${displayPrava ? `<a href="${prefix}prava/">Права и обучение</a>` : ''}
        <a href="${sections}#${situationsId}">Сложные ситуации</a>
        <a href="${sections}#process">Как работаем</a>
        <a href="${sections}#faq">Вопросы</a>
        <a href="${prefix}kontakty/">Контакты</a>
      </nav>
      <div class="header__actions">
        <a class="header__phone track-phone" href="${site.phoneHref}">${site.phone}</a>
        <a class="quick-contact quick-contact--whatsapp track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
        <button class="btn btn--small btn--outline" type="button" data-modal-open>Бесплатная консультация</button>
      </div>
      <button class="menu-button" type="button" aria-label="Открыть меню" aria-controls="mobile-menu" aria-expanded="false" data-menu-button>
        <span></span><span></span><span></span>
      </button>
    </div>
    <div class="mobile-menu" id="mobile-menu" hidden data-mobile-menu>
      <div class="container">
        <nav aria-label="Мобильная навигация">
          <a href="${sections}#services">Услуги</a>
          ${displayPrava ? `<a href="${prefix}prava/">Права и обучение</a>` : ''}
          <a href="${sections}#${situationsId}">Сложные ситуации</a>
          <a href="${sections}#process">Как работаем</a>
          <a href="${sections}#faq">Вопросы</a>
          <a href="${prefix}kontakty/">Контакты</a>
        </nav>
        <div class="mobile-menu__contacts">
          <div class="mobile-menu__phone-wrap">
            <a class="mobile-menu__phone track-phone" href="${site.phoneHref}">${site.phone}</a>
            <span class="mobile-menu__hours">${site.hours}</span>
          </div>
          <div class="mobile-menu__messengers" aria-label="Мессенджеры">
            <a class="quick-contact quick-contact--whatsapp track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
            <a class="quick-contact quick-contact--telegram track-telegram" href="${site.telegram}" target="_blank" rel="noopener">Telegram</a>
            <a class="quick-contact quick-contact--max track-max is-disabled" aria-label="MAX" aria-disabled="true" title="Ссылка на MAX будет добавлена после её получения">${maxContactContent()}</a>
          </div>
          <div class="mobile-menu__info">
            <a class="mobile-menu__email track-email" href="${site.emailHref}">${site.email}</a>
            ${isRegional ? '' : `<p class="mobile-menu__address">${site.address}</p>`}
          </div>
          <div class="mobile-menu__action">
            <button class="btn btn--primary btn--full" type="button" data-modal-open>Бесплатная консультация</button>
          </div>
        </div>
      </div>
    </div>
  </header>`;
}

function consentField(id, prefix = '') {
  return `<label class="consent" for="${id}">
    <input id="${id}" name="consent" type="checkbox" required>
    <span>Даю <a href="${prefix}consent/" target="_blank">согласие на обработку персональных данных</a> ООО «ЮНАТ». С <a href="${prefix}privacy/" target="_blank">Политикой конфиденциальности</a> ознакомлен.</span>
  </label>`;
}

function honeypot() {
  return '';
}

function serviceSelect(id, selected = '') {
  return `<label class="field" for="${id}">
    <span>Услуга *</span>
    <select id="${id}" name="service" required>
      <option value="">Выберите услугу</option>
      ${serviceOptions.map((option) => `<option value="${option}"${option === selected ? ' selected' : ''}>${option}</option>`).join('')}
    </select>
  </label>`;
}

function regionSelect(id) {
  return `<label class="field" for="${id}">
    <span>Регион *</span>
    <select id="${id}" name="region" required data-region-select>
      <option value="">Выберите регион</option>
    </select>
  </label>`;
}

function formStatus() {
  return '<p class="form-status" role="status" aria-live="polite" data-form-status></p>';
}

function simpleContactFields(id) {
  return `<div class="form-grid">
    <label class="field" for="${id}-name"><span>Имя *</span><input class="ym-disable-keys" id="${id}-name" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться" required></label>
    <label class="field" for="${id}-phone"><span>Телефон *</span><input class="ym-disable-keys" id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" required></label>
  </div><label class="field" for="${id}-comment"><span>Что нужно сделать / вид техники</span><input class="ym-disable-keys" id="${id}-comment" name="comment" type="text" maxlength="1000" placeholder="Например, поставить погрузчик на учёт"></label>`;
}

function simpleHeroForm() {
  return `<form class="form-card hero-form" id="hero-lead" data-lead-form data-form-name="Форма первого экрана" novalidate>
    ${honeypot()}
    <div class="form-card__header">
      <p class="hero-form__eyebrow">Узнать условия и стоимость</p>
    </div>
    <div class="form-grid">
      <label class="field" for="hero-name"><span>Имя *</span><input class="ym-disable-keys" id="hero-name" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться" required></label>
      <label class="field" for="hero-phone"><span>Телефон *</span><input class="ym-disable-keys" id="hero-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" required></label>
    </div>
    <label class="field" for="hero-service"><span>Что нужно сделать</span>
      <select id="hero-service" name="service">
        <option value="">Выберите услугу</option>
        <option value="Постановка на учёт">Постановка на учёт</option>
        <option value="Снятие с учёта">Снятие с учёта</option>
        <option value="Техосмотр / Диагностическая карта">Техосмотр / Диагностическая карта</option>
        <option value="Права и обучение (спецтехника / авто)">Права и обучение (спецтехника / авто)</option>
        <option value="Консультация">Консультация</option>
      </select>
    </label>
    ${consentField('hero-consent')}
    <button class="btn btn--primary btn--full" type="submit">Узнать условия и стоимость</button>
    <button class="btn btn--outline btn--full hero-form__consultation" type="button" data-modal-open data-select-service="Консультация" data-lead-intent="consultation">Бесплатная консультация</button>
    ${formStatus()}
  </form>`;
}

function simpleFinalForm({ id = 'main-lead', prefix = '', title = 'Нужно оформить спецтехнику в Гостехнадзоре?', subtitle = 'Оставьте заявку — поможем с постановкой на учёт, снятием или техосмотром.', formName = 'Оформление спецтехники в Гостехнадзоре' } = {}) {
  return `<form class="form-card lead-form" id="${id}" data-lead-form data-form-name="${formName}" novalidate>
    ${honeypot()}
    <div class="form-card__header"><h2>${title}</h2><p>${subtitle}</p></div>
    ${simpleContactFields(id)}
    ${consentField(`${id}-consent`, prefix)}
    <button class="btn btn--primary btn--full" type="submit">Заказать услугу</button>
    <div class="lead-form__secondary-actions" style="display:flex;gap:10px;margin-top:10px;">
      <button class="btn btn--outline" type="button" data-modal-open data-select-service="Консультация" data-lead-intent="consultation" style="flex:1;">Бесплатная консультация</button>
      <a class="btn btn--outline track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener" style="flex:1;text-align:center;">WhatsApp</a>
    </div>
    ${formStatus()}
  </form>`;
}

function simpleCallbackModal(prefix = '') {
  return `<div class="modal" id="callback-modal" hidden data-modal>
    <div class="modal__backdrop" data-modal-close></div>
    <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="callback-title">
      <button class="icon-button modal__close" type="button" aria-label="Закрыть окно" data-modal-close>×</button>
      <div class="modal__discount-banner" data-modal-discount hidden>
        <div class="modal__discount-info">
          <span class="modal__discount-eyebrow">Спецпредложение при заказе с сайта</span>
          <span class="modal__discount-note">Закрепим скидку за вашим номером телефона</span>
        </div>
        <span class="modal__discount-badge">−10%</span>
      </div>
      <h2 id="callback-title">Бесплатная консультация</h2>
      <p data-modal-description>Есть вопрос по постановке, снятию или техосмотру? Оставьте номер — специалист свяжется с вами.</p>
      <form data-lead-form data-form-name="Обратный звонок" novalidate>
        ${honeypot()}
        <div class="form-grid">
          <label class="field" for="callback-name"><span>Имя</span><input class="ym-disable-keys" id="callback-name" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться"></label>
          <label class="field" for="callback-phone"><span>Телефон *</span><input class="ym-disable-keys" id="callback-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" required></label>
        </div>
        <label class="field" for="callback-service"><span>Что нужно сделать</span>
          <select id="callback-service" name="service">
            <option value="Консультация" selected>Консультация</option>
            <option value="Постановка на учёт">Постановка на учёт</option>
            <option value="Снятие с учёта">Снятие с учёта</option>
            <option value="Техосмотр / Диагностическая карта">Техосмотр / Диагностическая карта</option>
            <option value="Права и обучение (спецтехника / авто)">Права и обучение (спецтехника / авто)</option>
          </select>
        </label>
        ${consentField('callback-consent', prefix)}
        <button class="btn btn--primary btn--full" type="submit">Получить консультацию</button>
        ${formStatus()}
      </form>
    </div>
  </div>`;
}

function heroForm() {
  const heroOptions = [
    'Постановка на учёт',
    'Снятие с учёта',
    'Восстановление ПСМ',
    'Восстановление СТС',
    'Технический осмотр',
    'Внесение изменений',
    'Отказ или сложная ситуация',
    'Другое',
  ];
  return `<form class="form-card hero-form" id="hero-lead" data-lead-form data-form-name="Форма первого экрана" novalidate>
    ${honeypot()}
    <div class="form-card__header">
      <h2>Уточните задачу</h2>
      <span data-step-label>Шаг 1 из 2</span>
    </div>
    <fieldset class="form-step" data-hero-step="1">
      <legend>Какая услуга требуется?</legend>
      <div class="choice-grid">
        ${heroOptions.map((option) => `<label class="choice"><input type="radio" name="service" value="${option}" required><span>${option}</span></label>`).join('')}
      </div>
      <label class="field" for="hero-phone"><span>Телефон *</span><input id="hero-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" required></label>
      <button class="btn btn--primary btn--full" type="button" data-hero-next>Получить расчёт стоимости</button>
      <p class="field-error" data-step-error role="alert"></p>
    </fieldset>
    <fieldset class="form-step" data-hero-step="2" hidden>
      <legend>Осталось немного</legend>
      ${regionSelect('hero-region')}
      <label class="field" for="hero-tech"><span>Вид техники</span><input id="hero-tech" name="tech" type="text" placeholder="Например, трактор МТЗ-82"></label>
      <label class="field" for="hero-owner"><span>Тип собственника</span><select id="hero-owner" name="owner"><option value="">Выберите вариант</option><option>Физическое лицо</option><option>ИП</option><option>Организация</option></select></label>
      <label class="field" for="hero-comment"><span>Комментарий</span><textarea id="hero-comment" name="comment" rows="3" placeholder="Коротко опишите задачу (необязательно)"></textarea></label>
      ${consentField('hero-consent')}
      <div class="form-actions"><button class="btn btn--text" type="button" data-hero-back>Назад</button><button class="btn btn--primary" type="submit">Бесплатная консультация</button></div>
      ${formStatus()}
    </fieldset>
  </form>`;
}

function finalForm({ id = 'main-lead', selected = '', prefix = '', title = 'Получите консультацию по оформлению техники' } = {}) {
  return `<form class="form-card lead-form" id="${id}" data-lead-form data-form-name="${title}" novalidate>
    ${honeypot()}
    <div class="form-card__header"><h2>${title}</h2><p>Специалист уточнит задачу и назовёт точную стоимость сопровождения.</p></div>
    <div class="form-grid">
      <label class="field" for="${id}-name"><span>Имя</span><input id="${id}-name" name="name" type="text" autocomplete="name" placeholder="Необязательно"></label>
      <label class="field" for="${id}-phone"><span>Телефон *</span><input id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" required></label>
      ${regionSelect(`${id}-region`)}
      ${serviceSelect(`${id}-service`, selected)}
    </div>
    <label class="field" for="${id}-comment"><span>Комментарий</span><textarea id="${id}-comment" name="comment" rows="4" placeholder="Опишите задачу (необязательно)"></textarea></label>
    ${consentField(`${id}-consent`, prefix)}
    <button class="btn btn--primary btn--full" type="submit">Бесплатная консультация</button>
    ${formStatus()}
  </form>`;
}

function callbackModal(prefix = '') {
  return `<div class="modal" id="callback-modal" hidden data-modal>
    <div class="modal__backdrop" data-modal-close></div>
    <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="callback-title">
      <button class="icon-button modal__close" type="button" aria-label="Закрыть окно" data-modal-close>×</button>
      <h2 id="callback-title">Бесплатная консультация</h2>
      <p>Оставьте номер и регион — специалист свяжется с вами в рабочее время.</p>
      <form data-lead-form data-form-name="Обратный звонок" novalidate>
        ${honeypot()}
        <input type="hidden" name="service" value="Обратный звонок">
        <label class="field"><span>Имя</span><input name="name" type="text" autocomplete="name" placeholder="Необязательно"></label>
        <label class="field"><span>Телефон *</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" required></label>
        ${regionSelect('callback-region')}
        ${consentField('callback-consent', prefix)}
        <button class="btn btn--primary btn--full" type="submit">Бесплатная консультация</button>
        ${formStatus()}
      </form>
    </div>
  </div>`;
}

function callbackWidget(prefix = '') {
  const whatsappBase = site.whatsapp;
  const whatsappDefault = `${whatsappBase}?text=%D0%97%D0%B4%D1%80%D0%B0%D0%B2%D1%81%D1%82%D0%B2%D1%83%D0%B9%D1%82%D0%B5!%20%D0%98%D0%BD%D1%82%D0%B5%D1%80%D0%B5%D1%81%D1%83%D0%B5%D1%82%20%D0%BE%D1%84%D0%BE%D1%80%D0%BC%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5%20%D1%81%D0%BF%D0%B5%D1%86%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B8%20%D0%B2%20%D0%93%D0%BE%D1%81%D1%82%D0%B5%D1%85%D0%BD%D0%B0%D0%B4%D0%B7%D0%BE%D1%80%D0%B5.`;

  return `<div class="chat-widget" id="chat-widget" aria-live="polite">
    <div class="chat-widget__backdrop" data-chat-backdrop aria-hidden="true"></div>

    <!-- Collapsed Launcher -->
    <div class="chat-widget__launcher" data-chat-launcher>
      <button class="chat-widget__launcher-btn" type="button" aria-label="Открыть чат со специалистом ТехУчёт" data-chat-open>
        <span class="chat-widget__launcher-icon-wrap" aria-hidden="true">
          <img class="chat-widget__avatar-img" src="${prefix}assets/images/roman-consultant.jpg" alt="Специалист Роман" width="38" height="38">
          <span class="chat-widget__pulse-dot"></span>
        </span>
        <span class="chat-widget__launcher-text">
          <span class="chat-widget__launcher-title">Специалист Роман</span>
          <span class="chat-widget__launcher-sub">Отвечу на ваши вопросы</span>
        </span>
      </button>
      <button class="chat-widget__launcher-dismiss" type="button" aria-label="Скрыть" data-chat-dismiss title="Скрыть на эту сессию">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>

    <!-- Chat Window -->
    <div class="chat-widget__window" id="chat-widget-window" role="dialog" aria-modal="true" aria-labelledby="chat-widget-header-title" data-chat-window>
      
      <!-- Window Header -->
      <div class="chat-widget__header">
        <div class="chat-widget__profile">
          <div class="chat-widget__avatar" aria-hidden="true">
            <img class="chat-widget__avatar-img" src="${prefix}assets/images/roman-consultant.jpg" alt="Специалист Роман" width="40" height="40">
            <span class="chat-widget__status-dot" aria-label="В сети"></span>
          </div>
          <div class="chat-widget__info">
            <strong class="chat-widget__title" id="chat-widget-header-title">Специалист Роман</strong>
            <span class="chat-widget__sub"><span class="chat-widget__status-dot-inline"></span> Отвечу на ваши вопросы</span>
          </div>
        </div>
        <div class="chat-widget__controls">
          <button class="chat-widget__ctrl-btn" type="button" aria-label="Свернуть чат" data-chat-minimize title="Свернуть">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </button>
          <button class="chat-widget__ctrl-btn" type="button" aria-label="Закрыть чат" data-chat-dismiss title="Скрыть на эту сессию">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      </div>

      <!-- Window Body (Scrollable Messages Area) -->
      <div class="chat-widget__body" data-chat-body>
        <!-- Injected Message Bubbles -->
        <div class="chat-widget__messages" data-chat-messages></div>

        <!-- Typing Indicator -->
        <div class="chat-typing" data-chat-typing hidden>
          <div class="chat-typing__avatar" aria-hidden="true">
            <img class="chat-widget__avatar-img" src="${prefix}assets/images/roman-consultant.jpg" alt="" width="24" height="24">
          </div>
          <div class="chat-typing__bubble">
            <span class="chat-typing__dots"><span></span><span></span><span></span></span>
            <span class="chat-typing__label">Роман печатает…</span>
          </div>
        </div>

        <!-- Quick Replies Area -->
        <div class="chat-replies" data-chat-quick-replies hidden></div>

        <!-- In-Chat Callback Form Box -->
        <div class="chat-form-box" data-chat-form-box hidden>
          <form class="chat-form" data-lead-form data-form-name="Chat callback widget" novalidate>
            <input type="hidden" name="service" value="Консультация по спецтехнике">
            <input type="hidden" name="comment" value="Заказ обратного звонка из чата">

            <div class="chat-form__heading">Оставьте номер телефона</div>
            <p class="chat-form__desc">Специалист ТехУчёт свяжется с вами и ответит на все вопросы.</p>

            <label class="field chat-form__field" for="chat-phone">
              <span>Телефон *</span>
              <input class="ym-disable-keys" id="chat-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" required>
            </label>

            <label class="field chat-form__field" for="chat-name">
              <span>Имя (необязательно)</span>
              <input class="ym-disable-keys" id="chat-name" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться">
            </label>

            <label class="consent chat-form__consent" for="chat-consent">
              <input id="chat-consent" name="consent" type="checkbox" required>
              <span>Даю <a href="${prefix}consent/" target="_blank" rel="noopener">согласие на обработку данных</a> ООО «ЮНАТ». С <a href="${prefix}privacy/" target="_blank" rel="noopener">Политикой конфиденциальности</a> ознакомлен.</span>
            </label>

            <button class="btn btn--primary btn--full chat-form__submit-btn" type="submit">
              Заказать звонок
            </button>

            <button class="chat-form__back-btn" type="button" data-chat-back>
              ← Вернуться к диалогу
            </button>

            <p class="form-status" role="status" aria-live="polite" data-form-status></p>
          </form>
        </div>

        <!-- In-Chat Success Box -->
        <div class="chat-success" data-chat-success hidden>
          <div class="chat-success__icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
          <h4>Спасибо! Заявка отправлена</h4>
          <p>Специалист ТехУчёт свяжется с вами в рабочее время (ежедневно с 08:00 до 19:00).</p>
          <a class="btn btn--outline btn--full chat-success__wa-btn track-whatsapp" data-chat-wa-success href="${whatsappDefault}" target="_blank" rel="noopener">
            Написать в WhatsApp
          </a>
        </div>
      </div>

      <!-- Window Footer (Input Bar) -->
      <div class="chat-widget__footer">
        <div class="chat-widget__input-form" data-chat-input-form>
          <input class="chat-widget__input" type="text" placeholder="Введите ваш вопрос…" aria-label="Сообщение" data-chat-input autocomplete="off">
          <button class="chat-widget__send-btn" type="button" aria-label="Отправить вопрос" title="Отправить" data-chat-send>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </div>
      </div>

    </div>
  </div>`;
}

function mobileBar(href = '#lead-form') {
  return '';
}

function footer(prefix = '', { homeHref = null, serviceLinks = null, address = site.address, description = 'Сопровождение регистрационных действий со спецтехникой в Гостехнадзоре в Москве, МО и по всей России.' } = {}) {
  const home = homeHref || prefix || './';
  const links = serviceLinks || [
    [`${prefix}registraciya/`, 'Постановка на учёт'],
    [`${prefix}snyatie-s-ucheta/`, 'Снятие с учёта'],
    [`${prefix}vosstanovlenie-psm/`, 'Восстановление ПСМ'],
    [`${prefix}vosstanovlenie-sts/`, 'Восстановление СТС'],
    [`${prefix}tehosmotr/`, 'Техосмотр'],
    [`${prefix}slozhnye-sluchai/`, 'Сложные случаи'],
    [`${prefix}prava/`, 'Права и обучение'],
  ];
  return `<footer class="footer" id="contacts">
    <div class="container footer__grid">
      <div class="footer__col footer__brand">
        <a class="logo" href="${home}" aria-label="${site.brand} — главная">
          <img class="logo__img" src="${prefix}logo.png?v=2" width="932" height="268" alt="${site.brand} — Гостехнадзор">
        </a>
        <p>${description}</p>
      </div>
      <div class="footer__col footer__services">
        <h2>Услуги</h2>
        <nav class="footer__nav" aria-label="Услуги в футере">
          ${links.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}
        </nav>
      </div>
      <div class="footer__col footer__contacts">
        <h2>Контакты</h2>
        <div class="footer__contacts-list">
          <a class="footer__phone track-phone" href="${site.phoneHref}">${site.phone}</a>
          <a class="track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
          <a class="track-telegram" href="${site.telegram}" target="_blank" rel="noopener">Telegram</a>
          <a class="footer-max track-max is-disabled" aria-label="MAX" aria-disabled="true" title="Ссылка на MAX будет добавлена после её получения">${maxContactContent()}</a>
          <a class="track-email" href="${site.emailHref}">${site.email}</a>
          <span class="footer__hours">${site.hours}</span>
        </div>
      </div>
      <div class="footer__col footer__address">
        <h2>Адрес</h2>
        <div class="footer__address-content">
          <p class="footer__address-text">${address}</p>
        </div>
      </div>
    </div>
    <div class="container footer__bottom">
      <div class="footer__copy">
        <span>© <span data-current-year>${new Date().getFullYear()}</span> ${site.brand}</span>
      </div>
      <div class="footer__bottom-links">
        <a href="${prefix}privacy/">Политика конфиденциальности</a>
        <a href="${prefix}consent/">Согласие на обработку данных</a>
        <a class="footer__credit" href="https://voltrena.ru" target="_blank" rel="noopener noreferrer">Создание и продвижение: voltrena.ru</a>
      </div>
    </div>
  </footer>`;
}

function faqBlock(items = faq) {
  return `<div class="faq-list">${items.map(([question, answer], index) => `<article class="faq-item"><h3><button type="button" aria-expanded="${index === 0 ? 'true' : 'false'}" data-faq-button><span>${question}</span><span class="faq-icon" aria-hidden="true">+</span></button></h3><div class="faq-answer"${index === 0 ? '' : ' hidden'}><p>${answer}</p></div></article>`).join('')}</div>`;
}

function contactPanel(region = null, priceText = 'от 4 000 ₽') {
  const regionRow = region ? `<div><dt>Регион</dt><dd>${region}</dd></div>` : `<div><dt>Сопровождение</dt><dd>Под ключ</dd></div>`;
  return `<aside class="contact-panel">
    <a class="contact-panel__primary track-phone" href="${site.phoneHref}">${site.phone}</a>
    ${quickContacts({ modifier: 'quick-contacts--contact', includePhone: false })}
    <a class="contact-panel__email track-email" href="${site.emailHref}">${site.email}</a>
    <dl><div><dt>Режим работы</dt><dd>${site.hours}</dd></div><div><dt>Стоимость услуг</dt><dd>${priceText}</dd></div><div><dt>Ориентировочный срок</dt><dd>3–5 рабочих дней</dd></div>${regionRow}</dl>
  </aside>`;
}

function spbLeadForm({ id, title, text, buttonText, formName }) {
  return `<form class="form-card lead-form" id="${id}" data-lead-form data-form-name="${formName}" data-selected-service="${spbLanding.defaultService}" novalidate>
    ${honeypot()}
    <div class="form-card__header"><h2>${title}</h2><p>${text}</p></div>
    ${simpleContactFields(id)}
    ${consentField(`${id}-consent`, '../')}
    <button class="btn btn--primary btn--full" type="submit">${buttonText}</button>
    ${formStatus()}
  </form>`;
}

function spbContactPanel() {
  return `<aside class="contact-panel">
    <h2>Регистрация техники в Санкт-Петербурге и Ленинградской области</h2>
    <a class="contact-panel__primary track-phone" href="${site.phoneHref}">${site.phone}</a>
    ${quickContacts({ modifier: 'quick-contacts--contact', includePhone: false })}
    <a class="contact-panel__email track-email" href="${site.emailHref}">${site.email}</a>
    <dl><div><dt>Регион</dt><dd>Санкт-Петербург, Ленобласть и вся Россия</dd></div><div><dt>Адрес</dt><dd>Санкт-Петербург, Московский проспект, 2, кабинет 18</dd></div><div><dt>Сопровождение</dt><dd>Под ключ</dd></div><div><dt>Режим работы</dt><dd>${site.hours}</dd></div></dl>
  </aside>`;
}

function serviceProcessAndPricingSection(page) {
  const processByKey = {
    registration: {
      heading: 'Как проходит постановка на учёт, сроки и стоимость',
      lead: 'Берём на себя все этапы взаимодействия с подразделением Гостехнадзора — от первичной проверки ПСМ/ЭПСМ до передачи готового свидетельства о регистрации и госномера.',
      steps: [
        ['1. Проверка документов и расчёт', 'Изучаем ПСМ или выписку ЭПСМ, договор купли-продажи и акт приёма-передачи. Сразу называем фиксированную стоимость сопровождения.'],
        ['2. Подготовка заявления и комплекта', 'Заполняем заявление установленного образца, формируем пакет документов от физлица, ИП или юридического лица и реквизиты госпошлин.'],
        ['3. Подача в Гостехнадзор и осмотр', 'Сопровождаем подачу комплекта документов и процедуру сверки номерных агрегатов без необходимости везти спецтехнику в инспекцию.'],
        ['4. Получение СТС и госзнака', 'Через 3–5 рабочих дней передаём вам свидетельство о регистрации (СТС), государственный регистрационный знак и ПСМ с отметкой о постановке на учёт.'],
      ],
      priceNote: 'Стоимость сопровождения постановки спецтехники на учёт — от 4 000 ₽. Государственные пошлины Гостехнадзора (за выдачу госномера, свидетельства о регистрации и внесение изменений в ПСМ) оплачиваются отдельно по официальным реквизитам.',
    },
    deregistration: {
      heading: 'Сроки, стоимость и порядок снятия спецтехники с учёта',
      lead: 'Процедура занимает от 2 до 5 рабочих дней после передачи комплекта документов и регистрационного знака.',
      steps: [
        ['1. Определение основания снятия', 'Уточняем цель: отчуждение (продажа новому собственнику), списание в утилизацию, выкуп из лизинга или переезд в другой регион.'],
        ['2. Формирование заявления и пакета', 'Готовим заявление в Гостехнадзор, проверяем наличие отметок в ПСМ/ЭПСМ и комплектность правоустанавливающих бумаг.'],
        ['3. Сдача госномера и сопровождение в ведомстве', 'Представляем интересы собственника в подразделении Гостехнадзора и сдаём государственный регистрационный знак.'],
        ['4. Выдача документов с отметкой о снятии', 'Вы получаете бумажный ПСМ с печатью о снятии с учёта (или обновлённый статус в ЭПСМ) либо документ об утилизации машины.'],
      ],
      priceNote: 'Стоимость сопровождения снятия с учёта — от 4 000 ₽. Для юридических лиц работаем по договору с безналичным расчётом и закрывающими документами, включая массовое снятие с учёта парков техники.',
    },
    inspection: {
      heading: 'Как проходит техосмотр спецтехники, сроки и стоимость',
      lead: 'Оформление занимает 3–5 рабочих дней и позволяет своевременно получить допуск самоходной машины к эксплуатации или акт осмотра для регистрации.',
      steps: [
        ['1. Проверка СТС и паспорта машины', 'Сверяем идентификационные номера (VIN, заводской номер рамы и двигателя) по документам собственника.'],
        ['2. Подготовка заявления и пошлин', 'Формируем заявление на проведение государственного технического осмотра и реквизиты для оплаты государственной пошлины.'],
        ['3. Сопровождение процедуры в Гостехнадзоре', 'Берём взаимодействие с инспекцией на себя без необходимости транспортировать технику на эвакуаторе.'],
        ['4. Получение результата', 'Передаём оформленное свидетельство о прохождении технического осмотра или акт осмотра самоходной машины.'],
      ],
      priceNote: 'Стоимость сопровождения техосмотра — от 4 000 ₽ за единицу. Для корпоративных парков спецтехники рассчитываем смету по списку машин и работаем по официальному договору.',
    },
    restore_psm: {
      heading: 'Порядок получения дубликата ПСМ, сроки и стоимость',
      lead: 'Восстановление паспорта самоходной машины в Гостехнадзоре занимает от 3 до 5 рабочих дней при наличии подтверждающих документов о праве собственности.',
      steps: [
        ['1. Сбор доказательств права собственности', 'Формируем комплект из договоров купли-продажи, актов приёма-передачи, учётных карточек, СТС или архивных копий ПСМ.'],
        ['2. Подготовка заявления и объяснения', 'Составляем заявление на выдачу дубликата ПСМ и юридически грамотное объяснение обстоятельств утраты или порчи бланка.'],
        ['3. Обращение в Гостехнадзор', 'Подаём комплект в подразделение Гостехнадзора и сопровождаем процедуру сверки учётных и заводских данных машины.'],
        ['4. Получение дубликата ПСМ', 'Передаём собственнику новый дубликат паспорта самоходной машины и, при необходимости, сразу оформляем постановку на учёт.'],
      ],
      priceNote: 'Стоимость сопровождения восстановления ПСМ — от 4 000 ₽. Точная сумма зависит от того, состояла ли техника на учёте в Гостехнадзоре и какие документы сохранились у владельца.',
    },
    restore_sts: {
      heading: 'Порядок восстановления СТС, сроки и стоимость',
      lead: 'При наличии оригинала ПСМ или действующего ЭПСМ получение нового свидетельства о регистрации занимает 3–5 рабочих дней.',
      steps: [
        ['1. Сверка учётных данных по ПСМ', 'Проверяем записи о текущей регистрации и собственнике в паспорте самоходной машины или системе ЭПСМ.'],
        ['2. Оформление заявления в Гостехнадзор', 'Готовим заявление на выдачу нового СТС взамен утраченного или пришедшего в негодность, а также реквизиты госпошлины.'],
        ['3. Подача комплекта в инспекцию', 'Представляем документы в Гостехнадзор для оформления дубликата свидетельства и внесения новой серии СТС в ПСМ.'],
        ['4. Передача нового СТС собственнику', 'Вы получаете новое свидетельство о регистрации самоходной машины и ПСМ с актуальной отметкой Гостехнадзора.'],
      ],
      priceNote: 'Стоимость сопровождения восстановления СТС — от 4 000 ₽. Работаем с физическими лицами, ИП и организациями по договору.',
    },
    prava: {
      heading: 'Схема работы: замена, восстановление и обучение на права',
      lead: 'Берём на себя подготовку документов, подбор лицензированного учебного центра и сопровождение до получения удостоверения тракториста-машиниста или водительских прав.',
      steps: [
        ['1. Разбор ситуации и подготовка документов', 'Проверяем имеющиеся документы (просроченное удостоверение, карточку обучения или данные для получения прав с нуля) и формируем полный пакет для подачи.'],
        ['2. Подбор учебной организации и программы', 'Если требуется обучение на спецтехнику или автомобиль, подбираем учебную организацию с действующей лицензией под нужную категорию и заранее сообщаем сведения о лицензии.'],
        ['3. Подготовка и сдача экзаменов', 'Организуем теоретическую и практическую подготовку, помогаем записаться на экзамены и сопровождаем процедуру сдачи.'],
        ['4. Выдача готового удостоверения', 'Сопровождаем финальное обращение до получения вами обновлённых прав, официального дубликата или нового удостоверения с открытыми категориями.'],
      ],
      priceNote: 'Стоимость сопровождения — от 4 000 ₽. Окончательная сумма зависит от выбранной услуги (замена истёкших прав, получение дубликата или полный курс обучения с нуля на спецтехнику / авто) и фиксируется по договору до начала работ.',
    },
    complex_case: {
      heading: 'Как мы решаем сложные случаи и отказы Гостехнадзора',
      lead: 'Первичный разбор документов и текста отказа проводим бесплатно — до начала работ вы понимаете точный план действий, сроки и итоговую стоимость.',
      steps: [
        ['1. Правовой аудит отказа и документов', 'Изучаем письменный отказ инспекции, ПСМ/ЭПСМ и всю цепочку договоров купли-продажи от последнего зарегистрированного владельца.'],
        ['2. Устранение причины отказа', 'Восстанавливаем недостающие договоры и акты, исправляем ошибки в реквизитах, оформляем снятие со старого учёта или дубликат ПСМ.'],
        ['3. Формирование выверенного пакета', 'Собираем полный комплект документов в строгом соответствии с действующими правилами государственной регистрации самоходных машин.'],
        ['4. Повторная подача и получение СТС', 'Сопровождаем повторное обращение в Гостехнадзор до успешной постановки спецтехники на учёт.'],
      ],
      priceNote: 'Стоимость рассчитывается после уточнения ситуации и зависит от количества недостающих документов и необходимых регистрационных процедур.',
    },
  }[page.key];

  if (!processByKey) return '';

  return `<section class="section">
    <div class="container">
      <div class="section-heading section-heading--left">
        <h2>${processByKey.heading}</h2>
        <p>${processByKey.lead}</p>
      </div>
      <div class="service-detail__grid">
        ${processByKey.steps.map(([title, text]) => `<article class="service-detail__panel"><h3>${title}</h3><p>${text}</p></article>`).join('')}
      </div>
      <div class="info-strip" style="margin-top: 24px;">
        <strong>Прозрачные условия работы для физлиц и организаций</strong>
        <span>${processByKey.priceNote}</span>
      </div>
    </div>
  </section>`;
}

function relatedServicesSection(page) {
  if (!page.relatedLinks || !page.relatedLinks.length) return '';
  return `<section class="section">
    <div class="container">
      <div class="section-heading section-heading--left">
        <h2>Смежные услуги и частые ситуации</h2>
        <p>Выберите профильную страницу, если ваша задача включает дополнительные регистрационные действия в Гостехнадзоре:</p>
      </div>
      <div class="problem-grid">
        ${page.relatedLinks.map(([href, title, desc]) => `<article class="problem-card">
          <h3><a class="nav-card__title-link" href="${href}">${title}</a></h3>
          <p>${desc}</p>
          <a class="text-link" href="${href}">${title} →</a>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}

function serviceExtraSection(page) {
  if (page.key === 'registration') {
    return `<section class="section section--alt service-detail" id="pereregistraciya">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Перерегистрация и смена собственника самоходной техники в Гостехнадзоре</h2>
          <p>Помогаем подготовить документы для переоформления самоходной техники при смене собственника, продаже, передаче по договору или изменении регистрационных данных. До начала работ формируем и выверяем полный комплект документов для Гостехнадзора, основание перехода права и сведения о новом собственнике.</p>
        </div>
        <div class="service-detail__grid">
          <div class="service-detail__panel">
            <h3>С какой техникой работаем</h3>
            <ul class="check-list">
              <li>Регистрация трактора</li>
              <li>Регистрация погрузчика</li>
              <li>Регистрация вилочного погрузчика</li>
              <li>Регистрация экскаватора</li>
              <li>Регистрация экскаватора-погрузчика</li>
              <li>Регистрация самоходной машины</li>
              <li>Постановка другой спецтехники на учёт в Гостехнадзоре</li>
            </ul>
          </div>
          <div class="service-detail__panel">
            <h3>Что входит в сопровождение</h3>
            <ul class="check-list">
              <li>Формирование и выверка комплекта документов</li>
              <li>Оформление оснований перехода права собственности</li>
              <li>Подготовка заявления и комплекта документов</li>
              <li>Сопровождение регистрационных действий</li>
              <li>Информирование о необходимых шагах и сроках</li>
            </ul>
          </div>
        </div>
        <div class="service-detail__actions">
          <a class="btn btn--primary" href="#page-form" data-select-service="Внесение изменений" data-service-event="changes">Заказать переоформление</a>
          <p>Возможность переоформления, итоговый порядок и срок зависят от документов, истории владения и требований соответствующего подразделения Гостехнадзора.</p>
        </div>
      </div>
    </section>`;
  }

  if (page.key === 'prava') {
    return `<section class="section section--alt service-detail" id="obuchenie">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Обучение на права на спецтехнику и автомобиль, подготовка и сдача экзаменов</h2>
          <p>Если вы получаете права впервые, открываете новую категорию или хотите пройти переподготовку — мы организуем обучение через учебную организацию с действующей образовательной лицензией и сопроводим вас на экзаменах.</p>
        </div>
        <div class="service-detail__grid">
          <div class="service-detail__panel">
            <h3>Права на спецтехнику (Гостехнадзор)</h3>
            <ul class="check-list">
              <li>Замена просроченных прав тракториста-машиниста (по истечении 10 лет)</li>
              <li>Получение дубликата удостоверения при утере, краже или порче бланка</li>
              <li>Категории AI, AII, AIII, AIV — квадроциклы, снегоходы и внедорожный транспорт</li>
              <li>Категории B, C, D, E, F — тракторы, погрузчики, экскаваторы, бульдозеры и сельхозтехника</li>
              <li>Открытие дополнительных категорий и присвоение квалификационных разрядов</li>
            </ul>
          </div>
          <div class="service-detail__panel">
            <h3>Обучение на права на спецтехнику и авто</h3>
            <ul class="check-list">
              <li>Обучение на права на спецтехнику и права на автомобиль с нуля</li>
              <li>Подбор лицензированного учебного центра и программы подготовки</li>
              <li>Теоретическая и практическая подготовка к сдаче экзаменов</li>
              <li>Консультация по прохождению медицинской комиссии и оплате госпошлин</li>
              <li>Сопровождение записи на экзамены и получения готового удостоверения</li>
            </ul>
          </div>
        </div>
        <div class="service-detail__actions">
          <a class="btn btn--primary" href="#page-form" data-modal-open data-select-service="Права на спецтехнику и обучение" data-lead-intent="order">Рассчитать стоимость и сроки</a>
          <p>Конкретную учебную организацию, образовательную программу и сведения о действующей лицензии сообщаем на бесплатной консультации до заключения договора.</p>
        </div>
      </div>
    </section>`;
  }

  if (page.key === 'inspection') {
    return `<section class="section section--alt service-detail" id="diagnostika-avto">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Техосмотр и диагностические карты для грузовых и легковых автомобилей</h2>
          <p>Помимо самоходных машин Гостехнадзора, мы помогаем пройти технический осмотр и оформить официальную диагностическую карту (с регистрацией в базе ЕАИСТО) для грузовых автомобилей, коммерческого транспорта, прицепов и легковых авто.</p>
        </div>
        <div class="service-detail__grid">
          <div class="service-detail__panel">
            <h3>Для какого автотранспорта оформляем</h3>
            <ul class="check-list">
              <li>Грузовые автомобили до 3,5 тонн и свыше 3,5 тонн (категории N1, N2, N3)</li>
              <li>Седельные тягачи, самосвалы, бортовые грузовики, фургоны и рефрижераторы</li>
              <li>Автокраны, манипуляторы, автовышки и спецтехника на автомобильном шасси</li>
              <li>Прицепы и полуприцепы к грузовым автомобилям (категории O1–O4)</li>
              <li>Легковые автомобили и коммерческий легковой транспорт</li>
            </ul>
          </div>
          <div class="service-detail__panel">
            <h3>Для каких задач нужна диагностическая карта</h3>
            <ul class="check-list">
              <li>Постановка автомобиля на учёт и перерегистрация при смене собственника в ГИБДД</li>
              <li>Ежегодный обязательный техосмотр грузового и коммерческого транспорта</li>
              <li>Выпуск грузовых машин на линию, оформление путевых листов и пропусков</li>
              <li>Оформление полиса ОСАГО и соблюдение требований транспортного контроля</li>
              <li>Комплексное обслуживание корпоративных автопарков по договору</li>
            </ul>
          </div>
        </div>
        <div class="service-detail__actions">
          <button class="btn btn--primary" type="button" data-modal-open data-select-service="Диагностическая карта для грузового / легкового авто" data-lead-intent="order">Оформить диагностическую карту</button>
          <p>Официальное оформление с занесением сведений в единую автоматизированную информационную систему технического осмотра (ЕАИСТО).</p>
        </div>
      </div>
    </section>
    <section class="section service-detail" id="akt-osmotra">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Акт осмотра самоходной техники</h2>
          <p>Помогаем подготовить документы и сопровождаем процедуру осмотра самоходной техники, когда для регистрационных действий требуется акт осмотра. Помогаем оформить необходимые документы без привоза техники на осмотр.</p>
        </div>
        <div class="service-detail__panel service-detail__panel--wide">
          <h3>Что подготавливаем к осмотру</h3>
          <ul class="check-list service-detail__list--columns">
            <li>Паспорт самоходной машины или сведения об ЭПСМ</li>
            <li>Документы о праве собственности</li>
            <li>Сведения о собственнике</li>
            <li>Заводские и идентификационные номера</li>
            <li>Соответствие сведений в документах</li>
            <li>Комплект документов для требуемого регистрационного действия</li>
          </ul>
        </div>
        <div class="service-detail__actions">
          <a class="btn btn--primary" href="#page-form" data-select-service="Технический осмотр" data-service-event="inspection">Получить консультацию по акту осмотра</a>
          <p>Возможность оформления акта и итоговый порядок действий зависят от документов, состояния идентификационной маркировки, региона и требований соответствующего подразделения Гостехнадзора.</p>
        </div>
      </div>
    </section>`;
  }

  return '';
}

export function mainPage() {
  const title = 'Оформление спецтехники в Гостехнадзоре — постановка, снятие и техосмотр | ТехУчёт';
  const description = 'Центр сопровождения в Гостехнадзоре «ТехУчёт»: постановка спецтехники на учёт, снятие с учёта, техосмотр, перерегистрация и восстановление ПСМ и СТС. От 4 000 ₽.';
  const canonical = `${site.baseUrl}/`;
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta name="mailru-domain" content="YAbXlGEdCBXNKxOH" />
  <meta name="yandex-verification" content="97c871531f08a479" />
  <meta name="mitgo-verification" content="952b0442-52fa-420b-9544-fb436c92285f" />
${head({
  title,
  description,
  canonical,
  schemas: [
    organizationSchema(),
    websiteSchema(),
    serviceSchema({ name: 'Сопровождение регистрационных действий со спецтехникой в Гостехнадзоре', description, url: canonical }),
    faqSchema(mainFaq),
  ],
})}
  <link rel="preload" href="assets/images/hero_bg.webp" as="image" type="image/webp" imagesrcset="assets/images/hero_bg-720.webp 720w, assets/images/hero_bg-900.webp 900w, assets/images/hero_bg.webp 1376w" imagesizes="100vw" fetchpriority="high">
</head>
<body>
  <a class="skip-link" href="#main">К основному содержанию</a>
  ${header()}
  <main id="main">
    <section class="hero">
      <picture class="hero__media"><source srcset="assets/images/hero_bg-720.webp 720w, assets/images/hero_bg-900.webp 900w, assets/images/hero_bg.webp 1376w" sizes="100vw" type="image/webp"><img src="assets/images/hero_bg.jpg" width="1376" height="768" alt="Самоходная спецтехника и экскаватор-погрузчик — сопровождение оформления в Гостехнадзоре" fetchpriority="high" decoding="async"></picture>
      <div class="hero__shade" aria-hidden="true"></div>
      <div class="container">
        <div class="hero__content">
          <p class="hero__eyebrow">Центр сопровождения в Гостехнадзоре</p>
          <h1>Регистрация, снятие с учёта и техосмотр спецтехники — без привоза на площадку</h1>
          <p class="hero__subtitle">Берём на себя постановку на учёт, снятие и техосмотр любой самоходной техники. Оформляем в Москве, МО и по всей России. Быстро, по договору, с закрывающими документами.</p>
          <ul class="hero__badges">
            <li>Без привоза техники</li>
            <li>От 4 000 ₽</li>
            <li>3–5 рабочих дней</li>
            <li>Для физлиц и организаций</li>
          </ul>
          <div class="hero__cta">
            <button class="btn btn--hero-primary" type="button" data-modal-open data-select-service="Консультация" data-lead-intent="consultation">Бесплатная консультация</button>
            <a class="btn btn--hero-outline track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener">Написать в WhatsApp</a>
          </div>
        </div>
      </div>
    </section>

    ${serviceNavigation()}

    ${pravaMainSection()}

    ${takeCareBlock()}

    ${workConditionsBlock()}

    ${advantageBlock()}

    <section class="section section--alt" id="situations">
      <div class="container">
        <div class="section-heading"><h2>Разберём ситуацию и предложим порядок действий</h2><p>Поможем разобраться в нестандартном случае и сопроводить оформление в Гостехнадзоре.</p></div>
        <div class="problem-grid">${problems.slice(0, 6).map(([title, text, service = 'Отказ или сложная ситуация', event = 'complex_case']) => `<article class="problem-card"><h3>${title}</h3><p>${text}</p><a class="text-link" href="#lead-form" data-modal-open data-select-service="${service}" data-situation="${title}" data-service-event="${event}" data-lead-intent="consultation">Получить консультацию</a></article>`).join('')}</div>
      </div>
    </section>

    ${b2bBlock()}

    <section class="stats" aria-label="Опыт компании">
      <div class="container stats__grid stats__grid--two">
        <div class="stat"><strong><span data-counter="3200">3 200</span>+</strong><span>выполненных регистраций</span><small>Опыт регистрационных действий</small></div>
        <div class="stat"><strong><span data-counter="7">7</span> лет</strong><span>работы</span><small>Опыт сопровождения регистраций</small></div>
      </div>
    </section>

    ${trustBlock()}

    <section class="section" id="process">
      <div class="container">
        <div class="section-heading"><h2>Как проходит оформление</h2></div>
        <ol class="process-flow">
          <li class="process-flow__step">
            <div class="process-flow__icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></div>
            <div class="process-flow__body">
              <h3>Оставляете заявку</h3>
              <p>Оставляете заявку на сайте или связываетесь с нами напрямую.</p>
            </div>
          </li>
          <li class="process-flow__step">
            <div class="process-flow__icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></div>
            <div class="process-flow__body">
              <h3>Уточняем задачу и комплект документов</h3>
              <p>Бесплатно разбираем ситуацию и требования Гостехнадзора.</p>
            </div>
          </li>
          <li class="process-flow__step">
            <div class="process-flow__icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg></div>
            <div class="process-flow__body">
              <h3>Сопровождаем оформление</h3>
              <p>Готовим необходимые документы и берём взаимодействие с ведомством на себя.</p>
            </div>
          </li>
          <li class="process-flow__step">
            <div class="process-flow__icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
            <div class="process-flow__body">
              <h3>Вы получаете результат</h3>
              <p>Получаете готовые регистрационные документы (СТС) и государственные знаки.</p>
            </div>
          </li>
        </ol>
        <div class="info-strip"><strong>Как правило, 3–5 рабочих дней после получения полного комплекта документов.</strong><span>Точный срок зависит от вида регистрационного действия, комплекта документов и графика работы соответствующего подразделения Гостехнадзора.</span></div>
      </div>
    </section>

    <section class="section section--alt" id="documents">
      <div class="container documents-layout">
        <div class="section-heading section-heading--left"><h2>Что нужно предоставить</h2></div>
        <ul class="check-list">
          <li>ПСМ или сведения об ЭПСМ (при утере поможем с <a class="text-link" href="vosstanovlenie-psm/">восстановлением ПСМ</a> или <a class="text-link" href="vosstanovlenie-sts/">восстановлением СТС</a>)</li>
          <li>Документ о праве собственности</li>
          <li>Паспорт собственника или реквизиты организации</li>
        </ul>
        <p class="section-note">ПСМ / ЭПСМ предоставляется собственником как часть комплекта документов для оформления. Остальной комплект зависит от ситуации — необходимые документы подготовим в рамках оформления.</p>
        <div style="margin-top: 18px;"><button class="btn btn--primary" type="button" data-modal-open data-select-service="Регистрация спецтехники" data-lead-intent="order">Заказать оформление</button></div>
      </div>
    </section>

    <section class="section" id="cases">
      <div class="container">
        <div class="section-heading"><h2>Примеры задач, с которыми мы работаем</h2><p>Сроки и порядок действий приведены как примеры. Результат зависит от документов и конкретной ситуации.</p></div>
        <div class="case-grid">${cases.filter(c => ['Экскаватор-погрузчик JCB 3CX', 'Трактор МТЗ-82', 'Мини-погрузчик Bobcat S650'].includes(c.title)).map((item) => `<article class="case-card"><h3>${item.title}</h3><dl><div><dt>Ситуация</dt><dd>${item.situation}</dd></div><div><dt>Возможное решение</dt><dd>${item.solution}</dd></div><div><dt>Ориентировочный срок</dt><dd>${item.term}</dd></div></dl><a class="text-link" href="#lead-form" data-select-service="Отказ или сложная ситуация" data-situation="Пример задачи: ${item.title}">Обсудить похожую задачу</a></article>`).join('')}</div>
      </div>
    </section>

    <section class="rules-section" style="padding-bottom: 0;">
      <div class="container">
        <div class="info-strip"><strong>Работаем с учётом актуальных правил регистрации с 1 сентября 2026 года.</strong></div>
      </div>
    </section>

    <section class="section section--alt" id="faq"><div class="container faq-layout"><div class="section-heading section-heading--left"><h2>Коротко о главном</h2><p>Остались вопросы по оформлению техники? Оставьте заявку на консультацию.</p></div>${faqBlock(mainFaq)}</div></section>

    <section class="section lead-section" id="lead-form"><div class="container lead-layout">${contactPanel()}${simpleFinalForm({ title: 'Нужно оформить спецтехнику в Гостехнадзоре?', subtitle: 'Оставьте заявку — поможем с постановкой на учёт, снятием или техосмотром.', formName: 'Оформление спецтехники в Гостехнадзоре' })}</div></section>
  </main>
  ${footer()}
  ${callbackWidget()}
  ${simpleCallbackModal()}
  ${mobileBar()}
</body>
</html>`;
}

export function spbPage() {
  const canonical = `${site.baseUrl}/spb/`;
  const regionalService = serviceSchema({
    name: spbLanding.h1,
    description: spbLanding.description,
    url: canonical,
    areaServed: [
      { '@type': 'City', name: 'Санкт-Петербург' },
      { '@type': 'AdministrativeArea', name: 'Ленинградская область' },
    ],
  });
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: `${site.baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Санкт-Петербург и Ленинградская область', item: canonical },
    ],
  };
  return `<!DOCTYPE html>
<html lang="ru">
<head>
${head({
  title: spbLanding.title,
  description: spbLanding.description,
  canonical,
  prefix: '../',
  schemas: [organizationSchema({ includeAddress: false }), regionalService, faqSchema(spbLanding.faq), breadcrumb],
})}
  <link rel="preload" href="../assets/images/hero_bg.webp" as="image" type="image/webp" imagesrcset="../assets/images/hero_bg-720.webp 720w, ../assets/images/hero_bg-900.webp 900w, ../assets/images/hero_bg.webp 1376w" imagesizes="100vw" fetchpriority="high">
</head>
<body>
  <a class="skip-link" href="#main">К основному содержанию</a>
  ${header('../', './', { homeHref: './', situationsId: 'cases', isRegional: true })}
  <main id="main">
    <section class="hero hero--regional">
      <picture class="hero__media"><source srcset="../assets/images/hero_bg-720.webp 720w, ../assets/images/hero_bg-900.webp 900w, ../assets/images/hero_bg.webp 1376w" sizes="100vw" type="image/webp"><img src="../assets/images/hero_bg.jpg" width="1376" height="768" alt="Регистрация самоходной техники и спецтехники в Гостехнадзоре Санкт-Петербурга и Ленинградской области" fetchpriority="high" decoding="async"></picture>
      <div class="hero__shade" aria-hidden="true"></div>
      <div class="container hero__grid">
        <div class="hero__content">
          <h1>${spbLanding.h1} под ключ</h1>
          <p class="hero__subtitle">${spbLanding.subtitle}</p>
          ${offerBenefits('3–5', 'Санкт-Петербург и ЛО')}
          ${offerActions(spbLanding.defaultService, 'registration')}
        </div>
        <div class="form-stack">
          ${spbLeadForm({ id: 'spb-hero-form', title: 'Рассчитать стоимость регистрации', text: 'Оставьте имя и телефон — специалист уточнит тип техники и задачу.', buttonText: 'Бесплатная консультация', formName: 'СПб — форма первого экрана' })}
          <div class="form-quick-contacts"><span>Или свяжитесь напрямую</span>${quickContacts({ modifier: 'quick-contacts--form' })}</div>
        </div>
      </div>
    </section>

    ${trustBlock()}
    <section class="section" id="services">
      <div class="container">
        <div class="section-heading"><h2>Регистрационные действия с самоходной техникой</h2><p>Помогаем владельцам техники из Санкт-Петербурга и Ленинградской области согласовать порядок оформления и зарегистрировать технику под ключ.</p></div>
        <div class="problem-grid">${spbLanding.services.map((service) => `<article class="problem-card"${service.anchor ? ` id="${service.anchor}"` : ''} data-spb-service-card><h3>${service.title}</h3><p>${service.description}</p><a class="text-link" href="#form" data-select-service="${service.service}" data-service-event="${service.event}">Оставить заявку</a></article>`).join('')}</div>
      </div>
    </section>

    <section class="section section--alt" id="vehicles">
      <div class="container two-column">
        <div class="section-heading section-heading--left"><h2>Зарегистрируем разные виды самоходной техники</h2><p>Регистрируем в Гостехнадзоре тракторы, погрузчики, экскаваторы, квадроциклы и другую самоходную технику.</p></div>
        <div class="service-detail__panel"><ul class="check-list service-detail__list--columns">${spbLanding.techTypes.map((item) => `<li>${item}</li>`).join('')}</ul></div>
      </div>
    </section>

    <section class="rules-section" id="region">
      <div class="container rules-layout">
        <div><h2>Работаем по Санкт-Петербургу и Ленинградской области</h2></div>
        <div><p>Принимаем обращения владельцев самоходной техники из Санкт-Петербурга и населённых пунктов Ленинградской области.</p><a class="text-link" href="#form" data-select-service="${spbLanding.defaultService}" data-service-event="registration">Обсудить задачу</a></div>
      </div>
    </section>

    <section class="section" id="process">
      <div class="container">
        <div class="section-heading"><h2>Четыре понятных этапа</h2></div>
        <div class="service-detail__grid">${processSteps.map(([title, text], index) => `<article class="service-detail__panel"><p class="eyebrow">Этап ${index + 1}</p><h3>${title}</h3><p>${text}</p></article>`).join('')}</div>
      </div>
    </section>

    <section class="section section--alt" id="cases">
      <div class="container">
        <div class="section-heading"><h2>Регистрационные задачи без лишних шагов</h2><p>Сначала уточним ситуацию и документы, затем согласуем подходящее регистрационное действие.</p></div>
        <div class="two-column">
          <div class="service-detail__panel"><ul class="check-list">${spbLanding.situations.slice(0, 4).map((item) => `<li>${item}</li>`).join('')}</ul></div>
          <div class="service-detail__panel"><ul class="check-list">${spbLanding.situations.slice(4).map((item) => `<li>${item}</li>`).join('')}</ul><a class="text-link" href="#form" data-select-service="${spbLanding.defaultService}" data-service-event="registration">Уточнить порядок оформления</a></div>
        </div>
      </div>
    </section>

    <section class="section" id="faq"><div class="container faq-layout"><div class="section-heading section-heading--left"><h2>Регистрация техники в Санкт-Петербурге и области</h2><p>Ответы основаны на действующих услугах ТехУчёт24. Точный порядок определим при обращении.</p></div>${faqBlock(spbLanding.faq)}</div></section>

    <section class="section lead-section" id="form"><div class="container lead-layout">${spbContactPanel()}${spbLeadForm({ id: 'spb-final-form', title: 'Нужно оформить спецтехнику в Гостехнадзоре?', text: 'Оставьте заявку — поможем с постановкой на учёт, снятием или техосмотром.', buttonText: 'Заказать услугу', formName: 'СПб — повторная форма' })}</div></section>
  </main>
  ${footer('../', {
    homeHref: './',
    address: 'Офис в Санкт-Петербурге: Санкт-Петербург, Московский проспект, 2, кабинет 18<br>Центральный офис: Москва, улица Космонавта Волкова, 20, кабинет 415',
    description: 'Сопровождение регистрационных действий со спецтехникой в Гостехнадзоре Санкт-Петербурга, Ленинградской области и по всей России.',
    serviceLinks: [
      ['#registration', 'Постановка на учёт'],
      ['#reregistration', 'Перерегистрация'],
      ['#deregistration', 'Снятие с учёта'],
      ['#inspection', 'Техосмотр'],
      ['#vehicles', 'Виды техники'],
      ['#cases', 'С чем можно обратиться'],
    ],
  })}
  ${callbackWidget('../')}
  ${simpleCallbackModal('../')}
  ${mobileBar('#form')}
</body>
</html>`;
}

export function servicePage(page) {
  const canonical = `${site.baseUrl}/${page.slug}/`;
  const title = page.title || `${page.h1} — ТехУчёт`;
  const description = page.description;
  const pageFaq = page.faq;
  const breadcrumbLabel = page.breadcrumbName || page.short;
  const isComplexCase = page.key === 'complex_case';
  const servicePriceText = isComplexCase ? 'Стоимость рассчитывается после уточнения ситуации' : 'от 4 000 ₽';
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: `${site.baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Услуги', item: `${site.baseUrl}/#services` },
      { '@type': 'ListItem', position: 3, name: breadcrumbLabel, item: canonical },
    ],
  };
  return `<!DOCTYPE html>
<html lang="ru">
<head>
${head({ title, description, canonical, prefix: '../', schemas: [organizationSchema(), serviceSchema({ name: page.h1, description, url: canonical, includePrice: !isComplexCase }), faqSchema(pageFaq), breadcrumb] })}
</head>
<body>
  <a class="skip-link" href="#main">К основному содержанию</a>
  ${header('../')}
  <main id="main">
    <section class="service-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Хлебные крошки">
          <a href="../">Главная</a>
          <span aria-hidden="true">/</span>
          <a href="../#services">Услуги</a>
          <span aria-hidden="true">/</span>
          <span>${breadcrumbLabel}</span>
        </nav>
        <div class="service-hero__grid"><div><h1>${page.h1}</h1><p>${page.heroLead || page.description}</p>${offerBenefits(page.key === 'deregistration' ? '2–5' : '3–5', '', servicePriceText)}${offerActions(page.short, page.key)}</div>
        <div class="service-summary" id="how"><h2>Что входит в работу</h2><ul>${page.works.map((item) => `<li>${item}</li>`).join('')}</ul><p>Точный порядок определяется после анализа ситуации и имеющихся документов.</p></div></div>
      </div>
    </section>
${commercialDetails(page)}
    ${trustBlock()}
    <section class="section"><div class="container two-column"><div><h2>Когда обращаются</h2><ul class="check-list">${page.situations.map((item) => `<li>${item}</li>`).join('')}</ul></div><div id="documents"><h2>Какие документы нужны</h2><ul class="check-list">${page.docs.map((item) => `<li>${item}</li>`).join('')}</ul><p class="section-note">Точный перечень зависит от вида техники, статуса собственника (физлицо, ИП или юрлицо) и истории владения.</p></div></div></section>
${serviceProcessAndPricingSection(page)}
${serviceExtraSection(page)}
${relatedServicesSection(page)}
    <section class="section section--alt"><div class="container faq-layout"><div class="section-heading section-heading--left"><h2>Частые вопросы по услуге</h2></div>${faqBlock(pageFaq)}</div></section>
    <section class="section lead-section" id="page-form"><div class="container lead-layout">${contactPanel(null, servicePriceText)}${simpleFinalForm({ id: `${page.slug}-lead`, prefix: '../', title: 'Нужно оформить спецтехнику в Гостехнадзоре?', subtitle: 'Оставьте заявку — поможем с постановкой на учёт, снятием или техосмотром.', formName: `Получить консультацию: ${page.short}` })}</div></section>
  </main>
  ${footer('../')}
  ${callbackWidget('../')}
  ${simpleCallbackModal('../')}
  ${mobileBar('#page-form')}
</body>
</html>`;
}

export function legalPage(type) {
  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? 'Политика обработки персональных данных' : 'Согласие на обработку персональных данных';
  const canonical = `${site.baseUrl}/${type}/`;
  const privacyContent = `
    <p>Настоящая Политика определяет порядок обработки персональных данных посетителей сайта «ТехУчёт» оператором ${site.company}, ИНН ${site.inn}, ОГРН ${site.ogrn}.</p>
    <h2>1. Какие данные обрабатываются</h2><p>Имя, телефон, регион, город, сведения о виде техники и выбранной услуге, комментарий к заявке, адрес страницы, UTM-метки, yclid и технический идентификатор ClientID Яндекс.Метрики при его наличии.</p>
    <h2>2. Цели обработки</h2><p>Обработка обращения, обратная связь, расчёт стоимости услуг, подготовка предложения и анализ эффективности рекламных источников. Персональные данные из форм не передаются в Яндекс.Метрику.</p>
    <h2>3. Правовые основания</h2><p>Согласие пользователя, предоставленное установкой обязательного флажка в форме, а также действия, необходимые для ответа на запрос пользователя и заключения договора.</p>
    <h2>4. Способы и сроки обработки (локализация баз данных в РФ)</h2><p>В соответствии с частью 5 статьи 18 152-ФЗ РФ при сборе персональных данных оператор обеспечивает запись, систематизацию, накопление и хранение персональных данных граждан РФ в базах данных на территории Российской Федерации перед их отправкой в сервисы оповещения (Telegram-боты, диспетчерские интерфейсы). Срок хранения определяется целями обработки и законодательством РФ.</p>
    <h2>5. Передача третьим лицам</h2><p>Данные могут обрабатываться Cloudflare, Telegram и другими техническими поставщиками, обеспечивающими работу сайта и передачу заявок, только в объёме, необходимом для оказания соответствующих услуг. Иная передача возможна в случаях, установленных законом.</p>
    <h2>6. Права пользователя</h2><p>Пользователь может запросить сведения об обработке, уточнение, блокирование или удаление данных, а также отозвать согласие, направив письмо на <a href="${site.emailHref}">${site.email}</a>.</p>
    <h2>7. Файлы cookie и аналитика</h2><p>Сайт может сохранять технические параметры рекламного перехода и использовать Яндекс.Метрику после указания владельцем действующего идентификатора счётчика. Пользователь может ограничить cookie в настройках браузера.</p>
    <h2>8. Контакты оператора</h2><p>${site.company}<br>ИНН ${site.inn}, КПП ${site.kpp}, ОГРН ${site.ogrn}<br>Email: <a href="${site.emailHref}">${site.email}</a><br>Телефон: <a href="${site.phoneHref}">${site.phone}</a></p>`;
  const consentContent = `
    <p>Устанавливая флажок согласия и отправляя форму на сайте «ТехУчёт», я свободно, своей волей и в своём интересе даю ${site.company}, ИНН ${site.inn}, ОГРН ${site.ogrn}, согласие на обработку моих персональных данных.</p>
    <h2>1. Состав данных</h2><p>Имя, телефон, регион, город, сведения о виде техники, выбранной услуге и ситуации, комментарий, а также технические данные рекламного перехода: URL страницы, UTM-метки, yclid и ClientID при его наличии.</p>
    <h2>2. Цели</h2><p>Рассмотрение обращения, обратная связь, консультация, расчёт стоимости, подготовка документов и предложения по выбранной услуге.</p>
    <h2>3. Действия с данными</h2><p>Сбор, запись, систематизация, хранение, уточнение, использование, передача через Cloudflare Worker в Telegram и другим техническим поставщикам для доставки заявки оператору, блокирование и удаление.</p>
    <h2>4. Срок и отзыв согласия</h2><p>Согласие действует до достижения целей обработки или до его отзыва. Отозвать согласие можно письмом на <a href="${site.emailHref}">${site.email}</a>. Отзыв не влияет на законность обработки, выполненной до его получения.</p>
    <h2>5. Подтверждение</h2><p>Я подтверждаю, что указанные мной данные принадлежат мне, а предоставленная информация является достоверной.</p>`;
  return `<!DOCTYPE html><html lang="ru"><head>${head({ title: `${title} — ТехУчёт`, description: `${title} сайта ТехУчёт.`, canonical, prefix: '../', schemas: [organizationSchema()], robots: 'noindex, follow' })}</head><body>${header('../')}<main id="main" class="legal"><div class="container legal__inner"><h1>${title}</h1><p class="legal__updated">Редакция от 8 ноября 2026 года</p>${isPrivacy ? privacyContent : consentContent}</div></main>${footer('../')}${simpleCallbackModal('../')}${mobileBar('../')}</body></html>`;
}

export function notFoundPage({ nested = false } = {}) {
  const prefix = nested ? '../' : '';
  return `<!DOCTYPE html><html lang="ru"><head>${head({ title: 'Страница не найдена — ТехУчёт', description: 'Запрошенная страница не найдена.', canonical: `${site.baseUrl}/404`, prefix, schemas: [organizationSchema()], robots: 'noindex, follow' })}</head><body>${header(prefix)}<main class="not-found"><div class="container"><h1>Такой страницы нет</h1><p>Вернитесь на главную или свяжитесь с нами — поможем с оформлением самоходной техники.</p><div class="hero__actions"><a class="btn btn--primary" href="${prefix || './'}">На главную</a><a class="btn btn--outline track-phone" href="${site.phoneHref}">${site.phone}</a></div></div></main>${footer(prefix)}${mobileBar(prefix)}</body></html>`;
}

export function contactsPage() {
  const title = 'Контакты ТехУчёт — телефон, адрес офиса в Москве и реквизиты';
  const description = 'Контактная информация центра «ТехУчёт» (ООО «ЮНАТ»): телефон +7 925 757-78-88, WhatsApp, Telegram, MAX, почта techuchet24@ya.ru. Офис: Москва, ул. Космонавта Волкова, 20, каб. 415.';
  const canonical = `${site.baseUrl}/kontakty/`;

  const breadcrumbsSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: `${site.baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Контакты', item: canonical },
    ],
  };

  const contactPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Контакты компании «ТехУчёт»',
    url: canonical,
    description: 'Телефон, мессенджеры, электронная почта, адрес офиса и реквизиты компании «ТехУчёт».',
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: `ТехУчёт — ${site.company}`,
    telephone: site.phone,
    email: site.email,
    url: canonical,
    image: `${site.baseUrl}/logo.png`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'улица Космонавта Волкова, 20, кабинет 415',
      addressLocality: 'Москва',
      addressCountry: 'RU',
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '08:00',
      closes: '19:00',
    },
  };

  return `<!DOCTYPE html>
<html lang="ru">
<head>
${head({
  title,
  description,
  canonical,
  prefix: '../',
  schemas: [organizationSchema(), contactPageSchema, localBusinessSchema, breadcrumbsSchema],
})}
</head>
<body>
  <a class="skip-link" href="#main">К основному содержанию</a>
  ${header('../')}
  <main id="main">
    <section class="service-hero contacts-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Хлебные крошки">
          <a href="../">Главная</a>
          <span aria-hidden="true">/</span>
          <span>Контакты</span>
        </nav>
        <h1>Контакты компании «ТехУчёт»</h1>
        <p class="contacts-hero__subtitle">Свяжитесь с нами удобным способом: по телефону, в мессенджерах или по электронной почте. Принимаем обращения и консультируем ежедневно с 08:00 до 19:00.</p>
      </div>
    </section>

    <section class="section contacts-section">
      <div class="container">
        <div class="contacts-grid">
          <article class="contacts-card">
            <div class="contacts-card__header">
              <div class="contacts-card__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              </div>
              <h2>Телефон</h2>
            </div>
            <a class="contacts-card__main-link track-phone" href="${site.phoneHref}">${site.phone}</a>
            <p class="contacts-card__desc">${site.hours} · Без выходных</p>
            <div class="contacts-card__action">
              <button class="btn btn--small btn--outline" type="button" data-modal-open>Заказать звонок</button>
            </div>
          </article>

          <article class="contacts-card">
            <div class="contacts-card__header">
              <div class="contacts-card__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              </div>
              <h2>Мессенджеры</h2>
            </div>
            <p class="contacts-card__desc">Быстрая консультация и предварительная оценка документов онлайн:</p>
            <div class="contacts-card__messengers">
              <a class="quick-contact quick-contact--whatsapp track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
              <a class="quick-contact quick-contact--telegram track-telegram" href="${site.telegram}" target="_blank" rel="noopener">Telegram</a>
              <a class="quick-contact quick-contact--max track-max is-disabled" aria-label="MAX" aria-disabled="true" title="Ссылка на MAX будет добавлена после её получения">${maxContactContent()}</a>
            </div>
            <p class="contacts-card__subnote">Отвечаем в течение 5–10 минут в рабочее время</p>
          </article>

          <article class="contacts-card">
            <div class="contacts-card__header">
              <div class="contacts-card__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              </div>
              <h2>Электронная почта</h2>
            </div>
            <a class="contacts-card__main-link track-email" href="${site.emailHref}">${site.email}</a>
            <p class="contacts-card__desc">Для отправки сканов документов, договоров, реквизитов и официальных запросов.</p>
          </article>

          <article class="contacts-card">
            <div class="contacts-card__header">
              <div class="contacts-card__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <h2>Офис в Москве</h2>
            </div>
            <p class="contacts-card__address">${site.address}</p>
            <p class="contacts-card__desc">м. Войковская / МЦД Красный Балтиец (5–10 минут пешком). Приём по предварительной записи.</p>
            <div class="contacts-card__action">
              <a class="btn btn--small btn--outline" href="https://yandex.ru/maps/?text=Москва,+улица+Космонавта+Волкова,+20" target="_blank" rel="noopener noreferrer">Открыть на Яндекс.Картах ↗</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section section--alt contacts-requisites-section">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Реквизиты организации</h2>
          <p>Работаем официально по договору. Безналичный расчёт для юридических лиц и ИП с предоставлением всех закрывающих документов.</p>
        </div>
        <div class="contacts-requisites-card">
          <dl class="contacts-requisites-grid">
            <div><dt>Полное наименование</dt><dd>${site.company}</dd></div>
            <div><dt>ИНН</dt><dd>${site.inn}</dd></div>
            <div><dt>КПП</dt><dd>${site.kpp}</dd></div>
            <div><dt>ОГРН</dt><dd>${site.ogrn}</dd></div>
            <div><dt>Юридический адрес</dt><dd>${site.address}</dd></div>
            <div><dt>Режим работы</dt><dd>${site.hours}</dd></div>
          </dl>
        </div>
        <p class="section-note" style="margin-top: 20px;">Ищете описание конкретной процедуры? Перейдите в профильный раздел: <a class="text-link" href="../registraciya/">Регистрация спецтехники</a> · <a class="text-link" href="../snyatie-s-ucheta/">Снятие с учёта</a> · <a class="text-link" href="../tehosmotr/">Техосмотр</a> · <a class="text-link" href="../vosstanovlenie-psm/">Восстановление ПСМ</a> · <a class="text-link" href="../vosstanovlenie-sts/">Восстановление СТС</a> · <a class="text-link" href="../slozhnye-sluchai/">Сложные случаи</a> · <a class="text-link" href="../prava/">Права и обучение</a>.</p>
      </div>
    </section>

    <section class="section lead-section" id="page-form">
      <div class="container lead-layout">
        ${contactPanel()}
        ${simpleFinalForm({
          id: 'contacts-lead',
          prefix: '../',
          title: 'Остались вопросы или нужна помощь?',
          subtitle: 'Оставьте номер — специалист свяжется с вами и проконсультирует.',
          formName: 'Запрос со страницы контактов',
        })}
      </div>
    </section>
  </main>
  ${footer('../')}
  ${callbackWidget('../')}
  ${simpleCallbackModal('../')}
  ${mobileBar('#page-form')}
</body>
</html>`;
}


// ==========================================
// SPB SUBDOMAIN TEMPLATES (spb.tehuchet24.ru)
// ==========================================

export function spbSubdomainMainPage() {
  const canonical = `${spbSite.baseUrl}/`;
  const title = 'Оформление спецтехники в Гостехнадзоре — Санкт-Петербург, ЛО и вся Россия | ТехУчёт';
  const description = 'Центр сопровождения в Гостехнадзоре «ТехУчёт» в Санкт-Петербурге: регистрация спецтехники, снятие с учёта, техосмотр, перерегистрация, восстановление ПСМ и СТС по СПб, ЛО и всей России. От 4 000 ₽.';
  const regionalService = serviceSchema({
    name: 'Сопровождение регистрационных действий со спецтехникой в Гостехнадзоре Санкт-Петербурга, ЛО и по всей России',
    description,
    url: canonical,
    areaServed: [
      { '@type': 'City', name: 'Санкт-Петербург' },
      { '@type': 'AdministrativeArea', name: 'Ленинградская область' },
      { '@type': 'Country', name: 'Россия' },
    ],
  });
  const spbFooterAddress = 'Офис в Санкт-Петербурге: Санкт-Петербург, Московский проспект, 2, кабинет 18<br>Центральный офис: Москва, улица Космонавта Волкова, 20, кабинет 415';
  const spbFooterDesc = 'Сопровождение регистрационных действий со спецтехникой в Гостехнадзоре Санкт-Петербурга, Ленинградской области и по всей России.';
  const spbServiceLinks = [
    ['registraciya/', 'Постановка на учёт'],
    ['snyatie-s-ucheta/', 'Снятие с учёта'],
    ['registraciya/#pereregistraciya', 'Перерегистрация'],
    ['tehosmotr/', 'Техосмотр'],
    ['vosstanovlenie-psm/', 'Восстановление ПСМ'],
    ['vosstanovlenie-sts/', 'Восстановление СТС'],
    ['slozhnye-sluchai/', 'Сложные случаи'],
    ['prava/', 'Права и обучение'],
  ];

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta name="mailru-domain" content="YAbXlGEdCBXNKxOH" />
  <meta name="yandex-verification" content="97c871531f08a479" />
  <meta name="mitgo-verification" content="952b0442-52fa-420b-9544-fb436c92285f" />
${head({
  title,
  description,
  canonical,
  schemas: [
    organizationSchema({ includeAddress: false }),
    websiteSchema(),
    regionalService,
    faqSchema(mainFaq),
  ],
})}
  <link rel="preload" href="assets/images/hero_bg.webp" as="image" type="image/webp" imagesrcset="assets/images/hero_bg-720.webp 720w, assets/images/hero_bg-900.webp 900w, assets/images/hero_bg.webp 1376w" imagesizes="100vw" fetchpriority="high">
</head>
<body>
  <a class="skip-link" href="#main">К основному содержанию</a>
  ${header('', './', { homeHref: './', situationsId: 'situations', isRegional: true, showPrava: true })}
  <main id="main">
    <section class="hero">
      <picture class="hero__media"><source srcset="assets/images/hero_bg-720.webp 720w, assets/images/hero_bg-900.webp 900w, assets/images/hero_bg.webp 1376w" sizes="100vw" type="image/webp"><img src="assets/images/hero_bg.jpg" width="1376" height="768" alt="Самоходная спецтехника — сопровождение оформления в Гостехнадзоре Санкт-Петербурга, ЛО и по всей России" fetchpriority="high" decoding="async"></picture>
      <div class="hero__shade" aria-hidden="true"></div>
      <div class="container">
        <div class="hero__content">
          <p class="hero__eyebrow">Центр сопровождения в Санкт-Петербурге</p>
          <h1>Регистрация, снятие с учёта и техосмотр спецтехники — без привоза на площадку</h1>
          <p class="hero__subtitle">Берём на себя постановку на учёт, снятие и техосмотр любой самоходной техники. Оформляем в Санкт-Петербурге, ЛО и по всей России. Быстро, по договору, с закрывающими документами.</p>
          <ul class="hero__badges">
            <li>Без привоза техники</li>
            <li>От 4 000 ₽</li>
            <li>3–5 рабочих дней</li>
            <li>Для физлиц и организаций</li>
          </ul>
          <div class="hero__cta">
            <button class="btn btn--hero-primary" type="button" data-modal-open data-select-service="Консультация" data-lead-intent="consultation">Бесплатная консультация</button>
            <a class="btn btn--hero-outline track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener">Написать в WhatsApp</a>
          </div>
        </div>
      </div>
    </section>

    ${serviceNavigation()}

    ${pravaMainSection()}

    ${takeCareBlock()}

    ${workConditionsBlock()}

    ${advantageBlock()}

    <section class="section section--alt" id="situations">
      <div class="container">
        <div class="section-heading"><h2>Разберём ситуацию и предложим порядок действий</h2><p>Поможем разобраться в нестандартном случае и сопроводить оформление в Гостехнадзоре.</p></div>
        <div class="problem-grid">${problems.slice(0, 6).map(([title, text, service = 'Отказ или сложная ситуация', event = 'complex_case']) => `<article class="problem-card"><h3>${title}</h3><p>${text}</p><a class="text-link" href="#lead-form" data-modal-open data-select-service="${service}" data-situation="${title}" data-service-event="${event}" data-lead-intent="consultation">Получить консультацию</a></article>`).join('')}</div>
      </div>
    </section>

    ${b2bBlock()}

    <section class="section" id="process">
      <div class="container">
        <div class="section-heading"><h2>Четыре понятных шага к готовым документам</h2><p>Сопровождаем процедуру от первичного анализа до выдачи документов.</p></div>
        <ol class="process-flow">
          <li class="process-flow__step">
            <div class="process-flow__icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg></div>
            <div class="process-flow__body">
              <h3>Первичная консультация</h3>
              <p>Разбираемся в задаче, проверяем документы и согласовываем регламент работы.</p>
            </div>
          </li>
          <li class="process-flow__step">
            <div class="process-flow__icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></div>
            <div class="process-flow__body">
              <h3>Подготовка комплекта</h3>
              <p>Формируем заявление и полный пакет документов по требованиям Гостехнадзора.</p>
            </div>
          </li>
          <li class="process-flow__step">
            <div class="process-flow__icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg></div>
            <div class="process-flow__body">
              <h3>Сопровождаем оформление</h3>
              <p>Готовим необходимые документы и берём взаимодействие с ведомством на себя.</p>
            </div>
          </li>
          <li class="process-flow__step">
            <div class="process-flow__icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
            <div class="process-flow__body">
              <h3>Вы получаете результат</h3>
              <p>Получаете готовые регистрационные документы (СТС) и государственные знаки.</p>
            </div>
          </li>
        </ol>
        <div class="info-strip"><strong>Как правило, 3–5 рабочих дней после получения полного комплекта документов.</strong><span>Точный срок зависит от вида регистрационного действия, комплекта документов и графика работы соответствующего подразделения Гостехнадзора.</span></div>
      </div>
    </section>

    <section class="section section--alt" id="documents">
      <div class="container documents-layout">
        <div class="section-heading section-heading--left"><h2>Что нужно предоставить</h2></div>
        <ul class="check-list">
          <li>ПСМ или сведения об ЭПСМ (при утере поможем с <a class="text-link" href="vosstanovlenie-psm/">восстановлением ПСМ</a> или <a class="text-link" href="vosstanovlenie-sts/">восстановлением СТС</a>)</li>
          <li>Документ о праве собственности</li>
          <li>Паспорт собственника или реквизиты организации</li>
        </ul>
        <p class="section-note">ПСМ / ЭПСМ предоставляется собственником как часть комплекта документов для оформления. Остальной комплект зависит от ситуации — необходимые документы подготовим в рамках оформления.</p>
        <div style="margin-top: 18px;"><button class="btn btn--primary" type="button" data-modal-open data-select-service="Регистрация спецтехники" data-lead-intent="order">Заказать оформление</button></div>
      </div>
    </section>

    <section class="section" id="cases">
      <div class="container">
        <div class="section-heading"><h2>Примеры задач, с которыми мы работаем</h2><p>Сроки и порядок действий приведены как примеры. Результат зависит от документов и конкретной ситуации.</p></div>
        <div class="case-grid">${cases.filter(c => ['Экскаватор-погрузчик JCB 3CX', 'Трактор МТЗ-82', 'Мини-погрузчик Bobcat S650'].includes(c.title)).map((item) => `<article class="case-card"><h3>${item.title}</h3><dl><div><dt>Ситуация</dt><dd>${item.situation}</dd></div><div><dt>Возможное решение</dt><dd>${item.solution}</dd></div><div><dt>Ориентировочный срок</dt><dd>${item.term}</dd></div></dl><a class="text-link" href="#lead-form" data-select-service="Отказ или сложная ситуация" data-situation="Пример задачи: ${item.title}">Обсудить похожую задачу</a></article>`).join('')}</div>
      </div>
    </section>

    <section class="rules-section" style="padding-bottom: 0;">
      <div class="container">
        <div class="info-strip"><strong>Работаем с учётом актуальных правил регистрации с 1 сентября 2026 года.</strong></div>
      </div>
    </section>

    <section class="section section--alt" id="faq"><div class="container faq-layout"><div class="section-heading section-heading--left"><h2>Коротко о главном</h2><p>Остались вопросы по оформлению техники? Оставьте заявку на консультацию.</p></div>${faqBlock(mainFaq)}</div></section>

    <section class="section lead-section" id="lead-form"><div class="container lead-layout">${contactPanel(null, 'от 4 000 ₽')}${simpleFinalForm({ title: 'Нужно оформить спецтехнику в Гостехнадзоре?', subtitle: 'Оставьте заявку — поможем с постановкой на учёт, снятием или техосмотром.', formName: 'СПб поддомен — главная' })}</div></section>
  </main>
  ${footer('', { homeHref: './', address: spbFooterAddress, description: spbFooterDesc, serviceLinks: spbServiceLinks })}
  ${callbackWidget()}
  ${simpleCallbackModal()}
  ${mobileBar()}
</body>
</html>`;
}

export function spbSubdomainServicePage(page) {
  const canonical = `${spbSite.baseUrl}/${page.slug}/`;
  const title = `${page.short} в Санкт-Петербурге, ЛО и по всей России — ТехУчёт`;
  const description = `${page.description.replace(/в Москве и Московской области|Москвы и МО/g, 'в Санкт-Петербурге, Ленинградской области и по всей России')}`;
  const pageFaq = page.faq;
  const breadcrumbLabel = page.breadcrumbName || page.short;
  const isComplexCase = page.key === 'complex_case';
  const servicePriceText = isComplexCase ? 'Стоимость рассчитывается после уточнения ситуации' : 'от 4 000 ₽';
  const spbFooterAddress = 'Офис в Санкт-Петербурге: Санкт-Петербург, Московский проспект, 2, кабинет 18<br>Центральный офис: Москва, улица Космонавта Волкова, 20, кабинет 415';
  const spbFooterDesc = 'Сопровождение регистрационных действий со спецтехникой в Гостехнадзоре Санкт-Петербурга, Ленинградской области и по всей России.';
  const spbServiceLinks = [
    ['../registraciya/', 'Постановка на учёт'],
    ['../snyatie-s-ucheta/', 'Снятие с учёта'],
    ['../registraciya/#pereregistraciya', 'Перерегистрация'],
    ['../tehosmotr/', 'Техосмотр'],
    ['../vosstanovlenie-psm/', 'Восстановление ПСМ'],
    ['../vosstanovlenie-sts/', 'Восстановление СТС'],
    ['../slozhnye-sluchai/', 'Сложные случаи'],
    ['../prava/', 'Права и обучение'],
  ];
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: `${spbSite.baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Услуги', item: `${spbSite.baseUrl}/#services` },
      { '@type': 'ListItem', position: 3, name: breadcrumbLabel, item: canonical },
    ],
  };

  return `<!DOCTYPE html>
<html lang="ru">
<head>
${head({
  title,
  description,
  canonical,
  prefix: '../',
  schemas: [
    organizationSchema({ includeAddress: false }),
    serviceSchema({ name: `${page.h1} — Санкт-Петербург, ЛО и вся Россия`, description, url: canonical, includePrice: !isComplexCase }),
    faqSchema(pageFaq),
    breadcrumb,
  ],
})}
</head>
<body>
  <a class="skip-link" href="#main">К основному содержанию</a>
  ${header('../', '../', { homeHref: '../', isRegional: true, showPrava: true })}
  <main id="main">
    <section class="service-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Хлебные крошки">
          <a href="../">Главная</a>
          <span aria-hidden="true">/</span>
          <a href="../#services">Услуги</a>
          <span aria-hidden="true">/</span>
          <span>${breadcrumbLabel}</span>
        </nav>
        <div class="service-hero__grid">
          <div>
            <h1>${page.h1}</h1>
            <p>${(page.heroLead || page.description).replace(/в Москве и Московской области|Москвы и МО/g, 'в Санкт-Петербурге, Ленинградской области и по всей России')}</p>
            ${offerBenefits(page.key === 'deregistration' ? '2–5' : '3–5', 'СПб, ЛО и вся Россия', servicePriceText)}
            ${offerActions(page.short, page.key)}
          </div>
          <div class="service-summary" id="how">
            <h2>Что входит в работу</h2>
            <ul>${page.works.map((item) => `<li>${item}</li>`).join('')}</ul>
            <p>Точный порядок определяется после анализа ситуации и имеющихся документов.</p>
          </div>
        </div>
      </div>
    </section>
    ${commercialDetails(page)}
    ${trustBlock()}
    <section class="section">
      <div class="container two-column">
        <div>
          <h2>Когда обращаются</h2>
          <ul class="check-list">${page.situations.map((item) => `<li>${item}</li>`).join('')}</ul>
        </div>
        <div id="documents">
          <h2>Какие документы нужны</h2>
          <ul class="check-list">${page.docs.map((item) => `<li>${item}</li>`).join('')}</ul>
          <p class="section-note">Точный перечень зависит от вида техники, статуса собственника (физлицо, ИП или юрлицо) и истории владения.</p>
        </div>
      </div>
    </section>
    ${serviceProcessAndPricingSection(page)}
    ${serviceExtraSection(page)}
    ${relatedServicesSection(page)}
    <section class="section section--alt">
      <div class="container faq-layout">
        <div class="section-heading section-heading--left"><h2>Частые вопросы по услуге</h2></div>
        ${faqBlock(pageFaq)}
      </div>
    </section>
    <section class="section lead-section" id="page-form">
      <div class="container lead-layout">
        ${contactPanel(null, servicePriceText)}
        ${simpleFinalForm({
          id: `${page.slug}-lead`,
          prefix: '../',
          title: 'Нужно оформить спецтехнику в Гостехнадзоре?',
          subtitle: 'Оставьте заявку — поможем с постановкой на учёт, снятием или техосмотром.',
          formName: `СПб поддомен: ${page.short}`,
        })}
      </div>
    </section>
  </main>
  ${footer('../', { homeHref: '../', address: spbFooterAddress, description: spbFooterDesc, serviceLinks: spbServiceLinks })}
  ${callbackWidget('../')}
  ${simpleCallbackModal('../')}
  ${mobileBar('#page-form')}
</body>
</html>`;
}

export function spbSubdomainContactsPage() {
  const title = 'Контакты ТехУчёт в Санкт-Петербурге — телефон, адрес офиса и реквизиты';
  const description = 'Контактная информация центра «ТехУчёт» в Санкт-Петербурге: Московский проспект, 2, кабинет 18. Телефон +7 925 757-78-88, WhatsApp, Telegram, MAX. Сопровождение в Гостехнадзоре по СПб, ЛО и всей России.';
  const canonical = `${spbSite.baseUrl}/kontakty/`;
  const spbFooterAddress = 'Офис в Санкт-Петербурге: Санкт-Петербург, Московский проспект, 2, кабинет 18<br>Центральный офис: Москва, улица Космонавта Волкова, 20, кабинет 415';
  const spbFooterDesc = 'Сопровождение регистрационных действий со спецтехникой в Гостехнадзоре Санкт-Петербурга, Ленинградской области и по всей России.';
  const spbServiceLinks = [
    ['../registraciya/', 'Постановка на учёт'],
    ['../snyatie-s-ucheta/', 'Снятие с учёта'],
    ['../registraciya/#pereregistraciya', 'Перерегистрация'],
    ['../tehosmotr/', 'Техосмотр'],
    ['../vosstanovlenie-psm/', 'Восстановление ПСМ'],
    ['../vosstanovlenie-sts/', 'Восстановление СТС'],
    ['../slozhnye-sluchai/', 'Сложные случаи'],
    ['../prava/', 'Права и обучение'],
  ];

  return `<!DOCTYPE html>
<html lang="ru">
<head>
${head({
  title,
  description,
  canonical,
  prefix: '../',
  schemas: [
    organizationSchema({ includeAddress: false }),
  ],
})}
</head>
<body>
  <a class="skip-link" href="#main">К основному содержанию</a>
  ${header('../', '../', { homeHref: '../', isRegional: true, showPrava: true })}
  <main id="main">
    <section class="service-hero contacts-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Хлебные крошки">
          <a href="../">Главная</a>
          <span aria-hidden="true">/</span>
          <span>Контакты</span>
        </nav>
        <h1>Контакты компании «ТехУчёт» в Санкт-Петербурге</h1>
        <p class="contacts-hero__subtitle">Свяжитесь с нами удобным способом: по телефону, в мессенджерах или по электронной почте. Принимаем обращения по Санкт-Петербургу, ЛО и всей России ежедневно с 08:00 до 19:00.</p>
      </div>
    </section>

    <section class="section contacts-section">
      <div class="container">
        <div class="contacts-grid">
          <article class="contacts-card">
            <div class="contacts-card__header">
              <div class="contacts-card__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              </div>
              <h2>Телефон</h2>
            </div>
            <a class="contacts-card__main-link track-phone" href="${site.phoneHref}">${site.phone}</a>
            <p class="contacts-card__desc">${site.hours} · Без выходных</p>
            <div class="contacts-card__action">
              <button class="btn btn--small btn--outline" type="button" data-modal-open>Заказать звонок</button>
            </div>
          </article>

          <article class="contacts-card">
            <div class="contacts-card__header">
              <div class="contacts-card__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              </div>
              <h2>Мессенджеры</h2>
            </div>
            <p class="contacts-card__desc">Быстрая консультация и предварительная оценка документов онлайн:</p>
            <div class="contacts-card__messengers">
              <a class="quick-contact quick-contact--whatsapp track-whatsapp" href="${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
              <a class="quick-contact quick-contact--telegram track-telegram" href="${site.telegram}" target="_blank" rel="noopener">Telegram</a>
              <a class="quick-contact quick-contact--max track-max is-disabled" aria-label="MAX" aria-disabled="true" title="Ссылка на MAX будет добавлена после её получения">${maxContactContent()}</a>
            </div>
            <p class="contacts-card__subnote">Отвечаем в течение 5–10 минут в рабочее время</p>
          </article>

          <article class="contacts-card">
            <div class="contacts-card__header">
              <div class="contacts-card__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              </div>
              <h2>Электронная почта</h2>
            </div>
            <a class="contacts-card__main-link track-email" href="${site.emailHref}">${site.email}</a>
            <p class="contacts-card__desc">Для отправки сканов документов, договоров, реквизитов и официальных запросов.</p>
          </article>

          <article class="contacts-card">
            <div class="contacts-card__header">
              <div class="contacts-card__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <h2>Офис в Санкт-Петербурге</h2>
            </div>
            <p class="contacts-card__address">Санкт-Петербург, Московский проспект, 2, кабинет 18</p>
            <p class="contacts-card__desc">м. Сенная площадь / Садовая / Спасская (3–5 минут пешком). Приём по предварительной записи.<br>Центральный офис: Москва, ул. Космонавта Волкова, 20, каб. 415.</p>
            <div class="contacts-card__action">
              <a class="btn btn--small btn--outline" href="https://yandex.ru/maps/?text=Санкт-Петербург,+Московский+проспект,+2" target="_blank" rel="noopener noreferrer">Открыть на Яндекс.Картах ↗</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section section--alt contacts-requisites-section">
      <div class="container">
        <div class="section-heading section-heading--left">
          <h2>Реквизиты организации</h2>
          <p>Работаем официально по договору. Безналичный расчёт для юридических лиц и ИП с предоставлением всех закрывающих документов.</p>
        </div>
        <div class="contacts-requisites-card">
          <dl class="contacts-requisites-grid">
            <div><dt>Полное наименование</dt><dd>${site.company}</dd></div>
            <div><dt>ИНН</dt><dd>${site.inn}</dd></div>
            <div><dt>КПП</dt><dd>${site.kpp}</dd></div>
            <div><dt>ОГРН</dt><dd>${site.ogrn}</dd></div>
            <div><dt>Офис в Санкт-Петербурге</dt><dd>Санкт-Петербург, Московский проспект, 2, кабинет 18</dd></div>
            <div><dt>Центральный офис</dt><dd>${site.address}</dd></div>
            <div><dt>Режим работы</dt><dd>${site.hours}</dd></div>
          </dl>
        </div>
        <p class="section-note" style="margin-top: 20px;">Ищете описание конкретной процедуры? Перейдите в профильный раздел: <a class="text-link" href="../registraciya/">Регистрация спецтехники</a> · <a class="text-link" href="../snyatie-s-ucheta/">Снятие с учёта</a> · <a class="text-link" href="../tehosmotr/">Техосмотр</a> · <a class="text-link" href="../vosstanovlenie-psm/">Восстановление ПСМ</a> · <a class="text-link" href="../vosstanovlenie-sts/">Восстановление СТС</a> · <a class="text-link" href="../slozhnye-sluchai/">Сложные случаи</a> · <a class="text-link" href="../prava/">Права и обучение</a>.</p>
      </div>
    </section>

    <section class="section lead-section" id="page-form">
      <div class="container lead-layout">
        ${contactPanel(null, 'от 4 000 ₽')}
        ${simpleFinalForm({
          id: 'spb-contacts-lead',
          prefix: '../',
          title: 'Остались вопросы или нужна помощь?',
          subtitle: 'Оставьте номер — специалист свяжется с вами и проконсультирует.',
          formName: 'СПб поддомен — контакты',
        })}
      </div>
    </section>
  </main>
  ${footer('../', { homeHref: '../', address: spbFooterAddress, description: spbFooterDesc, serviceLinks: spbServiceLinks })}
  ${callbackWidget('../')}
  ${simpleCallbackModal('../')}
  ${mobileBar('#page-form')}
</body>
</html>`;
}

export function spbSubdomainLegalPage(type) {
  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? 'Политика обработки персональных данных' : 'Согласие на обработку персональных данных';
  const canonical = `${spbSite.baseUrl}/${type}/`;
  const spbFooterAddress = 'Офис в Санкт-Петербурге: Санкт-Петербург, Московский проспект, 2, кабинет 18<br>Центральный офис: Москва, улица Космонавта Волкова, 20, кабинет 415';
  const spbFooterDesc = 'Сопровождение регистрационных действий со спецтехникой в Гостехнадзоре Санкт-Петербурга, Ленинградской области и по всей России.';
  const spbServiceLinks = [
    ['../registraciya/', 'Постановка на учёт'],
    ['../snyatie-s-ucheta/', 'Снятие с учёта'],
    ['../registraciya/#pereregistraciya', 'Перерегистрация'],
    ['../tehosmotr/', 'Техосмотр'],
    ['../vosstanovlenie-psm/', 'Восстановление ПСМ'],
    ['../vosstanovlenie-sts/', 'Восстановление СТС'],
    ['../slozhnye-sluchai/', 'Сложные случаи'],
    ['../prava/', 'Права и обучение'],
  ];

  const privacyContent = `
    <p>Настоящая Политика определяет порядок обработки персональных данных посетителей сайта «ТехУчёт» оператором ${site.company}, ИНН ${site.inn}, ОГРН ${site.ogrn}.</p>
    <h2>1. Какие данные обрабатываются</h2><p>Имя, телефон, регион, город, сведения о виде техники и выбранной услуге, комментарий к заявке, адрес страницы, UTM-метки, yclid и технический идентификатор ClientID Яндекс.Метрики при его наличии.</p>
    <h2>2. Цели обработки</h2><p>Обработка обращения, обратная связь, расчёт стоимости услуг, подготовка предложения и анализ эффективности рекламных источников. Персональные данные из форм не передаются в Яндекс.Метрику.</p>
    <h2>3. Правовые основания</h2><p>Согласие пользователя, предоставленное установкой обязательного флажка в форме, а также действия, необходимые для ответа на запрос пользователя и заключения договора.</p>
    <h2>4. Способы и сроки обработки (локализация баз данных в РФ)</h2><p>В соответствии с частью 5 статьи 18 152-ФЗ РФ при сборе персональных данных оператор обеспечивает запись, систематизацию, накопление и хранение персональных данных граждан РФ в базах данных на территории Российской Федерации перед их отправкой в сервисы оповещения (Telegram-боты, диспетчерские интерфейсы). Срок хранения определяется целями обработки и законодательством РФ.</p>
    <h2>5. Передача третьим лицам</h2><p>Данные могут обрабатываться Cloudflare, Telegram и другими техническими поставщиками, обеспечивающими работу сайта и передачу заявок, только в объёме, необходимом для оказания соответствующих услуг. Иная передача возможна в случаях, установленных законом.</p>
    <h2>6. Права пользователя</h2><p>Пользователь может запросить сведения об обработке, уточнение, блокирование или удаление данных, а также отозвать согласие, направив письмо на <a href="${site.emailHref}">${site.email}</a>.</p>
    <h2>7. Файлы cookie и аналитика</h2><p>Сайт может сохранять технические параметры рекламного перехода и использовать Яндекс.Метрику после указания владельцем действующего идентификатора счётчика. Пользователь может ограничить cookie в настройках браузера.</p>
    <h2>8. Контакты оператора</h2><p>${site.company}<br>ИНН ${site.inn}, КПП ${site.kpp}, ОГРН ${site.ogrn}<br>Офис в Санкт-Петербурге: Санкт-Петербург, Московский проспект, 2, кабинет 18<br>Центральный офис: Москва, ул. Космонавта Волкова, 20, каб. 415<br>Email: <a href="${site.emailHref}">${site.email}</a><br>Телефон: <a href="${site.phoneHref}">${site.phone}</a></p>`;

  const consentContent = `
    <p>Устанавливая флажок согласия и отправляя форму на сайте «ТехУчёт», я свободно, своей волей и в своём интересе даю ${site.company}, ИНН ${site.inn}, ОГРН ${site.ogrn}, согласие на обработку моих персональных данных.</p>
    <h2>1. Состав данных</h2><p>Имя, телефон, регион, город, сведения о виде техники, выбранной услуге и ситуации, комментарий, а также технические данные рекламного перехода: URL страницы, UTM-метки, yclid и ClientID при его наличии.</p>
    <h2>2. Цели</h2><p>Рассмотрение обращения, обратная связь, консультация, расчёт стоимости, подготовка документов и предложения по выбранной услуге.</p>
    <h2>3. Действия с данными</h2><p>Сбор, запись, систематизация, хранение, уточнение, использование, передача через Cloudflare Worker в Telegram и другим техническим поставщикам для доставки заявки оператору, блокирование и удаление.</p>
    <h2>4. Срок и отзыв согласия</h2><p>Согласие действует до достижения целей обработки или до его отзыва. Отозвать согласие можно письмом на <a href="${site.emailHref}">${site.email}</a>. Отзыв не влияет на законность обработки, выполненной до его получения.</p>
    <h2>5. Подтверждение</h2><p>Я подтверждаю, что указанные мной данные принадлежат мне, а предоставленная информация является достоверной.</p>`;

  return `<!DOCTYPE html><html lang="ru"><head>${head({ title: `${title} — ТехУчёт`, description: `${title} сайта ТехУчёт.`, canonical, prefix: '../', schemas: [organizationSchema({ includeAddress: false })], robots: 'noindex, follow' })}</head><body>${header('../', '../', { homeHref: '../', isRegional: true, showPrava: true })}<main id="main" class="legal"><div class="container legal__inner"><h1>${title}</h1><p class="legal__updated">Редакция от 8 ноября 2026 года</p>${isPrivacy ? privacyContent : consentContent}</div></main>${footer('../', { homeHref: '../', address: spbFooterAddress, description: spbFooterDesc, serviceLinks: spbServiceLinks })}${simpleCallbackModal('../')}${mobileBar('../')}</body></html>`;
}

export function spbSubdomainNotFoundPage({ nested = false } = {}) {
  const prefix = nested ? '../' : '';
  const canonical = `${spbSite.baseUrl}/404`;
  const spbFooterAddress = 'Офис в Санкт-Петербурге: Санкт-Петербург, Московский проспект, 2, кабинет 18<br>Центральный офис: Москва, улица Космонавта Волкова, 20, кабинет 415';
  const spbFooterDesc = 'Сопровождение регистрационных действий со спецтехникой в Гостехнадзоре Санкт-Петербурга, Ленинградской области и по всей России.';
  return `<!DOCTYPE html><html lang="ru"><head>${head({ title: 'Страница не найдена — ТехУчёт', description: 'Запрошенная страница не найдена.', canonical, prefix, schemas: [organizationSchema({ includeAddress: false })], robots: 'noindex, follow' })}</head><body>${header(prefix, prefix, { homeHref: prefix || './', isRegional: true, showPrava: true })}<main class="not-found"><div class="container"><h1>Такой страницы нет</h1><p>Вернитесь на главную или свяжитесь с нами — поможем с оформлением самоходной техники в Санкт-Петербурге, ЛО и по всей России.</p><div class="hero__actions"><a class="btn btn--primary" href="${prefix || './'}">На главную</a><a class="btn btn--outline track-phone" href="${site.phoneHref}">${site.phone}</a></div></div></main>${footer(prefix, { homeHref: prefix || './', address: spbFooterAddress, description: spbFooterDesc })}${mobileBar(prefix)}</body></html>`;
}
