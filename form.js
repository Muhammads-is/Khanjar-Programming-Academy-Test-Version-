'use strict';

/* form.js: اعتبارسنجی و فرایند آزمایشی ثبت‌نام و تماس. هیچ داده‌ای ذخیره یا ارسال
   نمی‌شود. */
/* لیست دوره‌های فرم از همان داده‌ها؛ اگر از کارت دوره آمده باشیم (?course=id) خودکار
   انتخاب می‌شود */
const courseSel = $('#course');

courseSel.append(
  el('option', { value: '' }, 'انتخاب کنید…'),
  ...COURSES.map(c => el('option', { value: c.id }, c.title))
);

courseSel.value = new URLSearchParams(location.search).get('course') || '';
const faDigits = s => s.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); /* تبدیل ارقام فارسی */

/* قوانین اعتبارسنجی: هر تابع پیام خطا یا رشته خالی (معتبر) برمی‌گرداند */
const V = {
  name: f => /^[\p{L}\s\u200c]{3,}$/u.test(f.value.trim()) ? ''
    : 'نام را فقط با حروف و حداقل ۳ حرف وارد کنید.',
  phone: f => /^09\d{9}$/.test(faDigits(f.value.trim())) ? ''
    : 'شماره موبایل باید ۱۱ رقم و مثل 09123456789 باشد.',
  course: f => f.value ? '' : 'یک دوره انتخاب کنید.',
  privacy: f => f.checked ? '' : 'برای ادامه باید اطلاعیه را تأیید کنید.',
  msg: f => f.value.trim().length >= 5 ? '' : 'پیام حداقل ۵ حرف باشد.'
};

/* اعتبارسنجی یک فیلد و نمایش خطا کنار آن (aria-invalid برای صفحه‌خوان) */
function check(field, rule) {
  const msg = rule(field);
  document.getElementById(field.id + '-err').textContent = msg;

  msg ? field
    .setAttribute('aria-invalid', 'true') : field
    .removeAttribute('aria-invalid');

  return !msg;
}

/* اتصال قوانین به فرم؛ در صورت معتبر بودن همه، onValid اجرا می‌شود */
function setupForm(form, map, onValid) {
  const fields = Object
    .entries(map)
    .map(([id, rule]) => [document.getElementById(id), rule]);

  fields.forEach(([f, r]) => f.addEventListener('blur', () => check(f, r)));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = fields.filter(([f, r]) => !check(f, r));

    if (bad.length) {
      bad[0][0].focus();
      return;
    } /* جلوگیری از ارسال + فوکوس روی اولین خطا */

    onValid();
  });
}

/* ----- فرم ثبت‌نام: ورود ← خلاصه ← تأیید نهایی ← موفقیت ----- */
const regForm = $('#reg-form'), summary = $('#summary'), regStatus = $('#reg-status');
let busy = false; /* قفل جلوگیری از ثبت چندباره */

setupForm(
  regForm,
  { name: V.name, phone: V.phone, course: V.course, privacy: V.privacy },
  () => {
    const data = [
      ['نام', $('#name').value.trim()],
      ['موبایل', $('#phone').value.trim()],
      ['دوره', $('#course').selectedOptions[0].textContent],
      ['سطح', regForm.level.value],
      ['توضیح', $('#message').value.trim() || '—']
    ];

    const confirmBtn = el(
      'button',
      { class: 'btn primary', type: 'button' },
      'تأیید نهایی (آزمایشی)'
    );

    confirmBtn.addEventListener('click', () => {
      if (busy) return;
      busy = true;
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'در حال ثبت…';

      setTimeout(() => {
        /* شبیه‌سازی عملیات ناهمزمان */
        summary.hidden = true;
        regForm.reset();
        busy = false;

        regStatus.textContent = '✅ درخواست آزمایشی شما با موفقیت ثبت شد (چیزی ارسال ' +
          'یا ذخیره نشد).';

        toast('ثبت آزمایشی انجام شد');
      }, 1000);
    });

    const editBtn = el(
      'button',
      {
        class: 'btn',
        type: 'button',
        onclick: () => {
          summary.hidden = true;
          $('#name').focus();
        }
      },
      'ویرایش'
    );

    summary.replaceChildren(
      el('h3', {}, 'خلاصه درخواست'),
      el('dl', {}, data.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)])),
      confirmBtn,
      ' ',
      editBtn
    );

    summary.hidden = false;
    regStatus.textContent = '';
    confirmBtn.focus();
  }
);

/* ----- فرم تماس (آزمایشی) ----- */
const cForm = $('#contact-form');
let cBusy = false;

setupForm(cForm, { 'c-name': V.name, 'c-phone': V.phone, 'c-msg': V.msg }, () => {
  if (cBusy) return;
  cBusy = true;
  $('#c-status').textContent = 'در حال ارسال…';

  setTimeout(() => {
    cForm.reset();
    cBusy = false;
    $('#c-status').textContent = '✅ ارسال آزمایشی انجام شد (پیام واقعی ارسال نشد).';
  }, 900);
});
