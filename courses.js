'use strict';

/* courses.js: رندر دوره‌ها و مدرسان از روی data.js + جست‌وجو/فیلتر/مرتب‌سازی +
   علاقه‌مندی */
const state = { q: '', cat: 'همه', sort: 'name' };
let favs = [];

try {
  favs = JSON.parse(localStorage.getItem('khanjar-favs')) || [];
} catch (e) {} /* فقط شناسه دوره (داده شخصی نیست) */

let refresh = () => {};

/* کارت دوره: تصویر + دسته + عنوان + توضیح + مدت/شیوه + دکمه‌ها */
function courseCard(c, i) {
  const fav = favs.includes(c.id);

  return el(
    'article',
    { class: 'card course reveal', style: '--i:' + (i % 6) },
    el(
      'div',
      { class: 'thumb' },
      el(
        'img',
        {
          src: 'assets/images/' + c.id + '.svg',
          alt: 'تصویر دوره ' + c.title,
          width: 400,
          height: 250,
          loading: 'lazy',
          decoding: 'async'
        }
      )
    ),
    el(
      'div',
      { class: 'body' },
      el('span', { class: 'badge' }, c.category),
      el('h3', {}, c.title),
      el('p', {}, c.desc),
      el(
        'ul',
        { class: 'meta' },
        el('li', {}, '⏱ ' + c.hours + ' ساعت'),
        el('li', {}, '📍 ' + c.mode)
      ),
      el(
        'div',
        { class: 'row' },
        el('a', { class: 'btn primary', href: 'course.html?id=' + c.id }, 'جزئیات'),
        el(
          'a',
          { class: 'btn', href: 'contact.html?course=' + c.id + '#register' },
          'ثبت درخواست'
        ),
        el(
          'button',
          {
            class: 'btn fav',
            type: 'button',
            'aria-pressed': String(fav),
            'aria-label': (fav ? 'حذف از' : 'افزودن به') + ' علاقه‌مندی‌ها: ' + c.title,
            onclick: () => toggleFav(c.id)
          },
          fav ? '★' : '☆'
        )
      )
    )
  );
}

function toggleFav(id) {
  favs = favs.includes(id) ? favs.filter(f => f !== id) : [...favs, id];

  try {
    localStorage.setItem('khanjar-favs', JSON.stringify(favs));
  } catch (e) {}

  toast(favs.includes(id) ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد');
  refresh();
}

function fill(box, items) {
  box.replaceChildren(...items);
  observeReveal(box);
}

/* ----- صفحه اصلی: سه دوره منتخب ----- */
const featured = $('#featured');

if (featured) {
  refresh = () => fill(featured, COURSES.slice(0, 3).map(courseCard));
  refresh();
}

/* ----- صفحه دوره‌ها: فیلتر + جست‌وجو (AND منطقی) سپس مرتب‌سازی با filter/sort ----- */
const list = $('#course-list');

if (list) {
  const getVisible = () => {
    const q = state.q.trim().toLowerCase();

    return COURSES
      .filter(c => state.cat === 'همه' || c.category === state.cat)
      .filter(
        c => !q || [c.title, c.desc, c.category, ...c.topics]
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
      .sort(
        (a, b) => state.sort === 'name' ? a.title.localeCompare(b.title, 'fa')
          : state.sort === 'hours-asc' ? a.hours - b.hours : b.hours - a.hours
      );
  };

  refresh = () => {
    const items = getVisible();

    fill(
      list,
      items.length ? items.map(courseCard)
        : [
        el('p', { class: 'empty card' }, 'دوره‌ای پیدا نشد. عبارت دیگری امتحان کنید.')
      ]
    );

    $('#count').textContent = items.length + ' دوره پیدا شد';
  };

  const filters = $('#filters');

  ['همه', ...new Set(COURSES.map(c => c.category))].forEach(cat => filters.append(
    el(
      'button',
      {
        class: 'btn',
        type: 'button',
        'aria-pressed': String(cat === 'همه'),
        onclick: e => {
          state.cat = cat;

          [...filters.children].forEach(
            b => b.setAttribute('aria-pressed', String(b === e.currentTarget))
          );

          refresh();
        }
      },
      cat
    )
  ));

  $('#search').addEventListener('input', e => {
    state.q = e.target.value;
    refresh();
  });

  $('#sort').addEventListener('change', e => {
    state.sort = e.target.value;
    refresh();
  });

  /* شبیه‌سازی بارگذاری ناهمزمان: اسکلت ← محتوا */
  list.replaceChildren(
    ...[1, 2, 3].map(() => el('div', { class: 'card skeleton', 'aria-hidden': 'true' }))
  );

  $('#count').textContent = 'در حال بارگذاری…';
  setTimeout(refresh, 600);
}

/* ----- صفحه مدرسان ----- */
const insBox = $('#instructor-list');

if (insBox) fill(
  insBox,
  INSTRUCTORS.map(
    (i, k) => el(
      'article',
      { class: 'card ins reveal', style: '--i:' + k },
      el(
        'img',
        {
          class: 'avatar',
          src: 'assets/images/' + i.id + '.svg',
          alt: 'تصویر نمونه ' + i.name,
          width: 120,
          height: 120,
          loading: 'lazy',
          decoding: 'async'
        }
      ),
      el('h3', {}, i.name),
      el('p', {}, i.role),
      el('p', { class: 'bio' }, i.bio),
      el(
        'a',
        { class: 'btn primary', href: 'teacher.html?id=' + i.id },
        'مشاهده پروفایل'
      )
    )
  )
);
