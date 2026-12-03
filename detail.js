'use strict';

/* detail.js: صفحه جزئیات دوره (course.html?id=…) و پروفایل مدرس (teacher.html?id=…)
   داده از data.js خوانده و با el() ساخته می‌شود (بدون innerHTML). */
const params = new URLSearchParams(location.search);
const row = (k, v) => el('li', {}, el('span', {}, k), el('strong', {}, v));

const panel = (title, ...kids) => el(
  'section',
  { class: 'panel' },
  el('h2', {}, title),
  ...kids
);

const notFound = (root, back) => root.replaceChildren(
  el('p', { class: 'card empty' }, 'موردی که دنبالش بودید پیدا نشد.'),
  el('p', { class: 'more' }, el('a', { class: 'btn', href: back }, 'بازگشت'))
);

const chips = arr => el('ul', { class: 'meta' }, arr.map(t => el('li', {}, t)));

/* ----- صفحه دوره ----- */
const cRoot = $('#course-root');

if (cRoot) {
  const c = COURSES.find(x => x.id === params.get('id'));
  if (!c) notFound(cRoot, 'courses.html');

  else {
    document.title = c.title + ' | خنجر';
    const ins = INSTRUCTORS.find(i => i.id === c.instructor);
    const per = Math.max(1, Math.round(c.hours / c.topics.length));
    const related = el('div', { class: 'grid' });

    refresh = () => fill(
      related,
      COURSES
        .filter(
          x => x.id !== c.id
            && (x.category === c.category || x.instructor === c.instructor)
        )
        .slice(0, 3)
        .map(courseCard)
    );

    cRoot.append(
      el(
        'nav',
        { class: 'crumbs', 'aria-label': 'مسیر صفحه' },
        el('a', { href: 'index.html' }, 'خانه'),
        ' / ',
        el('a', { href: 'courses.html' }, 'دوره‌ها'),
        ' / ' + c.title
      ),
      /* هدر افقی: متن + تصویر */
      el(
        'section',
        { class: 'card c-hero reveal in' },
        el(
          'div',
          {},
          el('span', { class: 'badge' }, c.category),
          el('h1', {}, c.title),
          el('p', { class: 'lead' }, c.about),
          chips(['⏱ ' + c.hours + ' ساعت', '📍 ' + c.mode, '🎯 ' + c.level])
        ),
        el(
          'div',
          { class: 'thumb' },
          el(
            'img',
            {
              src: 'assets/images/' + c.id + '.svg',
              alt: 'تصویر دوره ' + c.title,
              width: 400,
              height: 250
            }
          )
        )
      ),
      el(
        'div',
        { class: 'detail' },
        el(
          'div',
          {},
          panel('هدف دوره', el('p', {}, c.goal + '.')),
          panel(
            'چه چیزی یاد می‌گیرید؟',
            el('ul', { class: 'checks' }, c.outcomes.map(o => el('li', {}, o)))
          ),
          panel(
            'سرفصل‌ها',
            el(
              'div',
              { class: 'faq' },
              c.topics.map(
                (t, i) => makeAcc(
                  'بخش ' + (i + 1) + ': ' + t,
                  el(
                    'p',
                    {},
                    'حدود ' + per + ' ساعت آموزش همراه با تمرین عملی و رفع اشکال.'
                  ),
                  i
                )
              )
            )
          ),
          panel(
            'مخاطبان و پیش‌نیاز',
            el(
              'ul',
              { class: 'rows' },
              row('مخاطبان', c.audience),
              row('پیش‌نیاز', c.prereq)
            )
          ),
          ins
            && panel(
            'مدرس دوره',
            el(
              'div',
              { class: 'mini' },
              el(
                'img',
                {
                  class: 'avatar',
                  src: 'assets/images/' + ins.id + '.svg',
                  alt: 'تصویر نمونه ' + ins.name,
                  width: 84,
                  height: 84
                }
              ),
              el(
                'div',
                {},
                el('h3', {}, ins.name),
                el('p', {}, ins.role),
                el('a', { href: 'teacher.html?id=' + ins.id }, 'مشاهده پروفایل')
              )
            )
          )
        ),
        /* کارت کناری چسبان */
        el(
          'aside',
          { class: 'card aside', 'aria-label': 'اطلاعات ثبت‌نام' },
          el('div', { class: 'price' }, c.price, ' ', el('small', {}, 'تومان (نمونه)')),
          el(
            'ul',
            { class: 'rows' },
            row('مدت', c.hours + ' ساعت'),
            row('شیوه برگزاری', c.mode),
            row('سطح', c.level),
            row('ظرفیت (نمونه)', c.seats + ' نفر')
          ),
          el(
            'a',
            { class: 'btn primary', href: 'contact.html?course=' + c.id + '#register' },
            'ثبت درخواست'
          ),
          el(
            'p',
            { class: 'note' },
            'قیمت و ظرفیت نمونه است و ثبت‌نام آزمایشی انجام می‌شود.'
          )
        )
      ),
      panel('دوره‌های مرتبط'),
      related
    );

    refresh();
    observeReveal(cRoot);
  }
}

/* ----- پروفایل مدرس ----- */
const tRoot = $('#teacher-root');

if (tRoot) {
  const t = INSTRUCTORS.find(x => x.id === params.get('id'));
  if (!t) notFound(tRoot, 'instructors.html');

  else {
    document.title = t.name + ' | خنجر';
    const mine = COURSES.filter(c => t.courses.includes(c.id));
    const grid = el('div', { class: 'grid' });
    refresh = () => fill(grid, mine.map(courseCard));

    tRoot.append(
      el(
        'nav',
        { class: 'crumbs', 'aria-label': 'مسیر صفحه' },
        el('a', { href: 'index.html' }, 'خانه'),
        ' / ',
        el('a', { href: 'instructors.html' }, 'مدرسان'),
        ' / ' + t.name
      ),
      el(
        'section',
        { class: 'card t-hero reveal in' },
        el(
          'img',
          {
            class: 'avatar',
            src: 'assets/images/' + t.id + '.svg',
            alt: 'تصویر نمونه ' + t.name,
            width: 170,
            height: 170
          }
        ),
        el(
          'div',
          {},
          el('h1', {}, t.name),
          el('p', { class: 'lead' }, t.role),
          chips(t.skills),
          el(
            'div',
            { class: 'stats' },
            el('div', {}, el('b', {}, t.years + '+'), 'سال سابقه'),
            el('div', {}, el('b', {}, String(mine.length)), 'دوره'),
            el(
              'div',
              {},
              el('b', {}, String(mine.reduce((s, c) => s + c.hours, 0))),
              'ساعت آموزش'
            )
          )
        )
      ),
      el('p', { class: 'note' }, '⚠ مشخصات این مدرس نمونه است.'),
      panel('درباره مدرس', el('p', {}, t.bio)),
      panel(
        'سوابق و فعالیت‌ها',
        el('ul', { class: 'timeline' }, t.exp.map(e => el('li', {}, e)))
      ),
      panel('دوره‌های مدرس'),
      grid
    );

    refresh();
    observeReveal(tRoot);
  }
}
