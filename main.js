'use strict';

/* main.js: کد مشترک همه صفحات: ابزارها، هدر، فوتر، پس‌زمینه، تم، مودال، FAQ */
/* ساخت امن عناصر DOM بدون innerHTML (رشته‌ها فقط به‌صورت متن درج می‌شوند → جلوگیری از
   XSS) */
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);

  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }

  kids.flat().forEach(c => n.append(c));
  return n;
}

const $ = (s, r = document) => r.querySelector(s);

/* ===== ۱) سربرگ: لوگو و نام (راست) | منو (وسط) | کلید تم + همبرگر (چپ) ===== */
const PAGES = [
  ['index.html', 'صفحه اصلی'],
  ['courses.html', 'دوره‌های آموزشی'],
  ['instructors.html', 'مدرسان'],
  ['contact.html', 'ارتباط با ما']
];

/* صفحه‌های جزئیات در منو زیرمجموعه دوره‌ها/مدرسان حساب می‌شوند */
const alias = { 'course.html': 'courses.html', 'teacher.html': 'instructors.html' };
const file = location.pathname.split('/').pop() || 'index.html';
const here = alias[file] || file;

/* کلید خورشید/ماه: همه‌چیز با CSS (transform/opacity) انیمیشن می‌گیرد → سبک و روان */
const themeBtn = el(
  'button',
  { class: 'tgl', type: 'button', 'aria-pressed': 'false' },
  el('span', { class: 'clouds' }, el('i'), el('i')),
  el('span', { class: 'stars' }, el('i')),
  el('span', { class: 'knob' })
);

const burger = el(
  'button',
  {
    class: 'burger',
    type: 'button',
    'aria-expanded': 'false',
    'aria-controls': 'links',
    'aria-label': 'باز کردن منو'
  },
  el('span'),
  el('span'),
  el('span')
);

const bar = el(
  'div',
  { class: 'bar' },
  el(
    'a',
    { class: 'brand', href: 'index.html', 'aria-label': 'خنجر – صفحه اصلی' },
    el('img', { src: 'assets/icons/logo.svg', alt: '', width: 44, height: 44 }),
    el('span', {}, 'خنجر')
  ),
  el(
    'nav',
    { class: 'links', id: 'links', 'aria-label': 'منوی اصلی' },
    PAGES.map(
      ([h, t]) => el('a', h === here ? { href: h, 'aria-current': 'page' } : { href: h }, t)
    )
  ),
  el('div', { class: 'bar-end' }, themeBtn, burger)
);

function setMenu(open) {
  bar.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
}

burger.addEventListener('click', () => setMenu(!bar.classList.contains('open')));

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') setMenu(false);
});

/* ===== ۲) پس‌زمینه فانتزی: ابرهای شناور + ستارگان شب (فقط CSS، بدون Canvas) ===== */
const scene = el(
  'div',
  { class: 'scene', 'aria-hidden': 'true' },
  [['8%', 70, -10], ['30%', 95, -45], ['58%', 80, -25], ['82%', 110, -70]].map(
    ([t, d, dl]) => el(
      'div',
      {
        class: 'cloud',
        style: `top:${t};animation-duration:${d}s;animation-delay:${dl}s`
      }
    )
  ),
  el('div', { class: 'stars' }, el('i'), el('i', { style: 'animation-delay:1.2s' }))
);

/* فوتر: برند + پیوندهای ضروری + راه‌های ارتباطی (طبق الزامات PDF) */
const li = (...k) => el('li', {}, ...k);

const footer = el(
  'footer',
  { class: 'footer' },
  el(
    'div',
    { class: 'foot card' },
    el(
      'div',
      { class: 'foot-brand' },
      el(
        'a',
        { class: 'brand', href: 'index.html', 'aria-label': 'خنجر – صفحه اصلی' },
        el('img', { src: 'assets/icons/logo.svg', alt: '', width: 48, height: 48 }),
        el('span', {}, 'خنجر')
      ),
      el('p', {}, 'آموزش نسل نو؛ برنامه‌نویسی، هوش مصنوعی و مهارت‌های دیجیتال.'),
      el('p', { class: 'note' }, 'پروژه آموزشی برای آموزشگاه نورون')
    ),
    el(
      'nav',
      { 'aria-label': 'پیوندهای فوتر' },
      el('h3', {}, 'دسترسی سریع'),
      el(
        'ul',
        {},
        PAGES.map(([h, t]) => li(el('a', { href: h }, t))),
        li(el('a', { href: 'contact.html#register' }, 'ثبت‌نام آزمایشی')),
        li(el('a', { href: 'index.html#faq-list' }, 'پرسش‌های متداول'))
      )
    ),
    el(
      'div',
      {},
      el('h3', {}, 'راه‌های ارتباطی'),
      el(
        'ul',
        {},
        li('📞 ', el('a', { href: 'tel:09149705262', dir: 'ltr' }, '09149705262')),
        li('✈ ', el('span', { dir: 'ltr' }, '@neuron_core')),
        li('📍 نشانی پس از اعلام آموزشگاه افزوده می‌شود')
      )
    ),
    el(
      'div',
      { class: 'foot-bottom' },
      el(
        'p',
        {},
        '© ۱۴۰۵ خنجر – آموزشگاه نورون · نسخه آزمایشی (فرم‌ها فقط نمایشی‌اند)'
      ),
      el(
        'button',
        {
          class: 'btn totop',
          type: 'button',
          'aria-label': 'بازگشت به بالای صفحه',
          onclick: () => scrollTo({ top: 0, behavior: 'smooth' })
        },
        '↑'
      )
    )
  )
);

/* ===== ۳) مودال (dialog استاندارد) و پیام موقت ===== */
const modal = el(
  'dialog',
  { id: 'modal', 'aria-labelledby': 'modal-title' },
  el(
    'button',
    {
      class: 'btn',
      id: 'modal-close',
      'aria-label': 'بستن',
      onclick: () => modal.close()
    },
    '✕'
  ),
  el('div', { id: 'modal-body' })
);

modal.addEventListener('click', e => {
  if (e.target === modal) modal.close();
});

function openModal(...content) {
  $('#modal-body').replaceChildren(...content);
  modal.showModal();
}

const toastEl = el('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });
let toastTimer;

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
}

document.body.prepend(
  el('a', { class: 'skip', href: '#main' }, 'پرش به محتوای اصلی'),
  el('header', { class: 'bar-wrap' }, bar),
  scene
);

document.body.append(footer, modal, toastEl);

/* ===== ۴) تم روشن/تاریک (ذخیره در LocalStorage) ===== */
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  themeBtn.setAttribute('aria-pressed', String(t === 'dark'));

  themeBtn.setAttribute(
    'aria-label',
    t === 'dark' ? 'تغییر به حالت روز' : 'تغییر به حالت شب'
  );

  try {
    localStorage.setItem('khanjar-theme', t);
  } catch (e) {
    /* حالت خصوصی */
  }
}

let savedTheme = null;

try {
  savedTheme = localStorage.getItem('khanjar-theme');
} catch (e) {}

setTheme(
  savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
);

themeBtn.addEventListener(
  'click',
  () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
);

/* ===== ۵) انیمیشن ظاهر شدن با IntersectionObserver (بدون listener اسکرول → بدون لگ)
   ===== */
const revObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) {
    e.target.classList.add('in');
    revObs.unobserve(e.target);
  }
}), { threshold: .1 });

function observeReveal(root = document) {
  root.querySelectorAll('.reveal:not(.in)').forEach(n => revObs.observe(n));
}

/* ===== ۶) FAQ انیمیشنی: ارتفاع با grid-template-rows (0fr → 1fr) نرم باز می‌شود ===== */
/* آکاردئون مشترک (FAQ و سرفصل‌ها): ترفند نرم باز شدن ارتفاع، تغییر grid-template-rows
   از 0fr به 1fr است */
let accCount = 0;

function makeAcc(q, content, i) {
  const id = 'acc' + (accCount++);

  const btn = el(
    'button',
    { class: 'faq-q', type: 'button', 'aria-expanded': 'false', 'aria-controls': id },
    q,
    el('span', { class: 'plus', 'aria-hidden': 'true' })
  );

  const item = el(
    'div',
    { class: 'card faq-item reveal', style: '--i:' + i },
    btn,
    el('div', { class: 'faq-a', id, role: 'region' }, el('div', {}, content))
  );

  btn.addEventListener(
    'click',
    () => btn.setAttribute('aria-expanded', String(item.classList.toggle('open')))
  );

  return item;
}

const faq = $('#faq-list');
if (faq) FAQS.forEach((f, i) => faq.append(makeAcc(f.q, el('p', {}, f.a), i)));

/* ===== ۷) نشانگر متحرک منو (شکل پشت لینک فعال) =====
   صفحه‌ها جدا هستند؛ پس لینک صفحه قبلی در sessionStorage می‌ماند و در صفحه جدید
   نشانگر از همان‌جا شروع می‌کند و به لینک فعال می‌لغزد. */
const pill = el('span', { class: 'pill', 'aria-hidden': 'true' });
const navEl = $('#links');
navEl.prepend(pill);
const activeA = navEl.querySelector('[aria-current]');

function place(a, animate) {
  pill.style.transition = animate ? '' : 'none';
  pill.style.width = a.offsetWidth + 'px';
  pill.style.height = a.offsetHeight + 'px';
  pill.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`;
  pill.classList.add('on');
}

if (activeA) {
  const href = activeA.getAttribute('href');
  let prev = null;

  try {
    prev = sessionStorage.getItem('khanjar-nav');
    sessionStorage.setItem('khanjar-nav', href);
  } catch (e) {}

  const prevA = prev && prev !== href ? navEl.querySelector(`[href="${prev}"]`) : null;

  /* بعد از لود فونت‌ها اندازه لینک‌ها نهایی است؛ پس همان موقع جای نشانگر را حساب
     می‌کنیم */
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    if (prevA) {
      place(prevA, false);
      pill.getBoundingClientRect();
      setTimeout(() => place(activeA, true), 60);
    } else place(activeA, false);
  });

  addEventListener('resize', () => place(activeA, false));
}

/* ===== ۸) انتقال نرم بین صفحه‌ها: خروج با بلور → صفحه جدید با بلور وارد می‌شود ===== */
requestAnimationFrame(() => document.documentElement.classList.add('ready'));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');

  if (
    !a || reduceMotion || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey
      || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')
  ) return;

  const u = new URL(a.href, location.href), dir = p => p.replace(/[^/]*$/, '');

  if (
    u.protocol !== location.protocol || u.host !== location.host
      || dir(u.pathname) !== dir(location.pathname)
  ) return; /* لینک بیرونی/tel/mailto */

  /* فقط پرش به #بخش */
  if (u.pathname === location.pathname && u.search === location.search) return;
  e.preventDefault();
  setMenu(false);
  document.documentElement.classList.add('leaving');

  setTimeout(() => {
    location.href = a.href;
  }, 280);
});

addEventListener('pageshow', e => {
  if (e.persisted) document.documentElement.classList.remove('leaving');
}); /* بازگشت با دکمه Back */

observeReveal();
