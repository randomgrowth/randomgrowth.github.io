/* أدوات مشتركة: التواريخ، المراحل، والأيقونات */
const $ = i => document.getElementById(i);
const txt = s => esc(tr(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());
const stamp = () => { const d = new Date(); return iso(d) + `T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const okDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '');
const fmt = (s, o = { day: 'numeric', month: EN ? 'short' : 'long' }, loc = LOC) => okDate(s) ? day(s).toLocaleDateString(loc, o) : '';
const near = s => { if (!okDate(s)) return 'من غير ميعاد'; const n = Math.round((day(s) - day(today())) / 864e5); return n === 0 ? 'النهارده' : n === 1 ? 'بكرة' : n === -1 ? 'امبارح' : fmt(s); };
const ago = ms => { const m = Math.max(0, Math.round((Date.now() - ms) / 6e4)); return m < 1 ? 'دلوقتي' : m < 60 ? `من ${m} د` : m < 1440 ? `من ${Math.floor(m / 60)} س` : fmt(iso(new Date(ms))); };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const count = (n, [one, two, few]) => EN && n !== 1 && n !== 2 ? `${n} ${few}` : n === 1 ? one : n === 2 ? two : `${n} ${n > 2 && n < 11 ? few : one}`;
const CARDS = EN ? ['1 card', '2 cards', 'cards'] : ['كارت', 'كارتين', 'كروت'];

const ST = [
  { a: ar('الفكرة والنص'), by: 'الكونتنت', go: 'النص خلص' },
  { a: ar('التنفيذ'), by: 'المصمم أو المونتير', go: 'الملف اتسلّم' },
  { a: ar('المراجعة'), by: 'اعتماد المدير', go: 'اعتمد وابعت للعميل', back: 'رجّعه للتنفيذ' },
  { a: ar('موافقة العميل'), by: '48 ساعة للرد', go: 'العميل وافق', back: 'العميل طلب تعديل' },
  { a: ar('جاهز للنشر'), by: 'بموافقة المدير', go: 'اتنشر' },
  { a: ar('اتنشر'), by: 'خلص' }].map(s => ({ ...s, n: tr(s.a) }));
const F = ['title', 'type', 'product', 'who', 'stage', 'batch', 'due', 'pub', 'text', 'caption', 'file', 'post', 'rev', 'sent', 'notes'];
const NUM = ['stage', 'batch', 'rev'];
const TYPES = ar(['بوست', 'ريل', 'كاروسيل', 'ستوري']);

/* التاسكات: do = اللي بينفّذ لما المدير يطلب، to = بيروح لمين لما يخلص */
const TASKN = EN ? ['1 task', '2 tasks', 'tasks'] : ['تاسك', 'تاسكين', 'تاسكات'];
const ROLES = [['account', 'الأكونت مانجر'], ['content', 'الكونتنت'], ['design', 'التصميم'], ['video', 'المونتاج'], ['media', 'الميديا باير']];
const KIND = [
  { k: 'strategy', a: ar('الاستراتيجي'), do: 'content', to: ['account', 'admin'], ask: 'review' },
  { k: 'plan', a: ar('خطة الشهر'), do: 'content', to: ['account', 'admin'], ask: 'review' },
  { k: 'copy', a: ar('نصوص المحتوى'), do: 'content', to: ['design', 'video'], ask: 'do' },
  { k: 'design', a: ar('تصميم'), do: 'design', to: ['account', 'admin'], ask: 'review' },
  { k: 'video', a: ar('فيديو'), do: 'video', to: ['account', 'admin'], ask: 'review' },
  { k: 'ad', a: ar('طلب إعلان'), do: 'media', to: ['media'], ask: 'do' },
  { k: 'report', a: ar('تقرير'), do: 'media', to: ['account', 'admin'], ask: 'review' },
  { k: 'other', a: ar('حاجة تانية'), do: '', to: [], ask: 'do' }].map(k => ({ ...k, n: tr(k.a) }));
const ASK = { do: ['مطلوب تنفيذه', 1], review: ['مراجعة وموافقة', 2], edit: ['مطلوب تعديله', 'bad'], info: ['للعلم', 0] };

/* الإعلانات: التشغيل نفسه من مدير الإعلانات، وهنا الاعتماد والمتابعة */
const AD = [{ n: 'تجهيز', c: 0 }, { n: 'مستنية الاعتماد', c: 2 }, { n: 'معتمدة', c: 4 }, { n: 'شغالة', c: 1 }, { n: 'واقفة', c: 3 }, { n: 'خلصت', c: 5 }];
/* أرقام الصفحات في تقرير العميل: بيكتبها التيم من تحليلات المنصات */
const REP = ar([['fol', 'المتابعين'], ['reach', 'الوصول'], ['vis', 'زيارات الصفحة'], ['eng', 'التفاعل'], ['msg', 'رسايل العملاء']]);
const ADP = ar(['فيسبوك وإنستجرام', 'تيك توك', 'جوجل', 'سناب شات', 'منصة تانية']), ADG = ar(['رسايل', 'مبيعات', 'عملاء محتملين', 'زيارات', 'مشاهدات', 'تفاعل']), CUR = ar(['جنيه', 'درهم', 'دينار', 'ريال', 'دولار']);

/* شهر كامل من تاريخ البداية: دفعتين، وكل كارت بميعاده */
function makeMonth(start, posts, reels, people = {}) {
  const ops = { cards: {}, steps: {} }, n = { p: 0, r: 0 }, id = start.replaceAll('-', '');
  [1, 2].forEach(b => {
    const half = x => b === 1 ? Math.ceil(x / 2) : Math.floor(x / 2), r = half(reels), t = half(posts) + r, kind = Array(t).fill('p');
    for (let k = 0; k < r; k++) kind[Math.floor((k + .5) * t / r)] = 'r';
    kind.forEach((k, i) => {
      n[k]++; const type = ar(k === 'p' ? 'بوست' : 'ريل');
      ops.cards[`${id}-${k}${n[k]}`] = { title: `${type} ${n[k]}`, type, product: '', who: people.content || '', stage: 0, batch: b, due: plus(start, b === 1 ? 8 : 16), pub: plus(start, (b === 1 ? 12 : 21) + (t > 1 ? Math.round(i * 8 / (t - 1)) : 0)), text: '', caption: '', file: '', post: '', rev: 0, sent: '', notes: '', month: start };
    });
  });
  ar([[1, 3, 'إجابات العميل والصلاحيات، وخطة الشهر من الكونتنت'], [3, 5, 'العميل يوافق على الخطة'], [5, 9, 'تنفيذ الدفعة الأولى ومراجعتها'], [9, 11, 'العميل يوافق على الدفعة الأولى'], [12, 20, 'نشر الدفعة الأولى، والتانية تروح للعميل'], [21, 29, 'نشر الدفعة التانية، والحملة لو الميزانية اتحددت'], [30, 30, 'تقرير الشهر']])
    .forEach(([a, z, title], i) => ops.steps[`${id}-s${i + 1}`] = { start: plus(start, a), end: plus(start, z), title, done: false, month: start });
  return ops;
}

const PATHS = {
  bell: 'M6 16.5V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4', chat: 'M12 4a8 8 0 0 0-6.900 12L4 20l4.200-1.100A8 8 0 1 0 12 4M9 10.500h6M9 13.500h4',
  home: 'M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z', tasks: 'M4 6.5 5.5 8 8 5M4 12.5 5.5 14 8 11M4 18.5 5.5 20 8 17M12 7h8M12 13h8M12 19h8',
  brands: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z', cal: 'M4 6.5h16V20H4zM4 10.5h16M8.5 4v4M15.5 4v4',
  team: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 19.5c.5-3.5 2.8-5.5 6-5.5s5.500 2 6 5.500M16 5.500a3 3 0 0 1 0 5.500M17.500 14.500c2 .7 3.200 2.400 3.500 5',
  gear: 'M5 7h8M17 7h2M5 12h2M11 12h8M5 17h8M17 17h2M15 5v4M9 10v4M15 15v4', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M16 16l4 4',
  plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6 6 18', out: 'M10 5H5v14h5M14 8l-4 4 4 4M10 12h10', copy: 'M9 9h10v11H9zM15 9V4H5v11h4',
  link: 'M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1', send: 'M20 4 3 11l7 3 3 7z',
  board: 'M4 5h4.500v14H4zM10 5h4.500v9H10zM16 5h4v11h-4z', table: 'M4 5h16v14H4zM4 10h16M4 14.500h16M10 5v14', info: 'M5 4h14v16H5zM8.500 9h7M8.500 13h7M8.500 16.500h4',
  money: 'M4 7h16v11H4zM4 11h16M8 15h3', doc: 'M6 4h8l4 4v12H6zM14 4v4h4M9 12h6M9 15.500h6',
  ads: 'M4 10v4h3l7 4V6l-7 4zM17 9.500a3.500 3.500 0 0 1 0 5M7 14v5', down: 'M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14', next: 'M14 6l-6 6 6 6', prev: 'M10 6l6 6-6 6', eye: 'M3 12s3.200-6 9-6 9 6 9 6-3.200 6-9 6-9-6-9-6M12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5'
};
const icon = n => `<svg class="i i-${n}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;
