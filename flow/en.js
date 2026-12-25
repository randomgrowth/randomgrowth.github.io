/* ملف متولّد من i18n/build.js. ما تعدّلش هنا. */
staticEn({"راندوم فلو":"Random Flow","الأمبراطور العظيم":"The Great Emperor","دكتور فان راندوم":"Dr. Van Random","شايف كل تاسك، وعارف مين لسه ما سلّمش.":"Sees every task. Knows who hasn’t delivered.","بتدوّر على إيه؟":"What are you looking for?","بحث":"Search","نسخة تجربة":"Demo","الإشعارات":"Notifications","القايمة":"Menu","اقفل":"Close","اسم الكارت":"Card name","الكارت ده عدّى المراجعة، والمدير بس يعدّله. تقدر تكتب كومنت تحت.":"This card is past review, so only a manager can edit it. You can still comment below.","المسؤول والمواعيد":"Owner and dates","المسؤول":"Owner","ميعاد التسليم":"Due date","ميعاد النشر":"Post date","المحتوى":"Content","المنتج أو الخدمة":"Product or service","النص على التصميم أو سكريبت الريل":"Design text or reel script","الكابشن":"Caption","انسخ الكابشن":"Copy caption","الملفات":"Files","لينك الملف (درايف)":"File link (Drive)","لينك البوست بعد النشر":"Post link once published","تفاصيل أكتر":"More details","النوع":"Type","الدفعة":"Batch","الأولى":"First","التانية":"Second","المرحلة":"Stage","تعديلات العميل":"Client revisions","اتبعت للعميل":"Sent to client","ملاحظات":"Notes","الكومنتات والنشاط":"Comments and activity","اكتب كومنت":"Write a comment","قول للتيم حاجة":"Tell the team something","ابعت الكومنت":"Send comment","حفظ":"Save","كرّره":"Duplicate","امسح":"Delete","تراجع":"Undo"});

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
const near = s => { if (!okDate(s)) return 'No date'; const n = Math.round((day(s) - day(today())) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : fmt(s); };
const ago = ms => { const m = Math.max(0, Math.round((Date.now() - ms) / 6e4)); return m < 1 ? 'Just now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : fmt(iso(new Date(ms))); };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const count = (n, [one, two, few]) => EN && n !== 1 && n !== 2 ? `${n} ${few}` : n === 1 ? one : n === 2 ? two : `${n} ${n > 2 && n < 11 ? few : one}`;
const CARDS = EN ? ['1 card', '2 cards', 'cards'] : ['card', '2 cards', 'cards'];

const ST = [
  { a: ar('الفكرة والنص'), by: 'Content', go: 'Copy is done' },
  { a: ar('التنفيذ'), by: 'Designer or editor', go: 'File delivered' },
  { a: ar('المراجعة'), by: 'Manager approval', go: 'Approve and send to client', back: 'Back to production' },
  { a: ar('موافقة العميل'), by: '48 hours to reply', go: 'Client approved', back: 'Client wants edits' },
  { a: ar('جاهز للنشر'), by: 'Manager gives the go', go: 'Mark published' },
  { a: ar('اتنشر'), by: 'Done' }].map(s => ({ ...s, n: tr(s.a) }));
const F = ['title', 'type', 'product', 'who', 'stage', 'batch', 'due', 'pub', 'text', 'caption', 'file', 'post', 'rev', 'sent', 'notes'];
const NUM = ['stage', 'batch', 'rev'];
const TYPES = ar(['بوست', 'ريل', 'كاروسيل', 'ستوري']);


const TASKN = EN ? ['1 task', '2 tasks', 'tasks'] : ['task', '2 tasks', 'tasks'];
const ROLES = [['account', 'Account manager'], ['content', 'Content'], ['design', 'Design'], ['video', 'Video editing'], ['media', 'Media buyer']];
const KIND = [
  { k: 'strategy', a: ar('الاستراتيجي'), do: 'content', to: ['account', 'admin'], ask: 'review' },
  { k: 'plan', a: ar('خطة الشهر'), do: 'content', to: ['account', 'admin'], ask: 'review' },
  { k: 'copy', a: ar('نصوص المحتوى'), do: 'content', to: ['design', 'video'], ask: 'do' },
  { k: 'design', a: ar('تصميم'), do: 'design', to: ['account', 'admin'], ask: 'review' },
  { k: 'video', a: ar('فيديو'), do: 'video', to: ['account', 'admin'], ask: 'review' },
  { k: 'ad', a: ar('طلب إعلان'), do: 'media', to: ['media'], ask: 'do' },
  { k: 'report', a: ar('تقرير'), do: 'media', to: ['account', 'admin'], ask: 'review' },
  { k: 'other', a: ar('حاجة تانية'), do: '', to: [], ask: 'do' }].map(k => ({ ...k, n: tr(k.a) }));
const ASK = { do: ['To do', 1], review: ['Review and approve', 2], edit: ['Needs edits', 'bad'], info: ['FYI', 0] };


const AD = [{ n: 'Draft', c: 0 }, { n: 'Awaiting approval', c: 2 }, { n: 'Approved', c: 4 }, { n: 'Live', c: 1 }, { n: 'Paused', c: 3 }, { n: 'Ended', c: 5 }];

const REP = ar([['fol', 'المتابعين'], ['reach', 'الوصول'], ['vis', 'زيارات الصفحة'], ['eng', 'التفاعل'], ['msg', 'رسايل العملاء']]);
const ADP = ar(['فيسبوك وإنستجرام', 'تيك توك', 'جوجل', 'سناب شات', 'منصة تانية']), ADG = ar(['رسايل', 'مبيعات', 'عملاء محتملين', 'زيارات', 'مشاهدات', 'تفاعل']), CUR = ar(['جنيه', 'درهم', 'دينار', 'ريال', 'دولار']);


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


const FACES = (() => {
  const D = '#1d2331', eye = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${D}"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${r * .32}" fill="#fff"/>`, line = (d, c = D, w = 2.2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shades = (y, c = D) => `<path d="M14 ${y}h36v3a8 8 0 0 1-15.600 2.400q-2.400-2-4.800 0A8 8 0 0 1 14 ${y + 3}z" fill="${c}"/><path d="M19 ${y + 2.5}l5 0M38 ${y + 2.5}l5 0" stroke="#fff" stroke-opacity=".55" stroke-width="1.800" stroke-linecap="round"/>`;
  return {
    dr: ['Dr. Van Random', D, '<image href="dr-face.webp" width="64" height="64"/>'],
    widow: ['Black Widow', '#5e1a17', '<image href="widow-face.webp" width="64" height="64"/>'],
    cat: ['Chill cat', '#c9b3ff', `<path d="M13 33 14 11l14 9M51 33 50 11l-14 9" fill="#323a4d"/><path d="M17.500 24l.8-7 5 3.500M46.500 24l-.8-7-5 3.500" fill="#ff8fb8"/><ellipse cx="32" cy="37" rx="21.500" ry="18" fill="#323a4d"/>${shades(30, '#ff4f93')}<path d="M29.800 43.500h4.400L32 46z" fill="#ff8fb8"/>${line('M32 46v1.500q-2.600 3-5.400.6M32 47.500q2.600 3 5.400.6', '#fff', 1.700)}`],
    bot: ['Robot', '#5fd4e0', `${line('M32 18V11', D, 2.6)}<circle cx="32" cy="9.500" r="3.500" fill="#ff5b5b"/><rect x="7" y="28" width="7" height="13" rx="3" fill="#8b53fe"/><rect x="50" y="28" width="7" height="13" rx="3" fill="#8b53fe"/><rect x="12" y="17" width="40" height="35" rx="11" fill="#f5f6fb"/><rect x="17" y="24" width="30" height="14" rx="7" fill="${D}"/><circle cx="25.500" cy="31" r="3.300" fill="#5ef2c0"/><circle cx="38.500" cy="31" r="3.300" fill="#5ef2c0"/>${line('M26 44.500q6 4 12 0', '#8b53fe', 2.4)}`],
    alien: ['Alien', '#3b2b86', `${line('M22 16l-5-8M42 16l5-8', '#8fe36f', 2.6)}<circle cx="16.500" cy="7.500" r="3" fill="#ffd34d"/><circle cx="47.500" cy="7.500" r="3" fill="#ffd34d"/><path d="M32 12c14 0 22 8.500 22 19 0 12-12 24-22 24S10 43 10 31c0-10.500 8-19 22-19z" fill="#8fe36f"/><ellipse cx="22.500" cy="33" rx="5.200" ry="7.600" transform="rotate(-24 22.500 33)" fill="${D}"/><ellipse cx="41.500" cy="33" rx="5.200" ry="7.600" transform="rotate(24 41.500 33)" fill="${D}"/><circle cx="24.500" cy="29.500" r="1.700" fill="#fff"/><circle cx="42.500" cy="29.500" r="1.700" fill="#fff"/>${line('M28 46.500q4 3 8 0')}`],
    ghost: ['Ghost', '#8b53fe', `<path d="M13 56V30a19 19 0 0 1 38 0v26l-6.300-5-6.400 5-6.300-5-6.300 5-6.400-5z" fill="#fff"/>${eye(25, 29, 3.4)}${eye(39, 29, 3.4)}<circle cx="19.500" cy="36" r="2.800" fill="#ffc2da"/><circle cx="44.500" cy="36" r="2.800" fill="#ffc2da"/><path d="M27 36h10a5 5 0 0 1-10 0z" fill="${D}"/><path d="M29.500 39.500a3 2.500 0 0 1 5 0 5 5 0 0 1-5 0z" fill="#ff6f9f"/>`],
    bear: ['Teddy', '#ffc93c', `<circle cx="16.500" cy="21" r="7.500" fill="#8a5a3c"/><circle cx="47.500" cy="21" r="7.500" fill="#8a5a3c"/><circle cx="32" cy="36" r="20" fill="#8a5a3c"/>${line('M12.500 35a19.500 19.500 0 0 1 39 0', D, 4)}<rect x="7.500" y="31" width="8.500" height="14" rx="4.200" fill="#ff4f93"/><rect x="48" y="31" width="8.500" height="14" rx="4.200" fill="#ff4f93"/><ellipse cx="32" cy="43" rx="9.500" ry="7.500" fill="#efd3b1"/>${eye(24.5, 33)}${eye(39.5, 33)}<ellipse cx="32" cy="40" rx="3.200" ry="2.300" fill="${D}"/>${line('M32 42.500v1.500q-2 2.200-4 .5M32 44q2 2.200 4 .5', D, 1.700)}`],
    penguin: ['Penguin', '#9fe0ff', `<path d="M32 9c13 0 20 10 20 23v22H12V32C12 19 19 9 32 9z" fill="#2b3040"/><path d="M32 26c3-7 15-6 15 6 0 9-8 15-15 15s-15-6-15-15c0-12 12-13 15-6z" fill="#fff"/>${eye(25, 31)}${eye(39, 31)}<path d="M27 35.500q5-3 10 0L32 41z" fill="#ff9f1c"/><path d="M12 47q20 9 40 0v8H12z" fill="#ff5b5b"/><path d="M40 50h8v10h-8z" fill="#e04545"/>`],
    ninja: ['Ninja', '#ff6b7d', `<path d="M49 25l11-7-2 9 4 5z" fill="#ffd34d"/><circle cx="32" cy="34" r="21" fill="#2b3040"/><path d="M12 27.500q20-7 40 0v11q-20 5-40 0z" fill="#f3c9a0"/><path d="M11.500 28a21 21 0 0 1 41 0q-20-7-41 0z" fill="#ffd34d"/><path d="M13.500 24a21 21 0 0 1 37 0q-18-6-37 0z" fill="#2b3040"/>${line('M19 30.500l8 2.500M45 30.500l-8 2.500', D, 2.6)}${eye(24.5, 35.5)}${eye(39.5, 35.5)}`],
    frog: ['Frog king', '#ffcfe1', `<path d="M22 13l5 5 5-9 5 9 5-5-2 11H24z" fill="#ffb703"/><circle cx="18" cy="26" r="8.500" fill="#4cc26a"/><circle cx="46" cy="26" r="8.500" fill="#4cc26a"/><ellipse cx="32" cy="39" rx="23" ry="17" fill="#4cc26a"/><circle cx="18" cy="26" r="5.500" fill="#fff"/><circle cx="46" cy="26" r="5.500" fill="#fff"/>${eye(19, 26.500, 3)}${eye(45, 26.500, 3)}${line('M17 40q15 12 30 0', D, 2.600)}<circle cx="14.500" cy="38" r="3" fill="#ff8fb8"/><circle cx="49.500" cy="38" r="3" fill="#ff8fb8"/>`],
    avo: ['Avocado', '#ffe89a', `<path d="M32 6c9 0 11 9 14 17 2.500 6 7 10 7 18 0 10-9 17-21 17s-21-7-21-17c0-8 4.500-12 7-18 3-8 5-17 14-17z" fill="#3f7d3a"/><path d="M32 11.500c6 0 7.500 7 10 14 2 6 6 9 6 15.500C48 48.500 41 53 32 53s-16-4.500-16-12c0-6.500 4-9.500 6-15.500 2.500-7 4-14 10-14z" fill="#dcee8c"/><circle cx="32" cy="43" r="7.500" fill="#8a5a3c"/><circle cx="29.500" cy="40.500" r="2" fill="#b98360"/>${eye(26.5, 26)}${eye(37.5, 26)}${line('M28.500 31q3.500 3 7 0', D, 2)}`],
    gamer: ['Gamer', '#5b9dff', `<path d="M12 64q2-13 20-13t20 13z" fill="#ff4f93"/><path d="M27 44h10v9a5 5 0 0 1-10 0z" fill="#e0a77c"/><ellipse cx="32" cy="33" rx="15.500" ry="17" fill="#f3c39b"/><path d="M15 32c-2-16 7-23 18-23 12 0 18 9 16 23l-4-8-6 2-4-4-7 4-7-2z" fill="#3a2a22"/>${line('M14.500 33a17.500 19 0 0 1 35 0', D, 3.500)}<rect x="10" y="30" width="8" height="13" rx="4" fill="#5ef2c0"/><rect x="46" y="30" width="8" height="13" rx="4" fill="#5ef2c0"/>${line('M15 43q2 6 10 5', D, 2)}${eye(26, 33)}${eye(38, 33)}${line('M28 41q4 3.500 8 0', D, 2)}`],
    veil: ['Hijab and charisma', '#ffc4a8', `<path d="M8 64q0-14 11-17h26q11 3 11 17z" fill="#5a2fc4"/><path d="M32 7c14 0 21 10 21 24 0 9-2 17-7 22H18c-5-5-7-13-7-22C11 17 18 7 32 7z" fill="#7c4df0"/><path d="M32 15c9.500 0 14 7 14 16.500C46 42 39.500 49 32 49s-14-7-14-17.500C18 22 22.500 15 32 15z" fill="#f0bd95"/><path d="M18 27c1-8 6-13 14-13s13 5 14 13q-14-8-28 0z" fill="#6a3bdc"/>${shades(28)}<path d="M27.500 41q4.500 4.500 9 0-4.500-2-9 0z" fill="#e0355f"/>`],
    cap: ['Captain Cap', '#7ee0b0', `<path d="M12 64q2-13 20-13t20 13z" fill="#ffb703"/><path d="M27 44h10v9a5 5 0 0 1-10 0z" fill="#a86f45"/><ellipse cx="32" cy="35" rx="15.500" ry="16.500" fill="#c68a5b"/><path d="M17 38q1 14 15 14t15-14q-3 6-8 6-7-3-14 0-5 0-8-6z" fill="#3a2a22"/><path d="M15 27c0-11 7-18 17-18s17 7 17 18q-17-6-34 0z" fill="#ff5b5b"/><path d="M14 28q18-8 36 0l6 2q1 3-3 3-21-8-39-1z" fill="#d93d3d"/>${eye(26, 34.500)}${eye(38, 34.500)}${line('M28.500 45.500q3.500 2 7 0', '#fff', 2)}`],
    curl: ['Curly', '#d5f27a', `<path d="M12 64q2-13 20-13t20 13z" fill="#1fa7b8"/><g fill="#4a2c20"><circle cx="16" cy="28" r="9"/><circle cx="22" cy="17" r="9"/><circle cx="33" cy="13" r="9"/><circle cx="43" cy="18" r="9"/><circle cx="48" cy="29" r="9"/><circle cx="48" cy="41" r="8"/><circle cx="16" cy="41" r="8"/></g><path d="M27 44h10v9a5 5 0 0 1-10 0z" fill="#b87a50"/><ellipse cx="32" cy="35" rx="14.500" ry="16" fill="#d8986b"/><path d="M18 30q3-10 14-10t14 10q-7-6-14-6t-14 6z" fill="#4a2c20"/>${eye(26, 34)}${eye(38, 34)}<circle cx="22.500" cy="40" r="2.600" fill="#f08d86"/><circle cx="41.500" cy="40" r="2.600" fill="#f08d86"/><path d="M27 41h10a5 5 0 0 1-10 0z" fill="#fff"/>`]
  };
})();
const faceSvg = k => `<svg viewBox="0 0 64 64" aria-hidden="true">${FACES[k][2]}</svg>`;

const FACE_MAX = 40000, okPic = v => /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v || '') && v.length <= FACE_MAX;
async function shrink(file) {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), s = Math.min(b.width, b.height), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 160;
  x.fillStyle = '#fff'; x.fillRect(0, 0, 160, 160); x.imageSmoothingQuality = 'high'; x.drawImage(b, (b.width - s) / 2, (b.height - s) * .3, s, s, 0, 0, 160, 160);
  for (const t of ['image/webp', 'image/jpeg']) for (const q of [.85, .7, .5]) { const v = c.toDataURL(t, q); if (okPic(v)) return v; } throw Error('too-big');
}

const skin = (v, u) => u || okPic(v) ? `<img src="${u || v}" alt="">` : Object.hasOwn(FACES, v || '') ? faceSvg(v) : '';


async function firebaseStore(cfg) {
  const lib = async (s, n = 2) => { try { return await import(`https://www.gstatic.com/firebasejs/13.5.1/firebase-${s}.js`); } catch (e) { if (!n) throw e; await new Promise(r => setTimeout(r, 1500)); return lib(s, n - 1); } }; 
  const [A, U, D] = await Promise.all(['app', 'auth', 'firestore'].map(s => lib(s)));
  const app = A.initializeApp(cfg), auth = U.getAuth(app), db = D.getFirestore(app), ref = p => D.doc(db, p);
  auth.languageCode = 'ar';
  let tell, turn = 0; const map = u => u && { email: (u.email || '').toLowerCase(), name: u.displayName || '', verified: u.emailVerified };
  const row = d => { const v = d.data({ serverTimestamps: 'estimate' }); if (v.at?.toMillis) v.at = v.at.toMillis(); return { ...v, id: d.id }; };
  const keep = on => U.setPersistence(auth, on ? U.browserLocalPersistence : U.browserSessionPersistence);
  return {
    demo: false,
    onUser(cb) {
      tell = cb; U.onAuthStateChanged(auth, async u => {
        const n = ++turn; 
        if (u?.emailVerified) try { if (!(await u.getIdTokenResult()).claims.email_verified) await u.getIdToken(true); } catch (e) { console.error(e); }
        if (n === turn) cb(map(u));
      });
    },
    renew: () => auth.currentUser.getIdToken(true),
    async google(on) { await keep(on); const g = new U.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' }); return U.signInWithPopup(auth, g); },
    async signIn(mail, pass, on) { await keep(on); return U.signInWithEmailAndPassword(auth, mail, pass); },
    async signUp(mail, pass, on) { await keep(on); const r = await U.createUserWithEmailAndPassword(auth, mail, pass); try { await U.sendEmailVerification(r.user); } catch (e) { console.error(e); throw Object.assign(Error('verify-not-sent'), { code: 'verify-not-sent' }); } },
    resend: () => U.sendEmailVerification(auth.currentUser),
    async verified() { await auth.currentUser.reload(); await auth.currentUser.getIdToken(true); tell(map(auth.currentUser)); return auth.currentUser.emailVerified; },
    reset: mail => U.sendPasswordResetEmail(auth, mail),
    signOut: () => U.signOut(auth),
    doc: (p, cb, er) => D.onSnapshot(ref(p), s => cb(s.exists() ? row(s) : null), er),
    col(p, cb, er, o = {}) {
      const c = []; if (o.where) c.push(D.where(o.where[0], '==', o.where[1])); if (o.latest) c.push(D.orderBy(o.by || 'at', 'desc'), D.limit(o.latest));
      return D.onSnapshot(D.query(D.collection(db, p), ...c), s => cb(s.docs.map(row)), er);
    },
    run(ops) {
      const b = D.writeBatch(db);
      ops.forEach(o => o.set ? b.set(ref(o.set), o.data) : o.patch ? b.update(ref(o.patch), o.data) : o.del ? b.delete(ref(o.del))
        : b.set(D.doc(D.collection(db, `brands/${o.log}/log`)), { ...o.data, by: auth.currentUser.email.toLowerCase(), at: D.serverTimestamp() }));
      return b.commit();
    }
  };
}

function demoStore() {
  const key = 'random-flow-demo-5', ses = 'random-flow-demo-user', subs = new Set(); let all, tell;
  try { all = JSON.parse(localStorage.getItem(key)); } catch { }
  if (!all) all = demoData();
  const copy = v => { const x = JSON.parse(JSON.stringify(v)); if (EN && x.name) x.name = tr(x.name); return x; }, me = () => { try { return sessionStorage.getItem(ses) || ''; } catch { return ''; } };
  const user = () => { const e = me(), m = all['members/' + e]; return m ? { email: e, name: tr(m.name), verified: true } : null; };
  const watch = g => { subs.add(g); queueMicrotask(() => subs.has(g) && g()); return () => subs.delete(g); };
  const kids = p => Object.entries(all).filter(([k]) => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/')).map(([k, v]) => ({ ...copy(v), id: k.split('/').pop() }));
  
  const allow = (p, v) => {
    const id = me(), u = all['members/' + id]; if (u?.role === 'admin' || (u && p === 'faces/' + id)) return;
    const [, b, k] = p.match(/^brands\/([^/]+)\/(cards|log|tasks|ads|reports)\//) || [], was = all[p], on = b && u?.brands.includes(b), only = l => [...new Set([...Object.keys(was), ...Object.keys(v)])].every(x => was[x] === v[x] || l.includes(x));
    const ok = on && { cards: () => v && v.stage <= 2 && !(was?.stage > 2), log: () => v && !was,
      tasks: () => !was ? v.by === id && !v.done : !v ? was.by === id && !was.done : (was.to === id && only(['done', 'doneAt', 'res'])) || (was.by === id && !was.done && only(['due'])),
      reports: () => v && all['brands/' + b].team?.account === id,
      ads: () => all['brands/' + b].team?.media === id && (!v ? was.st < 2 : v.st < 2 || (was?.st > 1 && v.budget === was.budget && v.cur === was.cur)) }[k]();
    if (!ok) throw Error('permission-denied');
  };
  addEventListener('storage', e => { if (e.key === key && e.newValue) { all = JSON.parse(e.newValue); [...subs].forEach(s => s()); } });
  return {
    demo: true, people: () => kids('members').map(m => ({ ...m, v: all['faces/' + m.id]?.v })),
    onUser(cb) { tell = cb; cb(user()); },
    enter(e) { sessionStorage.setItem(ses, e); tell(user()); },
    async signOut() { sessionStorage.removeItem(ses); tell(null); },
    doc: (p, cb) => watch(() => cb(all[p] ? { ...copy(all[p]), id: p.split('/').pop() } : null)),
    col: (p, cb, er, o = {}) => watch(() => { let l = kids(p); if (o.where) l = l.filter(x => x[o.where[0]] === o.where[1]); if (o.latest) { const k = o.by || 'at'; l = l.sort((a, b) => b[k] - a[k]).slice(0, o.latest); } cb(l); }),
    async run(ops) {
      const next = { ...all };
      ops.forEach(o => {
        const p = o.set || o.patch || o.del || `brands/${o.log}/log/${uid('l')}`;
        if (o.patch && !next[p]) throw Error('not-found');
        const v = o.del ? null : o.patch ? { ...next[p], ...copy(o.data) } : o.set ? copy(o.data) : { ...copy(o.data), by: me(), at: Date.now() };
        allow(p, v); v ? next[p] = v : delete next[p];
      });
      all = next; try { localStorage.setItem(key, JSON.stringify(all)); } catch { } [...subs].forEach(s => s());
    }
  };
}

function demoData() {
  const all = {}, team = { account: 'account@demo', content: 'content@demo', design: 'design@demo', video: 'video@demo', media: 'media@demo' }, ids = ['demo1', 'demo2', 'demo3'];
  [['manager@demo', 'مدير تجريبي', 'admin', 'مدير', []], ['content@demo', 'كونتنت تجريبي', 'team', 'كونتنت', ids], ['design@demo', 'مصمم تجريبي', 'team', 'مصمم', ids], ['video@demo', 'مونتير تجريبي', 'team', 'مونتير', ids.slice(0, 2)], ['account@demo', 'أكونت تجريبي', 'team', 'أكونت مانجر', ids], ['media@demo', 'ميديا باير تجريبي', 'team', 'ميديا باير', ids]]
    .forEach(([e, name, role, job, brands]) => all['members/' + e] = { name, role, job, brands });
  [['manager', 'dr'], ['content', 'cat'], ['design', 'curl'], ['video', 'cap'], ['account', 'veil']].forEach(([e, v]) => all[`faces/${e}@demo`] = { v });
  [['demo1', 'كافيه تجريبي', 0, -13, 8, 4, [5, 4, 3, 2, 1, 1]], ['demo2', 'عيادة تجريبية', 3, -6, 12, 8, [2, 1, 1, 0]], ['demo3', 'متجر تجريبي', 5, -21, 8, 4, [5, 5, 5, 5, 5, 4, 3, 3, 2, 1]]].forEach(([b, name, color, off, p, r, stages]) => {
    const start = plus(today(), off), m = makeMonth(start, p, r, team);
    all['brands/' + b] = { name, color, months: [start], archived: false, team, links: {}, notes: '' };
    Object.entries(m.cards).forEach(([id, c], i) => {
      c.stage = stages[i] ?? 0; const s = c.stage;
      if (s) { c.who = c.type === ar('ريل') ? team.video : team.design; c.text = 'نص تجريبي للكارت'; c.caption = 'كابشن تجريبي'; }
      c.moved = plus(today(), -((i * 3 + color) % 5));
      if (s > 1) c.file = 'https://example.com/file'; if (s > 4) c.post = 'https://example.com/post';
      if (s === 3) { const d = new Date(Date.now() - (i % 2 ? 52 : 9) * 36e5); c.sent = iso(d) + `T${pad(d.getHours())}:00`; }
      all[`brands/${b}/cards/${id}`] = c;
      if (s && i < 5) all[`brands/${b}/log/l${i}`] = { card: id, title: c.title, kind: 'move', text: ST[s].a, by: s > 2 ? 'manager@demo' : c.who, at: Date.now() - (i * 7 + off * -1) * 36e5 / 2 };
    });
    Object.entries(m.steps).forEach(([id, s]) => all[`brands/${b}/steps/${id}`] = { ...s, done: s.end < today() });
  });
  const T = (b, i, title, kind, ask, by, to, due, o = {}) => all[`brands/${b}/tasks/t${i}`] = { title, note: '', link: '', kind, ask, next: '', to: to + '@demo', by: by + '@demo', due: plus(today(), due), g: `g${b}${o.g || i}`, card: '', at: Date.now() - i * 5e6, done: false, doneAt: 0, res: '', ...o.x };
  const done = (h, res = '') => ({ done: true, doneAt: Date.now() - h * 36e5, res });
  T('demo2', 1, 'الاستراتيجي', 'strategy', 'review', 'content', 'account', 1, { x: { link: 'https://example.com/strategy', note: 'ملاحظة تجريبية' } }); T('demo2', 2, 'الاستراتيجي', 'strategy', 'review', 'content', 'manager', 1, { g: 1, x: { at: Date.now() - 5e6, link: 'https://example.com/strategy' } });
  T('demo2', 3, 'خطة الشهر', 'plan', 'do', 'manager', 'content', 2, { x: { next: 'plan' } }); T('demo1', 4, 'تصميم غلاف الهايلايتس', 'design', 'do', 'account', 'design', 0, { x: { next: 'design' } }); T('demo1', 5, 'فيديو تعريفي', 'video', 'edit', 'account', 'video', -1);
  T('demo3', 6, 'طلب إعلان', 'ad', 'do', 'account', 'media', 1); T('demo1', 7, 'تقرير', 'report', 'review', 'media', 'account', 0); T('demo3', 8, 'صور المنتجات', 'other', 'do', 'content', 'design', -3, { x: done(20) }); T('demo1', 9, 'خطة الشهر', 'plan', 'review', 'content', 'manager', -9, { x: done(60, 'ok') });
  const A = (b, i, name, st, budget, spent, results, from, to, upd, goal = 'رسايل') => all[`brands/${b}/ads/a${i}`] = { name, platform: ADP[i % 2], goal, budget, cur: 'جنيه', start: plus(today(), from), end: plus(today(), to), audience: '', link: '', spent, results, notes: '', st, by: 'media@demo', at: Date.now() - i * 9e6, upd: plus(today(), upd) };
  A('demo1', 1, 'حملة تجريبية 1', 3, 3000, 1250, 48, -6, 4, -4); A('demo1', 2, 'حملة تجريبية 2', 1, 2000, 0, 0, 2, 12, 0, 'زيارات'); A('demo3', 3, 'حملة تجريبية 3', 5, 1500, 1480, 37, -20, -8, -8); A('demo3', 4, 'حملة تجريبية 4', 2, 2500, 0, 0, 1, 11, 0, 'مبيعات'); A('demo2', 5, 'حملة تجريبية 5', 0, 1000, 0, 0, 5, 15, 0, 'تفاعل');
  
  const M = (b, total, pays, due) => { const month = all['brands/' + b].months[0]; all[`money/${b}_${month}`] = { brand: b, month, total, cur: 'جنيه', due: plus(today(), due), pays: pays.map(([n, d]) => ({ n, d: plus(today(), d) })), note: '' }; };
  M('demo1', 1000, [[1000, -13]], -13); M('demo2', 2000, [[1000, -6]], 9);
  all[`brands/demo3/reports/${all['brands/demo3'].months[0]}`] = { sum: 'ده ملخص تجريبي للشهر.\nبيتكتب فيه اللي حصل واللي اتعلمناه.', next: 'ده نص تجريبي لخطة الشهر الجاي.', nums: { fol: [1200, 1100], reach: [8000, 9000] }, by: 'account@demo', at: Date.now() };
  return all;
}


const Scene = (() => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement;
  const saved = () => { try { return localStorage.getItem('flow-motion') || ''; } catch { return ''; } };
  const moving = () => (saved() || (mq.matches ? 'off' : 'on')) === 'on';
  
  const GEM = {
    bolt: '<path d="M58 6 22 56h22l-8 38 42-54H54z"/>', play: '<path d="M30 20v60l50-30z"/>', heart: '<path d="M50 86C22 66 10 50 10 34a20 20 0 0 1 40-6 20 20 0 0 1 40 6c0 16-12 32-40 52z"/>',
    arrow: '<path class="ln" d="M12 78C26 62 36 72 50 54S72 36 84 22M62 18h26v26"/>', check: '<path class="ln" d="M18 52l22 22 42-46"/>',
    mega: '<path d="M14 40h20L78 16v68L34 62H14z"/><path d="M28 64h16l6 26H34z"/><path class="ln thin" d="M90 38q7 12 0 24"/>', star: '<path d="M50 4c5 30 16 41 46 46-30 5-41 16-46 46-5-30-16-41-46-46 30-5 41-16 46-46z"/>'
  };
  const gem = (n, d = 9) => `<svg class="gem" viewBox="-12 -10 124 134">${Array.from({ length: d }, (_, i) => `<g class="sd" transform="translate(${((d - i) * .5).toFixed(1)} ${((d - i) * 1.5).toFixed(1)})">${GEM[n]}</g>`).join('')}<g class="fc">${GEM[n]}</g><g class="hl">${GEM[n]}</g></svg>`;
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gF" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#e3d2ff"/><stop offset=".42" stop-color="#a676ff"/><stop offset="1" stop-color="#6a2fe0"/></linearGradient><linearGradient id="gFl" gradientUnits="userSpaceOnUse" x1="10" y1="10" x2="70" y2="96"><stop offset="0" stop-color="#e3d2ff"/><stop offset=".42" stop-color="#a676ff"/><stop offset="1" stop-color="#6a2fe0"/></linearGradient></defs></svg>';
  
  const PIECES = [
    ['post gl', [13, 24], [13, 50], 1, -8, `<div class="ph">${gem('arrow')}</div><i></i><i></i>`],
    ['reel gl', [88, 50], [87, 50], 1.25, 6, `${gem('play')}<i class="prog"></i>`],
    ['day gl', [84, 17], null, .8, 5, '<b></b><strong></strong>'],
    ['say gl', [14, 87], null, 1.15, -3, 'Make the logo bigger'],
    ['job gl', [50, 91], null, 1.35, 2, `<div><b>Reel 3</b><span></span></div><em></em><u>${gem('check', 6)}</u>`],
    ['g3', [10, 57], null, 1.1, -14, gem('bolt')], ['g3 big', [86, 83], null, .95, 9, gem('mega')], ['g3 sm', [31, 12], null, .5, 12, gem('heart', 7)],
    ['bit', [68, 8], [67, 13], .4, 0, gem('star', 0)], ['bit s', [27, 40], [8, 91], .45, 0, gem('star', 0)], ['bit s', [73, 68], [92, 90], .5, 0, gem('star', 0)]
  ];
  const STEPS = [['Idea and copy', 20], ['Production', 45], ['Review', 65], ['Client approval', 82], ['Published', 100]];
  let box, list = [], raf = 0, last = 0, step = 0, tick = 0, held = null; const ptr = { x: 0, y: 0, on: false };

  function build() {
    box = document.getElementById('scene');
    box.innerHTML = DEFS + `<svg class="grow" viewBox="0 0 800 900" preserveAspectRatio="none"><path pathLength="1" d="M-20 860C120 800 150 560 300 590S470 420 560 440 700 250 830 60"/></svg>` + PIECES.map(p => `<div class="fl ${p[0]}">${p[5]}</div>`).join('');
    const now = new Date(); box.querySelector('.day b').textContent = now.toLocaleDateString(LOC, { month: 'long' }); box.querySelector('.day strong').textContent = now.getDate();
    list = [...box.querySelectorAll('.fl')].map((el, i) => ({ el, d: PIECES[i][3], tilt: PIECES[i][4], big: PIECES[i], x: 0, y: 0, vx: 0, vy: 0, ph: i * 1.7 }));
    box.addEventListener('pointerdown', e => { const p = list.find(p => p.el === e.target.closest('.fl')); if (!p || !moving()) return; held = p; p.el.setPointerCapture(e.pointerId); p.el.classList.add('held'); });
    addEventListener('pointerup', () => { held?.el.classList.remove('held'); held = null; });
    addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = e.pointerType === 'mouse' || !!held; }, { passive: true });
    addEventListener('resize', layout); document.addEventListener('visibilitychange', run); mq.addEventListener('change', apply); status();
  }
  function layout() {
    if (!box || !box.offsetWidth) return; const w = box.offsetWidth, h = box.offsetHeight, small = innerWidth <= 860; box.style.setProperty('--k', small ? Math.min(.5, h / 440) : Math.min(1.1, Math.max(.6, Math.min(w / 790, h / 920))));
    list.forEach(p => { const at = small ? p.big[2] : p.big[1]; p.el.hidden = !at; if (!at) return; p.hx = at[0] / 100 * w; p.hy = at[1] / 100 * h; if (!p.x || !moving()) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; } paint(p, 0); });
  }
  const paint = (p, t) => { p.el.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) translate(-50%,-50%) rotate(${(p.tilt + Math.sin(t * .5 + p.ph) * 3 + Math.max(-14, Math.min(14, p.vx * .03))).toFixed(2)}deg) scale(var(--k))`; };
  function frame(ms) {
    const dt = Math.min(.033, (ms - last) / 1000 || .016), t = ms / 1000, w = box.offsetWidth, h = box.offsetHeight; last = ms;
    for (const p of list) {
      if (p.el.hidden) continue;
      if (p === held) { p.vx = (ptr.x - p.x) * 14; p.vy = (ptr.y - p.y) * 14; }
      else {
        let tx = p.hx + Math.sin(t * .55 + p.ph) * 13 * p.d, ty = p.hy + Math.cos(t * .7 + p.ph * 1.3) * 17 * p.d;
        if (ptr.on) { tx -= (ptr.x - w / 2) * .022 * p.d; ty -= (ptr.y - h / 2) * .022 * p.d; const dx = p.x - ptr.x, dy = p.y - ptr.y, r = Math.hypot(dx, dy) || 1; if (r < 150) { const f = (150 - r) * .16; tx += dx / r * f; ty += dy / r * f; } }
        p.vx += ((tx - p.x) * 16 - p.vx * 4.500) * dt; p.vy += ((ty - p.y) * 16 - p.vy * 4.500) * dt;
      }
      p.x += p.vx * dt; p.y += p.vy * dt; paint(p, t);
    }
    if (ms - tick > 2300) { if (tick) { step = (step + 1) % STEPS.length; status(); } tick = ms; }
    raf = requestAnimationFrame(frame);
  }
  function status() { const j = box.querySelector('.job'), [n, v] = STEPS[step]; j.querySelector('span').textContent = n; j.querySelector('em').style.setProperty('--v', v / 100); box.classList.toggle('won', step === 4); }
  const shown = () => box && !document.getElementById('login').hidden && !document.hidden;
  function run() { cancelAnimationFrame(raf); raf = 0; if (shown() && moving()) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function apply() { root.dataset.motion = moving() ? 'on' : 'off'; layout(); run(); }

  function burst(x = innerWidth / 2, y = innerHeight / 2) {
    if (!moving()) return; const c = ['#8b53fe', '#a852e6', '#d9c8ff', '#ffffff'];
    for (let i = 0; i < 22; i++) {
      const e = document.createElement('i'), a = Math.random() * 6.28, r = 70 + Math.random() * 150; e.className = 'pop'; e.style.cssText = `left:${x}px;top:${y}px;background:${c[i % 4]};border-radius:${i % 3 ? 3 : 50}px`; document.body.append(e);
      e.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 50}px) rotate(${a * 90}deg) scale(1)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * r * 1.15}px,${Math.sin(a) * r + 90}px) rotate(${a * 180}deg) scale(.7)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.16,.8,.4,1)' }).onfinish = () => e.remove();
    }
  }
  const SKY = ['bolt', 'mega', 'heart', 'play', 'star', 'arrow'];
  function sky() { document.getElementById('sky').innerHTML = SKY.map((n, i) => gem(n, 7).replace('class="gem"', `class="gem s${i + 1}"`)).join('') + '<i id="lit"></i>'; }

  
  const pick = () => { try { return localStorage.getItem('flow-cursor') || ''; } catch { return ''; } };
  function mouse() {
    root.dataset.cursor = pick() === 'off' ? 'off' : 'on'; const lit = document.getElementById('lit'); let x = 0, y = 0, q = 0;
    if (mouse.on) return; mouse.on = 1;
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || root.dataset.cursor === 'off') return; x = e.clientX; y = e.clientY; q ||= requestAnimationFrame(() => { q = 0; lit.style.transform = `translate3d(${x - 300}px,${y - 300}px,0)`; lit.style.opacity = 1; }); }, { passive: true });
    addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || root.dataset.cursor === 'off' || !moving()) return; const host = [...document.querySelectorAll('dialog[open]')].pop() || document.body, b = host === document.body ? { left: 0, top: 0 } : host.getBoundingClientRect();
      for (let i = 0; i < 6; i++) { const s = document.createElement('i'), a = i * 60; s.className = 'spark'; s.style.cssText = host === document.body ? `position:fixed;left:${e.clientX}px;top:${e.clientY}px` : `position:absolute;left:${e.clientX - b.left + host.scrollLeft}px;top:${e.clientY - b.top + host.scrollTop}px`; host.append(s); s.animate([{ transform: `rotate(${a}deg) translateX(8px) scaleX(.4)`, opacity: 1 }, { transform: `rotate(${a}deg) translateX(24px) scaleX(1)`, opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => s.remove(); }
    }, { passive: true });
  }

  
  const song = () => { try { return localStorage.getItem('flow-music') || ''; } catch { return ''; } }, once = k => { try { return k ? sessionStorage.setItem('flow-played', '1') : sessionStorage.getItem('flow-played'); } catch { return ''; } };
  const disk = (mode, run) => new Promise((ok, no) => { const o = indexedDB.open('flow-music', 1); o.onupgradeneeded = () => o.result.createObjectStore('f'); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction('f', mode), r = run(t.objectStore('f')); t.oncomplete = () => { o.result.close(); ok(r.result); }; t.onerror = t.onabort = () => { o.result.close(); no(t.error); }; }; });
  const mine = () => disk('readonly', s => s.get('tune')).catch(() => null);
  
  const setTune = f => new Promise(ok => { const u = URL.createObjectURL(f), a = new Audio(), end = v => { URL.revokeObjectURL(u); ok(v); }; a.onloadedmetadata = () => disk('readwrite', s => s.put(f, 'tune')).then(() => { drop(); end(true); }, () => end(false)); a.onerror = () => end(false); a.src = u; });
  let au = null, fade = 0; const EV = ['click', 'keydown'], LONG = 45;
  const first = e => { if (!e.target.closest?.('[data-music],#music,#tune,.up')) play(); };
  const wait = on => EV.forEach(v => (on ? addEventListener : removeEventListener)(v, first, true));
  const epic = on => { on ? root.dataset.epic = '1' : delete root.dataset.epic; buttons(); };
  function drop() { clearInterval(fade); if (au) { au.pause(); if (au.src.startsWith('blob:')) URL.revokeObjectURL(au.src); au = null; } epic(false); }
  async function play() {
    if (!au) { const f = song() === 'mine' ? await mine() : null; if (au) return; au = new Audio(f ? URL.createObjectURL(f) : 'theme.mp3?v=1'); au.addEventListener('ended', () => epic(false)); au.addEventListener('timeupdate', () => { if (au && au.currentTime > LONG && playing()) hush(); }); }
    clearInterval(fade); au.volume = .55; const a = au; return a.play().then(() => { once(1); wait(false); epic(true); }).catch(() => { if (a === au) wait(true); });
  }
  function hush() { wait(false); epic(false); if (au && !au.paused) { clearInterval(fade); fade = setInterval(() => { if (au.volume > .06) au.volume -= .05; else { clearInterval(fade); au.pause(); au.currentTime = 0; } }, 30); } }
  const playing = () => !!root.dataset.epic;
  const buttons = () => document.querySelectorAll('[data-music]').forEach(b => { const on = playing(); b.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z${on ? 'M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11' : 'M16 9.500l5 5M21 9.500l-5 5'}"/></svg>`; const t = on ? 'Stop the music' : 'Play the music'; b.title = t; b.setAttribute('aria-label', t); });
  function music() { addEventListener('click', e => { if (e.target.closest?.('[data-music]')) playing() ? hush() : play(); }); buttons(); if (song() !== 'off' && !once()) play(); document.addEventListener('visibilitychange', () => { if (document.hidden && playing()) hush(); }); }
  return { start() { build(); sky(); apply(); mouse(); music(); }, show() { layout(); run(); }, apply, burst, mouse, song, hush, buttons, drop, mine, setTune };
})();

{
const PAL = ['#0b6b68', '#b4551d', '#1f5fd0', '#a3336b', '#17683a', '#6d3be0', '#9a5b00', '#566074'], C = i => PAL[(i | 0) % 8];
let phones = {}, money = [], lastRoute = '', aim = [0, 0];
let db, user = null, me = null, members = [], brands = {}, data = {}, subs = {}, cur = null, timer, tried = false, renewed = false;
let flt = { month: '', batch: '', type: '', who: '' }, lastBrand = '', lane = -1, month = today().slice(0, 7), sort = ['pub', 1], picked = new Set(), taskOf = '';
const admin = () => me?.role === 'admin', can = c => admin() || c.stage <= 2;
const mem = e => members.find(m => m.id === e), nameOf = e => mem(e)?.name || (e ? e.split('@')[0] : '');
const list = () => Object.values(brands).filter(b => !b.archived).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
const cardsOf = b => data[b]?.cards || [], everyCard = () => list().flatMap(b => cardsOf(b.id));
const lastMonth = b => [...(b.months || [])].sort().at(-1) || '', monthCards = b => cardsOf(b.id).filter(c => c.month === lastMonth(b));
const hue = s => PAL[[...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 8];
let faces = {}, facesIn = false;
const avOf = (e, n, v, u, s = '') => { const k = skin(v, u); return `<span class="av ${s}" style="background:${Object.hasOwn(FACES, v || '') ? FACES[v][1] : hue(e)}" title="${esc(n)}">${k || esc([...n][0] || '?')}</span>`; };
const av = (e, s = '') => e ? avOf(e, nameOf(e), faces[e]?.v, faces[e]?.u, s) : `<span class="av none ${s}" title="No owner">?</span>`;
const blobUrl = v => { const [h, d] = v.split(','), b = atob(d); return URL.createObjectURL(new Blob([Uint8Array.from(b, c => c.charCodeAt(0))], { type: h.slice(5, -7) })); };

function setFaces(l) { const was = faces; faces = {}; l.forEach(x => faces[x.id] = was[x.id]?.v === x.v ? was[x.id] : { v: x.v, u: okPic(x.v) ? blobUrl(x.v) : '' }); Object.entries(was).forEach(([k, f]) => f.u && faces[k] !== f && URL.revokeObjectURL(f.u)); }
const dot = c => `<span class="dot" style="background:${C(c)}"></span>`, tag = i => `<span class="tag" style="--c:var(--s${i})">${ST[i].n}</span>`;
const at = c => `${esc(c.brand)}/${esc(c.id)}`, path = c => `brands/${c.brand}/cards/${c.id}`;
const find = k => { const i = k.indexOf('/'); return cardsOf(k.slice(0, i)).find(c => c.id === k.slice(i + 1)); };
const opt = (l, v) => l.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v ?? '') ? 'selected' : ''}>${esc(t)}</option>`).join('');
const isUrl = s => /^https:\/\//.test(s || ''), out = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`;


const fail = e => { console.error(e); toast('Some things didn’t load. Reopen the page.'); };
function sync(want) { Object.keys(subs).forEach(k => { if (!want[k]) { subs[k](); delete subs[k]; } }); Object.entries(want).forEach(([k, f]) => subs[k] ??= f()); }
function subscribe() {
  if (!me) return sync(user ? { me: watchMe } : {});
  const w = { me: watchMe, members: () => db.col('members', l => { members = l; draw(); }, fail), faces: () => db.col('faces', l => { setFaces(l); facesIn = true; draw(); }, fail) };
  if (admin()) w.brands = () => db.col('brands', l => { brands = Object.fromEntries(l.map(b => [b.id, b])); subscribe(); draw(); }, fail);
  if (admin()) w.phones = () => db.col('phones', l => { phones = Object.fromEntries(l.map(x => [x.id, x.n])); }, fail);
  if (admin()) w.money = () => db.col('money', l => { money = l; draw(); }, fail);
  const ids = admin() ? Object.keys(brands) : me.brands || [];
  if (!admin()) Object.keys(brands).forEach(b => ids.includes(b) || delete brands[b]);
  ids.forEach(b => {
    if (!admin()) w['b:' + b] = () => db.doc('brands/' + b, x => { x ? brands[b] = x : delete brands[b]; subscribe(); draw(); }, fail);
    if (brands[b]?.archived) return;
    const put = (k, f) => w[k + ':' + b] = () => db.col(`brands/${b}/${k}`, l => { (data[b] ??= {})[k] = f(l); draw(); }, fail, k === 'log' ? { latest: 25 } : {});
    put('cards', l => l.map(c => ({ ...c, brand: b, title: String(c.title || ''), stage: Math.min(5, Math.max(0, c.stage | 0)) }))); put('steps', l => l); put('log', l => l.map(x => ({ ...x, brand: b })));
    if (canRep(b)) put('reports', l => l);
    const sub = (k, col, o) => w[k + ':' + b] = () => db.col(`brands/${b}/${col}`, l => { (data[b] ??= {})[k] = l.map(x => ({ ...x, brand: b, title: String(x.title || ''), st: Math.min(5, Math.max(0, x.st | 0)) })); draw(); }, fail, o);
    sub('open', 'tasks', { where: ['done', false] }); sub('closed', 'tasks', { latest: 60, by: 'doneAt' }); sub('ads', 'ads', {});
  });
  sync(w);
}
const watchMe = () => db.doc('members/' + user.email, async m => {
  if (!m) {
    if (!tried && !db.demo) { tried = true; 
      try { await db.run([{ set: 'members/' + user.email, data: { name: user.name || ar('المدير'), role: 'admin', job: ar('مدير'), brands: [] } }]); return; } catch { } }
    me = null; sync({ me: watchMe }); return login('denied');
  }
  const was = me?.role; me = m; if (was && was !== m.role) { brands = {}; data = {}; money = []; phones = {}; } subscribe(); draw();
}, async e => {
  console.error(e); const u = user; if (e.code === 'permission-denied' && !renewed && db.renew) { renewed = true; sync({}); try { await db.renew(); } catch (x) { console.error(x); } if (u === user) subscribe(); return; }
  login('error', e.code);
});


function toast(t, undo) {
  const b = $('toast'), u = b.lastElementChild; if (b.matches(':popover-open')) b.hidePopover(); b.firstElementChild.textContent = t; u.hidden = !undo || !!document.querySelector('dialog[open]');
  u.onclick = () => { b.hidePopover(); undo(); }; b.showPopover(); clearTimeout(timer); timer = setTimeout(() => b.matches(':popover-open') && b.hidePopover(), undo ? 8000 : 4500);
}
async function save(ops, ok, undo) {
  try {
    const p = db.run(ops), r = await Promise.race([p, new Promise(f => setTimeout(f, 9000, 'slow'))]);
    if (r === 'slow') { p.catch(e => { console.error(e); toast('Your last edit wasn’t saved. Please redo it.'); }); toast('Slow internet. Keep the page open until it saves.'); } else if (ok) toast(ok, undo && (() => save(undo, 'Back to how it was')));
    return true;
  } catch (e) { console.error(e); toast(/permission/.test(e.code || e.message) ? 'You don’t have access to do that. Ask your manager.' : 'That didn’t save. Try again.'); return false; }
}
const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch { toast('Copy failed. Hit the button again.'); } };
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }


const late = c => { const t = today(); return c.stage < 2 && c.due && c.due < t ? 'Delivery is late' : c.stage < 5 && c.pub && c.pub < t ? 'Post date has passed' : ''; };
const stuck = c => okDate(c.moved) && c.stage > 0 && c.stage < 5 ? Math.round((day(today()) - day(c.moved)) / 864e5) : 0, DAYS = EN ? ['1 day', '2 days', 'days'] : ['day', '2 days', 'days'];
const left = c => c.sent ? Math.ceil(48 - (Date.now() - new Date(c.sent)) / 36e5) : null;
const waited = c => c.stage === 3 && left(c) !== null && left(c) <= 0;
function flags(c) {
  const r = [], add = (t, k = 'bad') => r.push(`<li class="${k}">${esc(t)}</li>`), h = left(c);
  if (late(c)) add(late(c)); if (c.stage === 3 && h !== null) h > 0 ? add(`${h}h left for the client to reply`, 'ok') : add('48 hours are up, call the client');
  if (stuck(c) > 2) add(`Stuck here for ${count(stuck(c), DAYS)}`, 'mut');
  if (c.stage > 0 && !c.text) add('Copy missing'); if (c.stage > 1 && !c.file) add('File link missing'); if (c.stage === 5 && !c.post) add('Post link missing');
  if (c.rev) add(c.rev > 3 ? `${c.rev} revisions, extra ones past 3 are paid` : `Revision ${c.rev} of 3`, c.rev > 3 ? 'bad' : 'mut'); return r.join('');
}
function moveData(c, to, extra = {}) {
  const p = { stage: to, moved: today(), ...extra }, t = brands[c.brand]?.team || {}; if (to === 3) p.sent = stamp();
  const next = to === 0 ? t.content : to === 1 ? (c.type === ar('ريل') ? t.video || t.design : t.design) : ''; if (next && to !== c.stage && !('who' in extra)) p.who = next; return p;
}
const old = (c, p) => Object.fromEntries(Object.keys(p).map(k => [k, c[k] ?? (NUM.includes(k) ? 0 : '')]));
const logOp = (c, kind, text, to) => ({ log: c.brand, data: { card: c.id, title: c.title, kind, text, ...(to ? { to } : {}) } });
function move(c, to, extra, more = []) {
  if (to === c.stage) return; if (!can(c) || (!admin() && to > 2)) return toast('That step belongs to the manager.');
  const p = moveData(c, to, extra), who = p.who && p.who !== c.who ? `, now with ${nameOf(p.who)}` : '';
  const [x, y] = aim;
  return save([{ patch: path(c), data: p }, logOp(c, 'move', ST[to].a, to < 2 && (p.who || c.who)), ...more], `${tr(c.title)}: ${ST[to].n}${who}`, [{ patch: path(c), data: old(c, p) }, logOp(c, 'move', ST[c.stage].a)]).then(k => { if (k && to === 5) Scene.burst(x, y); return k; });
}
const btns = (c, k = '') => { const s = ST[c.stage]; return (s.go && (admin() || c.stage < 2) ? `<button class="b p" data-go="${at(c)}">${s.go}</button>` : '') + (s.back && can(c) ? `<button class="b ${k}" data-back="${at(c)}">${s.back}</button>` : ''); };
function back(c) {
  if (c.stage !== 3 && c.stage !== 2) return;
  const client = c.stage === 3;
  ask(client ? 'What did the client ask for?' : 'What needs to change?', `<label class="l">Edits<textarea class="in" id="xText" maxlength="1500" placeholder="List them all in one go"></textarea></label>${client && (c.rev || 0) >= 3 ? '<p class="note bad" style="margin-top:12px">The client has used all 3 revisions. Extra ones are paid, per the contract.</p>' : ''}`, 'Back to production', () => {
    const t = $('xText').value.trim(); return move(c, 1, client ? { rev: (c.rev || 0) + 1 } : {}, t ? [logOp(c, 'comment', t)] : []);
  });
}


const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const seenKey = () => (db.demo ? 'flow-seen-demo-' : 'flow-seen-') + me.id;
let fired = null, firedDay = '', since = 0, bellAt = 0;
function notices() {
  const out = [], t = today(), t0 = day(t).getTime(), add = (id, at, text, sub, go, due) => out.push({ id, at, text, sub, go, due });
  list().forEach(b => (data[b.id]?.log || []).forEach(l => {
    if (l.by === me.id || !l.at) return; const c = l.card ? cardsOf(b.id).find(x => x.id === l.card) : null, go = c ? `${b.id}/${c.id}` : '', tk = l.kind === 'comment' && l.card ? tasksIn(b.id).filter(x => x.g === l.card && (x.to === me.id || x.by === me.id)) : [];
    if (tk.length && !(c && (admin() || c.who === me.id))) return add(l.id, l.at, `${nameOf(l.by)} commented on ${tr(l.title)}`, l.text, `t:${b.id}/${(tk.find(x => x.to === me.id && !x.done) || tk[0]).id}`); if (l.card && !c) return;
    if (l.kind === 'comment') { if (admin() || c?.who === me.id) add(l.id, l.at, `${nameOf(l.by)} commented on ${tr(l.title)}`, l.text, go); }
    else if (l.to === me.id) { if (!c || (c.who === me.id && c.stage < 2)) add(l.id, l.at, `On you: ${tr(l.title)}`, b.name + (c ? `, due ${near(c.due)}` : ''), go); }
    else if (admin() && l.kind === 'move' && l.text === ST[2].a && c?.stage === 2) add(l.id, l.at, `${tr(l.title)} is waiting for your review`, b.name, go);
  }));
  everyTask().forEach(x => { const go = `t:${x.brand}/${x.id}`, n = brands[x.brand].name; if (!x.done && x.to === me.id && x.by !== me.id) add('t' + x.id, x.at, `${nameOf(x.by)} sent you: ${tr(x.title)}`, `${n}, ${(ASK[x.ask] || ASK.do)[0]}, ${near(x.due)}`, go); else if (x.done && x.by === me.id && x.to !== me.id && x.res !== 'edit') add('d' + x.id, x.doneAt, `${nameOf(x.to)} ${x.res === 'ok' ? 'approved' : 'finished'}: ${tr(x.title)}`, n, go); });
  everyAd().forEach(a => { const go = `#b/${a.brand}/ads`, n = brands[a.brand].name; if (admin() && a.st === 1) add('a1' + a.id + a.at, a.at, `Ad waiting for your approval: ${a.name}`, `${n}, ${num(a.budget)} ${tr(a.cur)}`, go); else if (!admin() && a.st === 2 && canAd(a.brand)) add('a2' + a.id + a.at, a.at, `Ad approved: ${a.name}`, n, go); });
  const mine = tasks(me.id), due = (k, f, x) => { const n = mine.filter(f).length; if (n) add(`due-${k}-${t}`, t0, x(count(n, TASKN), n === 1 ? 'due' : n === 2 ? 'due' : 'due'), 'Open Tasks', '#tasks', 1); };
  due('late', x => x.d && x.d < t, (n, w) => `${n} past ${w}`); due('now', x => x.d === t, (n, w) => `${n} ${w} today`); due('next', x => x.d === plus(t, 1), (n, w) => `${n} ${w} tomorrow`);
  return out.sort((a, b) => b.at - a.at).slice(0, 30);
}
function drawBell() {
  const l = notices(), seen = +store(seenKey()) || 0, n = l.filter(x => x.at > seen).length, b = $('bell'); b.innerHTML = icon('bell') + (n ? `<span class="n">${n}</span>` : ''); b.setAttribute('aria-label', n ? `Notifications, ${n} new` : 'Notifications');
  const can = 'Notification' in window && 'serviceWorker' in navigator, p = can ? Notification.permission : '';
  $('notes').innerHTML = `<div class="bh"><h2>Notifications</h2></div>${p === 'default' ? `<div class="ntop"><p class="sm">Get notified on this device while the page is open, even when you’re in another app.</p><button class="b p" data-act="allow">Turn on notifications</button></div>` : p === 'denied' ? '<div class="ntop"><p class="sm">Your browser is blocking notifications. Allow them from the site settings next to the address.</p></div>' : ''}${l.map(x => `<button class="r ${x.at > (bellAt || seen) ? 'new' : ''}" ${x.go.startsWith('#') ? `data-go2="${esc(x.go.slice(1))}"` : x.go.startsWith('t:') ? `data-task="${esc(x.go.slice(2))}"` : x.go ? `data-open="${esc(x.go)}"` : 'data-go2="tasks"'}><span class="m"><b>${esc(x.text)}</b><small>${esc(x.sub).slice(0, 160)}</small></span><span class="e mut">${x.due ? 'Today' : ago(x.at)}</span></button>`).join('') || '<p class="empty">All quiet. No notifications.</p>'}`;
  
  const old = fired; fired = new Set([...(fired || []), ...l.map(x => x.id)]); if (!old || Date.now() - since < 5000) { firedDay = today(); return; }
  const fresh = l.filter(x => !old.has(x.id) && (x.due ? firedDay !== today() : x.at > Date.now() - 6e5)); firedDay = today(); if (fresh.length) alertAll(fresh);
}
async function alertAll(l) {
  b_shake(); if (document.hasFocus()) { if (!$('toast').matches(':popover-open')) toast(l.length > 1 ? `You have ${l.length} new notifications` : l[0].text); return; }
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try { const reg = await navigator.serviceWorker.ready; (l.length > 3 ? [{ id: 'many', text: `You have ${l.length} new notifications`, sub: '', go: '#home' }] : l).forEach(x => reg.showNotification(x.text, { body: x.sub, tag: x.id, icon: 'logo.webp', lang: LANG, dir: EN ? 'ltr' : 'rtl', data: x.go })); } catch (e) { console.error(e); }
}
const b_shake = () => { const b = $('bell'); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); };
function bell(open = $('notes').hidden) {
  if (open === !$('notes').hidden) return; $('notes').hidden = !open; $('bell').setAttribute('aria-expanded', open);
  if (open) { bellAt = +store(seenKey()) || 1; store(seenKey(), Date.now()); } else bellAt = 0; drawBell();
}
async function allow() { try { if (await Notification.requestPermission() === 'granted') { await navigator.serviceWorker.register('sw.js'); toast('Done. You won’t miss a thing.'); } } catch (e) { console.error(e); toast('This browser doesn’t support notifications.'); } drawBell(); }


function phoneOf(s) { let n = String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').replace(/^00/, ''); if (/^01\d{9}$/.test(n)) n = '2' + n; return /^[1-9]\d{9,14}$/.test(n) ? n : ''; }
function remindText(m, only) {
  const t = today(), l = only ? [{ n: tr(only.title), b: only.brand, w: only.stage ? 'Deliver the file' : 'Write the idea and copy', d: only.due }] : tasks(m.id), h = new Date().getHours(), row = x => `- ${tr(x.n)}, ${brands[x.b].name}: ${x.w}${x.d ? ` (${near(x.d)})` : ''}`;
  if (!l.length) return ''; const g = [['Late', x => x.d && x.d < t], ['Today', x => x.d === t], ['Coming up', x => !x.d || x.d > t]].map(([n, f]) => { const x = l.filter(f), k = n === 'Coming up' ? 3 : 8; return x.length ? `${n}:\n${x.slice(0, k).map(row).join('\n')}${x.length > k ? `\- plus ${count(x.length - k, TASKN)} more` : ''}` : ''; }).filter(Boolean);
  return `${h < 12 ? 'Good morning' : 'Good evening'}, ${m.name}, here’s what’s waiting for you on Random Flow:\n\n${g.join('\n\n')}\n\nDetails: ${location.origin + location.pathname}#tasks`;
}
function remind(e, only) {
  const m = mem(e), t = m && remindText(m, only); if (!t) return toast('This member is all caught up. Let them rest.');
  const p = phoneOf(phones[e]); if (!p) return copy(t, 'Message copied. Add their WhatsApp number in Team so it opens by itself.');
  window.open(`https://wa.me/${p}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
}
const remBtn = (m, x = 'sq') => m.id === me.id ? '' : `<button class="b ${x}" data-remind="${esc(m.id)}" aria-label="Send a reminder to ${esc(m.name)}" title="WhatsApp reminder">${icon('chat')}${x ? '' : 'Send reminder'}</button>`;



const tasksIn = b => [...(data[b]?.open || []), ...(data[b]?.closed || []).filter(x => x.done)], everyTask = () => list().flatMap(b => tasksIn(b.id));
const adsIn = b => data[b]?.ads || [], everyAd = () => list().flatMap(b => adsIn(b.id));
const pick2 = (k, f) => { const i = k.indexOf('/'); return f(k.slice(0, i)).find(x => x.id === k.slice(i + 1)); }, findT = k => pick2(k, tasksIn), findA = k => pick2(k, adsIn);
const canAd = b => admin() || (!!b && brands[b]?.team?.media === me.id), seesAds = () => admin() || list().some(b => b.team?.media === me.id || b.team?.account === me.id), lead = () => admin() || list().some(b => b.team?.account === me.id);
const askTag = k => { const [n, c] = ASK[k] || ASK.do; return `<span class="tag" style="--c:var(--${c === 'bad' ? c : 's' + c})">${n}</span>`; };
const canRep = b => admin() || (!!b && brands[b]?.team?.account === me.id);
const link2 = x => x.m ? 'data-go2="money"' : x.t ? `data-task="${at(x.t)}"` : x.a ? `data-ad="${at(x.a)}"` : `data-open="${at(x.c)}"`;
const asRow = x => ({ t: x, b: x.brand, n: x.title, w: ASK[x.ask]?.[0] || '', d: x.due, tick: x.to === me.id });
function adNeed(a, who, boss) {
  const t = today(); if (boss && a.st === 1) return ['Ad waiting for your approval', a.start]; if (brands[a.brand].team?.media !== who) return null;
  return a.st === 2 ? ['Approved, launch it', a.start] : a.st === 3 && a.end && a.end < t ? ['Time’s up. Add the results and close it', a.end] : a.st === 3 && okDate(a.upd) && plus(a.upd, 3) <= t ? ['Update spend and results', plus(a.upd, 3)] : null;
}
function tasks(who) {
  const boss = mem(who)?.role === 'admin', t = today();
  const cs = everyCard().map(c => {
    let w = '', tick = false; if (boss) w = c.stage === 2 ? 'Waiting for your review' : waited(c) ? 'Client hasn’t replied, call them' : c.stage === 4 && c.pub <= t ? 'Time to publish' : '';
    if (!w && c.who === who && c.stage < 2) { w = c.stage ? 'Deliver the file' : 'Write the idea and copy'; tick = who === me.id; }
    return w && { c, b: c.brand, n: c.title, w, d: c.stage < 2 ? c.due : c.pub, tick };
  }).filter(Boolean), ads = everyAd().map(a => { const r = adNeed(a, who, boss); return r && { a, b: a.brand, n: a.name, w: r[0], d: r[1] }; }).filter(Boolean);
  return [...cs, ...(boss && admin() ? moneyNeed() : []), ...everyTask().filter(x => !x.done && x.to === who).map(asRow), ...ads].sort((a, b) => (a.d || '9').localeCompare(b.d || '9'));
}
const taskRow = x => `<button class="r" ${link2(x)}>${dot(brands[x.b].color)}<span class="m"><b>${txt(x.n)}</b><small>${esc(brands[x.b].name)}, ${esc(x.w)}${x.t && x.t.by !== me.id ? `, from ${esc(nameOf(x.t.by))}` : ''}</small></span><span class="e ${x.d && x.d < today() ? 'bad' : 'mut'}">${near(x.d)}</span></button>`;


const RES = { ok: ['Approved', 5], edit: ['Sent back for edits', 2], '': ['Done', 5] };
const stateTag = x => x.t?.done ? `<span class="tag" style="--c:var(--s${RES[x.t.res || ''][1]})">${RES[x.t.res || ''][0]}</span>` : x.m ? `<span class="tag" style="--c:var(--s2)">${esc(x.w)}</span>` : x.t ? askTag(x.t.ask) : `<span class="tag" style="--c:var(--s${x.c ? x.c.stage : AD[x.a.st].c})">${esc(x.w)}</span>`;
function taskTr(x, person, one) {
  const p = x.t ? x.t[person] : person === 'to' ? x.c?.who || '' : '', done = x.t?.done, k = x.t ? 't:' + at(x.t) : x.c ? 'c:' + at(x.c) : '', who = p ? `${person === 'by' ? 'from' : 'with'} ${esc(nameOf(p))}` : '';
  return `<tr class="${done ? 'dn' : ''}"><td>${x.tick ? `<input type="checkbox" data-tick="${k}" ${done ? 'checked' : ''} aria-label="${done ? 'Reopen' : 'Finished'} ${txt(x.n)}">` : dot(brands[x.b].color)}</td><td><button class="o" ${link2(x)}>${txt(x.n)}</button><small class="mb">${[one ? '' : esc(brands[x.b].name), who].filter(Boolean).join(', ')}</small></td><td>${stateTag(x)}</td>${one ? '' : `<td class="hm"><span class="per">${dot(brands[x.b].color)}${esc(brands[x.b].name)}</span></td>`}<td class="hm">${p ? `<span class="per">${av(p, 's')}${esc(nameOf(p))}</span>` : '<span class="mut">From stages</span>'}</td><td class="${!done && x.d && x.d < today() ? 'bad' : 'mut'}">${done ? 'Done ' + near(iso(new Date(x.t.doneAt))) : near(x.d)}</td></tr>`;
}
const taskTable = (rows, person, one, empty) => rows ? `<div class="tt"><table><thead><tr><th></th><th>Task</th><th>Status</th>${one ? '' : '<th>Brand</th>'}<th>${person === 'by' ? 'From' : 'With'}</th><th>Due</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="empty">${empty}</p>`;
const groups = (l, f) => { const t = today(); return [['Late', x => x.d && x.d < t], ['Today', x => x.d === t], ['Next 7 days', x => x.d > t && x.d <= plus(t, 7)], ['Later', x => !x.d || x.d > plus(t, 7)]].map(([n, g]) => { const x = l.filter(g); return x.length ? `<tr class="gh"><th colspan="6" class="${n === 'Late' ? 'bad' : ''}">${n} <span>${x.length}</span></th></tr>${x.map(f).join('')}` : ''; }).join(''); };
const newest = l => l.sort((a, b) => b.doneAt - a.doneAt);
function tasksPage({ v }) {
  const boss = lead(), who = boss && mem(taskOf) ? taskOf : me.id, mine = who === me.id, l = tasks(who), all = everyTask(), sent = all.filter(x => x.by === who && x.to !== who), fin = newest(all.filter(x => x.done && x.to === who)); if (v === 'team' && !boss) v = '';
  const head2 = v === 'team' ? 'Team tasks' : mine ? 'On your plate' : 'Tasks for ' + nameOf(who), sub = v === 'team' ? 'Who’s on what, in one table' : l.length ? count(l.length, ['1 thing', '2 things', 'things']) + ' waiting for your touch' : 'All clear, nothing waiting';
  const h = head(head2, sub, (admin() && mem(who) && l.length && v !== 'team' ? remBtn(mem(who), '') : '') + (boss && v !== 'team' ? `<select class="in" id="taskOf" aria-label="Whose tasks" style="width:auto">${opt([[me.id, 'My tasks'], ...mates().filter(m => m.id !== me.id).map(m => [m.id, m.name])], who)}</select>` : '') + sendBtn);
  const tabs = `<nav class="tabs" aria-label="Task views">${[['', mine ? 'On you' : 'On them', l.length], ['out', mine ? 'Sent' : 'Sent', sent.filter(x => !x.done).length], ['done', 'Done', 0], ...(boss ? [['team', 'Whole team', 0]] : [])].map(([k, t, n]) => `<a href="#tasks${k && '/' + k}" ${v === k ? 'aria-current="page"' : ''}>${t}${n ? ` <span class="nn">${n}</span>` : ''}</a>`).join('')}</nav>`;
  const box = x => `<section class="box">${x}</section>`, tr = (x, p) => taskTr(x, p);
  if (v === 'out') return h + tabs + box(taskTable(groups(sent.filter(x => !x.done).map(asRow), x => tr(x, 'to')) + newest(sent.filter(x => x.done)).slice(0, 15).map(x => tr({ ...asRow(x), tick: false }, 'to')).join(''), 'to', 0, 'Nothing sent yet.'));
  if (v === 'done') return h + tabs + box(taskTable(fin.map(x => tr(asRow(x), 'by')).join(''), 'by', 0, 'Your first finished task will shine here.'));
  if (v === 'team') return h + tabs + `<div class="stack">${mates().map(m => ({ m, l: tasks(m.id), d: all.filter(x => x.done && x.to === m.id && x.doneAt > Date.now() - 6048e5).length })).sort((a, b) => b.l.length - a.l.length).map(({ m, l, d }) => { const lt = l.filter(x => x.d && x.d < today()).length; return `<section class="box"><div class="bh tm">${av(m.id)}<div class="m"><h2>${esc(m.name)}</h2><small class="mut">${txt(m.job || (m.role === 'admin' ? 'Manager' : 'Team member'))}</small></div><span class="sm">${l.length ? `<b>${l.length}</b> open` : '<span class="mut">Free</span>'}${lt ? `, <span class="bad">${lt} late</span>` : ''}${d ? `, <span class="ok">finished ${count(d, TASKN)} in 7 days</span>` : ''}</span><span class="acts">${admin() && l.length ? remBtn(m) : ''}${m.id === me.id ? '' : `<button class="b sq" data-sendto="${esc(m.id)}" aria-label="Send a task to ${esc(m.name)}" title="Send task">${icon('send')}</button>`}</span></div>${l.length ? taskTable(l.slice(0, 6).map(x => tr(x, 'by')).join(''), 'by') : ''}${l.length > 6 ? `<button class="r more" data-tasks="${esc(m.id)}">See the rest (${l.length - 6})</button>` : ''}</section>`; }).join('')}</div>`;
  const now = fin.filter(x => iso(new Date(x.doneAt)) === today());
  return h + tabs + box(taskTable(groups(l, x => tr(x, 'by')) + (now.length ? `<tr class="gh"><th colspan="6" class="ok">Finished today <span>${now.length}</span></th></tr>${now.map(x => tr(asRow(x), 'by')).join('')}` : ''), 'by', 0, 'All done.'));
}
const mates = () => members.filter(m => admin() || m.role === 'admin' || list().some(b => (m.brands || []).includes(b.id))).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
const sendBtn = `<button class="b p" data-act="send">${icon('send')}Send task</button>`;
function brandTasks(b) { const l = tasksIn(b.id); return `<section class="box">${taskTable(groups(l.filter(x => !x.done).map(asRow).sort((x, y) => (x.d || '9').localeCompare(y.d || '9')), x => taskTr(x, 'to', 1)) + newest(l.filter(x => x.done)).slice(0, 20).map(x => taskTr(asRow(x), 'to', 1)).join(''), 'to', 1, 'No tasks here yet. Kick it off with “Send task”.')}</section>`; }

const folksBrand = e => { const l = list(), m = mem(e); return (l.find(b => Object.values(b.team || {}).includes(e)) || l.find(b => m?.role === 'admin' || (m?.brands || []).includes(b.id)) || l[0])?.id; };

const tp = t => `brands/${t.brand}/tasks/${t.id}`, doneOp = (t, res = '') => ({ patch: tp(t), data: { done: true, doneAt: Date.now(), res } }), openOp = t => ({ patch: tp(t), data: { done: false, doneAt: 0, res: '' } });
const finish = (t, res = '') => save([doneOp(t, res)], `${tr(t.title)}: ${RES[res][0]}`, [openOp(t)]);

const onward = t => t.ask === 'edit' ? { kind: t.kind, to: [t.by], ask: 'review' } : t.next ? { kind: t.next } : null;
const pass = t => sendForm({ b: t.brand, title: t.title, link: t.link, g: t.g, card: t.card, from: t, ...onward(t) });
function tick(k) {
  const c = k.startsWith('c:') && find(k.slice(2)), t = !c && findT(k.slice(2));
  if (c) { if (c.stage ? !c.file : !c.text) { openCard(c); toast(c.stage ? 'Where’s the work? Add the file link first, then tick it.' : 'Where’s the copy? Write it first, then tick it.'); } else move(c, c.stage + 1); }
  else if (t) { if (t.done) save([openOp(t)], 'Task reopened'); else if (t.ask === 'review') openTask(t); else if (onward(t)) pass(t); else finish(t); }
}


function sendForm(o = {}) {
  const bs = list(); if (!bs.length) return toast(admin() ? 'Create a brand first.' : 'You’re not on any brand yet. Ask your manager to add you.');
  let b = o.b || o.pre || route().b || bs[0].id, own = !!o.title, dueOwn = false, want = o.to, askOwn = o.ask;
  const boss = () => !o.from && !o.card && (admin() || brands[b].team?.account === me.id), kd = () => KIND.find(x => x.k === $('sKind').value), team = () => brands[b].team || {};
  ask(o.from ? 'Nice work! Who’s next?' : 'Send task', `<div class="g2"><label class="l">Type of work<select class="in" id="sKind">${opt(KIND.map(x => [x.k, x.n]), o.kind || 'other')}</select></label><label class="l">Brand<select class="in" id="sBrand" ${o.b ? 'disabled' : ''}>${opt(bs.map(x => [x.id, x.name]), b)}</select></label>${lf('Task name', 'sTitle', `maxlength="120" required value="${esc(o.title)}"`, 'w')}<fieldset class="w" id="sTo"></fieldset><label class="l">What they should do<select class="in" id="sAsk">${opt(['do', 'review', 'info'].map(k => [k, ASK[k][0]]))}</select></label>${lf('Due', 'sDue', 'type="date"')}${lf('Work link (Drive)', 'sLink', `type="url" maxlength="1000" placeholder="https://" value="${esc(o.link)}"`, 'w')}<label class="l w">Details<textarea class="in" id="sNote" maxlength="3000" placeholder="Everything they need to know"></textarea></label></div>`, 'Send', async () => {
    const title = $('sTitle').value.trim(), link = $('sLink').value.trim(), due = $('sDue').value, kind = $('sKind').value, a = $('sAsk').value, to = [...$('sTo').querySelectorAll('input:checked')].map(i => i.value), T = team(), g = o.g || o.card || uid('g'), now = Date.now();
    if (!title) return toast('A task with no name? Name it first.'), false; if (!to.length) return toast('Pick who it goes to.'), false; if (link && !isUrl(link)) return toast('The link must start with https://'), false;
    const next = e => a !== 'do' ? '' : kind === 'copy' ? (e === T.design ? 'design' : e === T.video ? 'video' : 'copy') : ['ad', 'other'].includes(kind) ? '' : kind;
    return save([...to.map(e => ({ set: `brands/${b}/tasks/${uid('t')}`, data: { title, note: $('sNote').value.trim(), link, kind, ask: a, next: next(e), to: e, by: me.id, due, g, card: o.card || '', at: now, done: false, doneAt: 0, res: '' } })), ...(o.from ? [doneOp(o.from)] : [])], `Sent to ${to.map(nameOf).join(' and')}`);
  }, null, 'Cancel', o.from ? '<button type="button" class="b" id="sOnly">Just mark done</button>' : '');
  const fill = () => {
    const k = kd(), roles = boss() && k.do ? [k.do] : k.to, T = team(), ppl = folks(b).sort((x, y) => (x.id === me.id) - (y.id === me.id) || x.name.localeCompare(y.name, 'ar')), auto = want || roles.flatMap(r => r === 'admin' ? members.filter(m => m.role === 'admin').map(m => m.id) : [T[r]]).filter(e => e && e !== me.id), miss = want ? [] : roles.filter(r => r !== 'admin' && !T[r]).map(r => ROLES.find(x => x[0] === r)[1]);
    $('sTo').innerHTML = `<b>To</b><div class="ppl">${ppl.map(m => `<label class="chk"><input type="checkbox" value="${esc(m.id)}" ${auto.includes(m.id) ? 'checked' : ''}>${av(m.id, 's')}<span>${esc(m.id === me.id ? 'Me' : m.name)}<small>${txt(m.job || (m.role === 'admin' ? 'Manager' : ''))}</small></span></label>`).join('')}</div>${miss.length ? `<p class="mut sm">No ${esc(miss.join(' or '))} on this brand yet. Pick someone yourself.</p>` : ''}`;
    $('sAsk').value = askOwn || (boss() && k.do ? 'do' : k.ask); if (!own) $('sTitle').value = k.k === 'other' ? '' : k.n; if (!dueOwn) $('sDue').value = plus(today(), $('sAsk').value === 'do' ? 2 : 1);
  };
  fill(); $('sKind').onchange = () => { want = o.pre ? o.to : null; askOwn = null; fill(); }; $('sBrand').onchange = () => { b = $('sBrand').value; want = o.to; fill(); }; $('sTitle').oninput = () => own = !!$('sTitle').value; $('sDue').onchange = () => dueOwn = true;
  if ($('sOnly')) $('sOnly').onclick = async () => { if (await finish(o.from)) $('dlg').close(); };
}


let stopT = null;
function openTask(t) {
  const mine = t.to === me.id, b = brands[t.brand], c = t.card && cardsOf(t.brand).find(x => x.id === t.card), same = tasksIn(t.brand).filter(x => x.g === t.g && x.at === t.at && x.id !== t.id), drop = !t.done && (t.by === me.id || admin());
  const main = t.done ? (mine ? ['Reopen', () => save([openOp(t)], 'Task reopened')] : ['OK', () => true])
    : mine ? (t.ask === 'review' ? ['Approve', () => finish(t, 'ok')] : t.ask === 'info' ? ['Seen it', () => finish(t)] : onward(t) ? ['Done, pass it on', () => { pass(t); }] : ['I’m done', () => finish(t)])
    : drop ? ['Save date', () => save([{ patch: tp(t), data: { due: $('tDue').value } }], 'Date changed')] : ['OK', () => true];
  const extra = (mine && !t.done && t.ask === 'review' ? '<button type="button" class="b" id="tEdit">Needs edits</button>' : '') + (mine && !t.done && t.ask === 'do' && !onward(t) ? '<button type="button" class="b" id="tPass">Done, send to someone</button>' : '') + (drop ? '<button type="button" class="b g d" id="tDel">Cancel task</button>' : '');
  ask(tr(t.title), `<div class="tinfo"><div class="acts">${stateTag({ t })}<span class="per">${dot(b.color)}${esc(b.name)}</span></div><p class="per">${av(t.by, 's')}${esc(nameOf(t.by))} <span class="mut">sent it to</span> ${av(t.to, 's')}${esc(nameOf(t.to))}</p>${same.length ? `<p class="mut sm">Also sent to ${same.map(x => `${esc(nameOf(x.to))} (${x.done ? RES[x.res || ''][0] : 'Not yet'})`).join(', ')}</p>` : ''}
    ${!mine && drop ? lf('Due', 'tDue', `type="date" value="${esc(t.due)}"`) : `<p class="${!t.done && t.due && t.due < today() ? 'bad' : ''}">Due: ${near(t.due)}</p>`}${t.note ? `<p class="cm">${esc(t.note)}</p>` : ''}${isUrl(t.link) || c ? `<div class="acts">${isUrl(t.link) ? `<a class="b" href="${esc(t.link)}" target="_blank" rel="noopener noreferrer">${icon('link')}Open the work</a>` : ''}${c ? `<button type="button" class="b" data-open="${at(c)}">${icon('board')}Open card</button>` : ''}</div>` : ''}
    <h3>Discussion</h3><div class="cform"><textarea class="in" id="tText" maxlength="1500" aria-label="Write a reply" placeholder="Reply to the team"></textarea><button type="button" class="b sq" id="tSend" aria-label="Send reply">${icon('send')}</button></div><div class="log" id="tLog"></div></div>`, main[0], main[1], null, 'Close', extra);
  const say = x => ({ log: t.brand, data: { card: t.g, title: t.title, kind: 'comment', text: x } });
  stopT = db.col(`brands/${t.brand}/log`, l => { if ($('tLog')) $('tLog').innerHTML = l.filter(x => x.kind === 'comment').sort((x, y) => y.at - x.at).map(x => logRow(x)).join('') || '<p class="mut">No replies yet. Have your say.</p>'; }, fail, { where: ['card', t.g] });
  $('tSend').onclick = async () => { const x = $('tText').value.trim(); if (x && await save([say(x)]) && $('tText')) $('tText').value = ''; };
  if ($('tPass')) $('tPass').onclick = () => pass(t); if ($('tDel')) $('tDel').onclick = async () => { if (armed($('tDel'), 'Sure? Cancel it') && await save([{ del: tp(t) }], 'Task cancelled')) $('dlg').close(); };
  if ($('tEdit')) $('tEdit').onclick = () => ask('What needs to change?', `<p class="mut" style="margin-bottom:12px">It goes back to ${esc(nameOf(t.by))}, then returns to you once it’s fixed.</p><label class="l">Edits<textarea class="in" id="xText" maxlength="1500" required placeholder="List them all in one go"></textarea></label>`, 'Send edits', () => {
    const x = $('xText').value.trim(); if (!x) return toast('Write the edits.'), false;
    return save([doneOp(t, 'edit'), { set: `brands/${t.brand}/tasks/${uid('t')}`, data: { title: t.title, note: x, link: t.link || '', kind: t.kind, ask: 'edit', next: '', to: t.by, by: me.id, due: plus(today(), 1), g: t.g, card: t.card || '', at: Date.now(), done: false, doneAt: 0, res: '' } }, say(x)], `Sent back to ${nameOf(t.by)} with the edits`);
  });
}

const startTasks = (id, s, t, first) => !t?.content ? [] : [...(first ? [['strategy', 3]] : []), ['plan', 5]].map(([k, n]) => ({ set: `brands/${id}/tasks/${uid('t')}`, data: { title: KIND.find(x => x.k === k).a, note: '', link: '', kind: k, ask: 'do', next: k, to: t.content, by: me.id, due: plus(s, n), g: uid('g'), card: '', at: Date.now(), done: false, doneAt: 0, res: '' } }));

function bulkGo() {
  const l = [...picked].map(find).filter(c => c && c.stage === 0 && can(c)), r = l.filter(c => c.text), miss = l.length - r.length; if (!r.length) return toast('Write the copy for the cards first.');
  const p = r.map(c => ({ c, d: moveData(c, 1) })); save(p.flatMap(({ c, d }) => [{ patch: path(c), data: d }, logOp(c, 'move', ST[1].a, d.who || c.who)]), `${count(r.length, CARDS)} to production${miss ? `, ${miss} still without copy` : ''}`, p.map(({ c, d }) => ({ patch: path(c), data: old(c, d) }))).then(k => { if (k) { picked.clear(); draw(); } });
}


const num = n => (+n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }), cpr = a => a.results > 0 && a.spent > 0 ? `${num(a.spent / a.results)} ${txt(a.cur)}` : '<span class="mut">Not yet</span>';
const total = (l, k) => { const m = {}; l.forEach(a => { if (+a[k]) m[a.cur] = (m[a.cur] || 0) + +a[k]; }); return Object.entries(m).map(([c, n]) => `${num(n)} <small>${txt(c)}</small>`).join(', ') || '0'; };
const adPath = a => `brands/${a.brand}/ads/${a.id}`;
const adBtns = a => { const c = canAd(a.brand), x = (st, t, p) => `<button class="b ${p ? 'p' : ''}" data-adgo="${st}|${at(a)}">${t}</button>`; return !c ? '' : a.st === 0 ? x(1, 'Send for approval', 1) : a.st === 1 ? (admin() ? x(2, 'Approve', 1) + x(0, 'Send back') : '') : a.st === 2 ? x(3, 'It’s live', 1) : a.st === 3 ? x(4, 'Pause') + x(5, 'It ended') : a.st === 4 ? x(3, 'Live again') + x(5, 'It ended') : ''; };
function adsV(l, one, b) {
  const live = l.filter(a => a.st > 1), add = b ? canAd(b) : list().some(x => canAd(x.id)); l.sort((x, y) => [3, 1, 2, 0, 4, 5].indexOf(x.st) - [3, 1, 2, 0, 4, 5].indexOf(y.st) || (y.start || '').localeCompare(x.start || ''));
  return `<div class="box kpi"><div><b>${l.filter(a => a.st === 3).length}</b><span>Live now</span></div><div><b>${l.filter(a => a.st === 1).length}</b><span>Awaiting approval</span></div><div><b>${total(live, 'budget')}</b><span>Approved budget</span></div><div><b>${total(live, 'spent')}</b><span>Spent</span></div></div>
  <section class="box"><div class="bh"><h2>Campaigns</h2>${add ? `<button class="b p" data-act="newAd">${icon('plus')}New campaign</button>` : ''}</div>${l.length ? `<div class="tt ad"><table><thead><tr><th></th><th>Campaign</th><th>Status</th>${one ? '' : '<th>Brand</th>'}<th>Budget</th><th>Spent</th><th>Results</th><th>Cost per result</th><th>Dates</th><th></th></tr></thead><tbody>${l.map(a => `<tr><td>${dot(brands[a.brand].color)}</td><td><button class="o" data-ad="${at(a)}">${esc(a.name)}</button><small>${txt(a.platform)}, ${txt(a.goal)}</small></td><td><span class="tag" style="--c:var(--s${AD[a.st].c})">${AD[a.st].n}</span></td>${one ? '' : `<td class="hm">${esc(brands[a.brand].name)}</td>`}<td data-l="Budget">${num(a.budget)} ${txt(a.cur)}</td><td data-l="Spent" class="${+a.spent > +a.budget ? 'bad' : ''}">${num(a.spent)}${a.st > 2 && a.budget ? `<span class="sbar"><i style="width:${Math.min(100, a.spent / a.budget * 100)}%;background:var(--${+a.spent > +a.budget ? 'bad' : 'pri'})"></i></span>` : ''}</td><td data-l="Results">${num(a.results)}</td><td data-l="Cost per result">${cpr(a)}</td><td data-l="Dates" class="${a.st === 3 && a.end && a.end < today() ? 'bad' : 'mut'}">${fmt(a.start) || '?'} – ${fmt(a.end) || '?'}</td><td class="act"><span class="acts">${adBtns(a)}</span></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No campaigns yet. All quiet.</p>'}</section><p class="mut sm" style="margin-top:12px">Campaigns run in Ads Manager. Approval and tracking happen here, and the media buyer enters the numbers.</p>`;
}
const adsPage = () => head('Ads', 'Every campaign in one place') + adsV(everyAd());
function adGo(a, st) {
  if (!canAd(a.brand) || (!admin() && a.st < 2 && st > 1)) return toast('Approval is up to the manager.'); if (st === 1 && !(+a.budget > 0 && a.start && a.end)) { editAd(a); return toast('Fill in the budget, start and end dates first.'); }
  save([{ patch: adPath(a), data: { st, at: Date.now(), ...(st === 3 ? { upd: today() } : {}) } }], `${a.name}: ${AD[st].n}`, [{ patch: adPath(a), data: { st: a.st, at: a.at || 0, upd: a.upd || '' } }]);
}
function editAd(a) {
  const mine = list().filter(b => canAd(b.id)), b = a?.brand || (canAd(route().b) ? route().b : mine[0]?.id); if (!b) return; const ok = canAd(b), lock = a && a.st > 1 && !admin(), dis = x => x ? 'disabled' : '', v = a || { cur: CUR[0], goal: ADG[0], platform: ADP[0], start: today(), end: plus(today(), 7) };
  ask(a ? (ok ? 'Edit ' : '') + a.name : 'New campaign', `<fieldset ${dis(!ok)}><div class="g2">${lf('Campaign name', 'aName', `maxlength="80" required value="${esc(v.name)}"`, 'w')}<label class="l">Brand<select class="in" id="aBrand" ${dis(a)}>${opt((a ? [brands[b]] : mine).map(x => [x.id, x.name]), b)}</select></label><label class="l">Platform<select class="in" id="aPlat">${opt(ADP.map(x => [x, tr(x)]), v.platform)}</select></label><label class="l">Goal<select class="in" id="aGoal">${opt(ADG.map(x => [x, tr(x)]), v.goal)}</select></label><label class="l">Currency<select class="in" id="aCur" ${dis(lock)}>${opt(CUR.map(x => [x, tr(x)]), v.cur)}</select></label>${lf('Total budget', 'aBud', `type="number" min="0" step="any" inputmode="decimal" value="${esc(v.budget || '')}" ${dis(lock)}`, 'w')}${lf('Start', 'aStart', `type="date" value="${esc(v.start)}"`)}${lf('End', 'aEnd', `type="date" value="${esc(v.end)}"`)}${a && a.st > 1 ? lf('Spent so far', 'aSpent', `type="number" min="0" step="any" inputmode="decimal" value="${esc(v.spent || '')}"`) + lf('Number of results', 'aRes', `type="number" min="0" step="1" inputmode="numeric" value="${esc(v.results || '')}"`) : ''}${lf('Design or video link', 'aLink', `type="url" maxlength="1000" placeholder="https://" value="${esc(v.link)}"`, 'w')}<label class="l w">Audience<textarea class="in" id="aAud" maxlength="1500" placeholder="Location, age and interests">${esc(v.audience)}</textarea></label><label class="l w">Notes<textarea class="in" id="aNote" maxlength="1500">${esc(v.notes)}</textarea></label></div></fieldset>${lock ? '<p class="note" style="margin-top:14px">The budget is approved, so only a manager can change it.</p>' : ''}${a && isUrl(a.link) ? `<div class="acts" style="margin-top:14px"><a class="b" href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">${icon('link')}Open design</a></div>` : ''}`, ok ? (a ? 'Save' : 'Add campaign') : 'OK', async () => {
    if (!ok) return true; const n = i => Math.max(0, +$(i)?.value || 0), link = $('aLink').value.trim(), start = $('aStart').value, end = $('aEnd').value, name = $('aName').value.trim(); if (!name) return toast('Enter the campaign name.'), false; if (link && !isUrl(link)) return toast('The link must start with https://'), false; if (start && end && end < start) return toast('The end date is before the start.'), false;
    const d = { name, platform: $('aPlat').value, goal: $('aGoal').value, start, end, audience: $('aAud').value.trim(), link, notes: $('aNote').value.trim(), ...(lock ? {} : { budget: n('aBud'), cur: $('aCur').value }), ...($('aSpent') ? { spent: n('aSpent'), results: Math.round(n('aRes')), upd: today() } : {}) };
    return save([a ? { patch: adPath(a), data: d } : { set: `brands/${$('aBrand').value}/ads/${uid('a')}`, data: { spent: 0, results: 0, upd: '', st: 0, by: me.id, at: Date.now(), ...d } }], a ? 'Saved' : 'Campaign added');
  }, null, 'Close', a && ok && (admin() || a.st < 2) ? '<button type="button" class="b g d" id="aDel">Delete</button>' : '');
  if ($('aDel')) $('aDel').onclick = async () => { if (armed($('aDel'), 'Sure? Delete') && await save([{ del: adPath(a) }], 'Campaign deleted')) $('dlg').close(); };
}


const paid = x => (x?.pays || []).reduce((a, p) => a + (+p.n || 0), 0), owed = x => Math.max(0, Math.round(((+x?.total || 0) - paid(x)) * 100) / 100);
const renew = b => okDate(lastMonth(b)) ? plus(lastMonth(b), 30) : '', bill = (b, m) => money.find(x => x.brand === b && x.month === m);

const moneyNeed = () => [...list().filter(b => renew(b) && renew(b) <= plus(today(), 5)).map(b => ({ m: 1, b: b.id, n: 'Month renewal', w: 'Talk to the client', d: renew(b) })), ...money.filter(x => brands[x.brand] && owed(x) > 0 && okDate(x.due) && x.due <= plus(today(), 3)).map(x => ({ m: 1, b: x.brand, n: 'Client payment', w: 'Follow up on payment', d: x.due }))];
function moneyPage() {
  const t = today(), cash = money.flatMap(x => (x.pays || []).filter(p => String(p.d).slice(0, 7) === t.slice(0, 7)).map(p => ({ cur: x.cur, n: p.n }))), open = money.filter(x => brands[x.brand] && owed(x) > 0).map(x => ({ ...x, left: owed(x) })), late = open.filter(x => okDate(x.due) && x.due < t), soon = list().filter(b => renew(b) && renew(b) <= plus(t, 7));
  const row = (b, m, x, now) => `<tr><td>${dot(b.color)}</td><td><b>${esc(b.name)}</b><small>Month of ${fmt(m)}${b.archived ? ', archived' : ''}</small></td><td data-l="Amount">${x ? `${num(x.total)} ${txt(x.cur)}` : '<span class="mut">Not set yet</span>'}</td><td data-l="Paid">${x ? num(paid(x)) : '0'}</td><td data-l="Left">${!x ? '<span class="mut">?</span>' : owed(x) ? `<b class="${okDate(x.due) && x.due < t ? 'bad' : ''}">${num(owed(x))}</b>${okDate(x.due) ? ` <span class="mut">${near(x.due)}</span>` : ''}` : '<span class="ok">Paid in full</span>'}</td><td data-l="Renewal">${now ? `<span class="${renew(b) < t ? 'bad' : renew(b) <= plus(t, 7) ? '' : 'mut'}">${near(renew(b))}</span>` : '<span class="mut">Past</span>'}</td><td class="act"><span class="acts"><button class="b ${x ? '' : 'p'}" data-pay="${esc(b.id)}|${esc(m)}">${x ? 'Add payment' : 'Set amount'}</button>${now ? `<button class="b sq" data-renew="${esc(b.id)}" title="Copy the renewal message" aria-label="Copy the renewal message for ${esc(b.name)}">${icon('copy')}</button>` : ''}</span></td></tr>`;
  const table = r => `<div class="tt ad mon"><table><thead><tr><th></th><th>Brand</th><th>Amount</th><th>Paid</th><th>Left</th><th>Renewal</th><th></th></tr></thead><tbody>${r}</tbody></table></div>`;
  const cur = list().filter(b => lastMonth(b)).sort((a, b) => renew(a).localeCompare(renew(b))), past = Object.values(brands).flatMap(b => [...(b.months || [])].filter(m => b.archived || m !== lastMonth(b)).map(m => ({ b, m, x: bill(b.id, m) }))).filter(o => o.x).sort((a, b) => (owed(b.x) > 0) - (owed(a.x) > 0) || b.m.localeCompare(a.m)).slice(0, 40);
  return head('Money', 'Only managers see this page') + `<div class="box kpi"><div><b>${total(cash, 'n')}</b><span>Collected this month</span></div><div><b>${total(open, 'left')}</b><span>Still owed by clients</span></div><div class="${late.length ? 'bad' : ''}"><b>${late.length}</b><span>Late payments</span></div><div><b>${soon.length}</b><span>Renewals within a week</span></div></div><div class="stack"><section class="box"><div class="bh"><h2>Current month for each brand</h2></div>${cur.length ? table(cur.map(b => row(b, lastMonth(b), bill(b.id, lastMonth(b)), 1)).join('')) : '<p class="empty">Your first brand will show up here.</p>'}</section>${past.length ? `<section class="box"><div class="bh"><h2>Past months</h2></div>${table(past.map(o => row(o.b, o.m, o.x)).join(''))}</section>` : ''}</div>`;
}
function payForm(b, m) {
  if (!b || !admin()) return; const x = bill(b.id, m) || { total: '', cur: CUR[0], due: m, pays: [], note: '' }; const pays = [...(x.pays || [])];
  ask('Payments for ' + b.name, `<p class="mut sm" style="margin:-10px 0 14px">Month of ${fmt(m)}</p><div class="g2">${lf('Agreed amount', 'pTotal', `type="number" min="0" step="any" inputmode="decimal" required value="${esc(x.total)}"`)}<label class="l">Currency<select class="in" id="pCur">${opt(CUR.map(c => [c, tr(c)]), x.cur)}</select></label>${lf('Balance due on', 'pDue', `type="date" value="${esc(x.due)}"`, 'w')}<div class="w" id="pList"></div>${lf('New payment', 'pNew', 'type="number" min="0" step="any" inputmode="decimal" placeholder="Amount"')}${lf('Received on', 'pDay', `type="date" value="${today()}"`)}<label class="l w">Note<textarea class="in" id="pNote" maxlength="500">${esc(x.note)}</textarea></label></div><p class="note" style="margin-top:14px">Record amounts and dates only. Don’t write account or wallet numbers.</p>`, 'Save', () => {
    const n = +$('pNew').value || 0, d = $('pDay').value, tot = Math.max(0, +$('pTotal').value || 0); if (n > 0 && !okDate(d)) return toast('What day did the payment arrive?'), false; const all = [...pays, ...(n > 0 ? [{ n, d }] : [])].sort((p, q) => p.d.localeCompare(q.d));
    if (all.reduce((a, p) => a + p.n, 0) > tot) return toast('Payments are higher than the agreed amount. Check the numbers.'), false;
    return save([{ set: `money/${b.id}_${m}`, data: { brand: b.id, month: m, total: tot, cur: $('pCur').value, due: $('pDue').value, pays: all, note: $('pNote').value.trim() } }], 'Payments saved');
  });
  const show = () => { $('pList').innerHTML = pays.length ? `<b class="sm">Payments</b>${pays.map((p, i) => `<div class="lrow pay"><span>${num(p.n)} <span class="mut">${fmt(p.d)}</span></span><button type="button" class="b g d sq" data-i="${i}" aria-label="Remove payment ${num(p.n)}">${icon('x')}</button></div>`).join('')}` : '<p class="mut sm">No payments yet.</p>'; $('pList').querySelectorAll('[data-i]').forEach(k => k.onclick = e => { e.stopPropagation(); pays.splice(+k.dataset.i, 1); show(); }); }; show();
}

const renewMsg = b => { const x = bill(b.id, lastMonth(b)), d = s => fmt(s, { day: 'numeric', month: 'long' }, 'ar-EG-u-nu-latn'); return ar(`أهلًا بيكم، شهر ${b.name} بيكمل يوم ${d(renew(b))}.\nتحبوا نجهز خطة الشهر الجاي من دلوقتي، عشان النشر يكمل من غير توقف؟${owed(x) ? `\n\nوللتذكير، باقي من حساب الشهر الحالي ${num(owed(x))} ${x.cur}${okDate(x.due) ? `، وميعادها ${d(x.due)}` : ''}.` : ''}`); };


const repOf = (b, m) => (data[b]?.reports || []).find(x => x.id === m) || {};
const repAds = b => { const a = flt.month, z = plus(a, 29); return adsIn(b.id).filter(x => x.st > 2 && okDate(x.start) && x.start <= z && (x.end || '9') >= a).sort((p, q) => p.start.localeCompare(q.start)); };
function reportV(b, cs) {
  if (!flt.month) return '<p class="empty">Reports start after the first month.</p>'; const months = [...(b.months || [])].sort(), done = cs.filter(c => c.stage === 5), miss = done.filter(c => !isUrl(c.post)).length, r = repOf(b.id, flt.month), tips = [cs.length > done.length ? `${count(cs.length - done.length, CARDS)} not published yet, so not in the report.` : '', miss ? `${count(miss, CARDS)} missing the post link.` : '', !r.sum ? 'The month summary is missing.' : '', !Object.keys(r.nums || {}).length ? 'The page numbers are missing.' : ''].filter(Boolean);
  return `<div class="flt">${months.length > 1 ? `<select class="in" id="f_month" aria-label="Month">${opt(months.map(m => [m, 'Month of ' + fmt(m)]), flt.month)}</select>` : ''}<button class="b" data-act="editRep">Write summary and numbers</button><button class="b p" data-act="print">${icon('down')}Download PDF</button></div>${isIOS && inApp() ? '<p class="mut sm" style="margin-bottom:12px">If the print screen doesn’t open here, open Flow in Safari and download it there.</p>' : ''}${tips.length ? `<div class="note" style="margin-bottom:16px"><b>Before you send it to the client:</b><ul class="tips">${tips.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}${sheet(b, done, r)}`;
}
function sheet(b, done, r) {
  const L = 'ar-EG-u-nu-latn', d = (s, y) => fmt(s, { day: 'numeric', month: 'long', ...(y ? { year: 'numeric' } : {}) }, L), ads = repAds(b), types = ar([['بوست', 'بوستات'], ['ريل', 'ريلز'], ['كاروسيل', 'كاروسيل'], ['ستوري', 'ستوريز']]).map(([t, n]) => [n, done.filter(c => c.type === t).length]).filter(x => x[1]), nums = REP.filter(([k]) => r.nums?.[k]), p = s => esc(s).replace(/\n/g, '<br>');
  const diff = ([now, was]) => was == null ? '' : now === was ? '0' : `<span dir="ltr">${now > was ? '+' : '−'}${num(Math.abs(now - was))}</span>`;
  return ar(`<article class="sheet" lang="ar" dir="rtl"><header><img src="logo.webp" alt="Random Agency" width="520" height="344"><div><p>تقرير الشهر</p><h2>${esc(b.name)}</h2><p>من ${d(flt.month, 1)} إلى ${d(plus(flt.month, 29), 1)}</p></div></header>
  <div class="sk">${types.map(([t, n]) => `<div><b>${n}</b><span>${t}</span></div>`).join('') || '<div><b>0</b><span>منشورات</span></div>'}${ads.length ? `<div><b>${ads.length}</b><span>${ads.length === 1 ? 'حملة إعلانية' : 'حملات إعلانية'}</span></div>` : ''}</div>
  ${r.sum ? `<section><h3>ملخص الشهر</h3><p>${p(r.sum)}</p></section>` : ''}
  ${nums.length ? `<section><h3>أرقام الصفحات</h3><table><thead><tr><th>الرقم</th><th>الشهر ده</th><th>الشهر اللي قبله</th><th>الفرق</th></tr></thead><tbody>${nums.map(([k, n]) => `<tr><td>${n}</td><td><b>${num(r.nums[k][0])}</b></td><td>${r.nums[k][1] == null ? 'غير مسجّل' : num(r.nums[k][1])}</td><td>${diff(r.nums[k])}</td></tr>`).join('')}</tbody></table></section>` : ''}
  ${done.length ? `<section><h3>المحتوى اللي اتنشر</h3><table><thead><tr><th>المحتوى</th><th>النوع</th><th>التاريخ</th><th>اللينك</th></tr></thead><tbody>${[...done].sort((x, y) => (x.pub || '').localeCompare(y.pub || '')).map(c => `<tr><td>${esc(c.product || c.title)}</td><td>${esc(c.type)}</td><td>${d(c.pub)}</td><td>${isUrl(c.post) ? out(c.post, 'افتح البوست') : ''}</td></tr>`).join('')}</tbody></table></section>` : ''}
  ${ads.length ? `<section><h3>الإعلانات</h3><table><thead><tr><th>الحملة</th><th>المدة</th><th>اتصرف</th><th>النتايج</th><th>تكلفة النتيجة</th></tr></thead><tbody>${ads.map(a => `<tr><td>${esc(a.name)}<small>${esc(a.platform)}</small></td><td>${d(a.start)} – ${d(a.end) || 'مستمرة'}</td><td>${num(a.spent)} ${esc(a.cur)}</td><td>${num(a.results)}<small>${esc(a.goal)}</small></td><td>${a.results > 0 && a.spent > 0 ? `${num(a.spent / a.results)} ${esc(a.cur)}` : 'لسه'}</td></tr>`).join('')}</tbody></table><p class="fn">أرقام كل حملة محسوبة من أول يوم فيها.</p></section>` : ''}
  ${r.next ? `<section><h3>الشهر الجاي</h3><p>${p(r.next)}</p></section>` : ''}
  <footer><b>Random Agency</b><span dir="ltr">@random_agency_</span></footer></article>`);
}
function editRep(b) {
  const m = flt.month, r = repOf(b.id, m), prev = [...(b.months || [])].sort().filter(x => x < m).at(-1), last = prev ? repOf(b.id, prev).nums || {} : {}, v = (k, i) => r.nums?.[k]?.[i] ?? (i ? last[k]?.[0] ?? '' : ''), inp = (k, n, i) => `<input class="in" type="number" min="0" step="any" inputmode="decimal" id="r${i}_${k}" value="${esc(v(k, i))}" aria-label="${txt(n)}, ${i ? 'Month before' : 'This month'}">`;
  ask('Report for ' + b.name, `<div class="tinfo"><p class="mut sm" style="margin-top:-10px">The client will read this, so keep it clear and professional, in Arabic. Numbers left empty won’t show.</p><label class="l">Month summary<textarea class="in" id="rSum" maxlength="3000">${esc(r.sum)}</textarea></label><div class="rn"><b>Page numbers</b><span class="mut sm">This month</span><span class="mut sm">Month before</span>${REP.map(([k, n]) => `<span>${txt(n)}</span>${inp(k, n, 0)}${inp(k, n, 1)}`).join('')}</div><label class="l">Next month<textarea class="in" id="rNext" maxlength="3000">${esc(r.next)}</textarea></label></div>`, 'Save', () => {
    const nums = {}; REP.forEach(([k]) => { const a = $('r0_' + k).value, z = $('r1_' + k).value; if (a !== '') nums[k] = [+a, z === '' ? null : +z]; });
    return save([{ set: `brands/${b.id}/reports/${m}`, data: { sum: $('rSum').value.trim(), next: $('rNext').value.trim(), nums, by: me.id, at: Date.now() } }], 'Report saved');
  });
}
function printRep() { const t = document.title, b = brands[route().b]; document.title = ar(`تقرير ${b.name} ${flt.month}`); addEventListener('afterprint', () => { document.title = t; }, { once: true }); window.print(); }


const inApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const appRow = () => inApp() ? '' : `<div class="r"><span class="m"><b>Flow on your phone</b><small>${window.flowApp ? 'An icon on your screen that opens it straight away' : isIOS ? 'In Safari tap “Share”, then “Add to Home Screen”' : 'In the browser menu choose “Install app” or “Add to Home screen”'}</small></span>${window.flowApp ? `<button class="b" data-act="install">${icon('down')}Install</button>` : ''}</div>`;


const route = () => { const [p, b, v] = location.hash.slice(1).split('/'); if (p === 'b' && brands[b] && !brands[b].archived) return { p: 'brand', b, v: ['board', 'table', 'tasks', 'cal', 'ads', 'info', ...(canRep(b) ? ['report'] : [])].includes(v) ? v : 'board' }; if (p === 'tasks') return { p, v: ['out', 'done', 'team'].includes(b) ? b : '' }; return { p: (['team', 'money'].includes(p) && !admin()) || (p === 'ads' && !seesAds()) ? 'home' : { ads: 1, brands: 1, cal: 1, team: 1, money: 1, settings: 1 }[p] ? p : 'home' }; };
function draw() {
  if (!me) return; const fresh = $('app').hidden; $('login').hidden = true; Scene.show(); $('app').hidden = false; $('demoTag').hidden = !db.demo; since ||= Date.now(); drawBell();
  const r = route(), n = tasks(me.id).length, a = document.activeElement, ds = a?.dataset || {}, key = ['tick', 'task', 'ad', 'adgo', 'open', 'go', 'back', 'lane', 'step', 'pick', 'sort'].find(k => ds[k] != null), val = key && ds[key], fid = $('page').contains(a) && a.id;
  const sc = $('board')?.scrollLeft, nav = (h, i, t, on, x = '') => `<a href="#${h}" ${on ? 'aria-current="page"' : ''}>${icon(i)}<span>${t}</span>${x}</a>`, bub = n ? `<span class="n">${n}</span>` : '';
  $('side').innerHTML = `<div class="logo"><img src="logo.webp" alt="Random" width="520" height="344" style="height:auto">Flow</div>${nav('home', 'home', 'Home', r.p === 'home')}${nav('tasks', 'tasks', 'Tasks', r.p === 'tasks', bub)}${nav('cal', 'cal', 'Calendar', r.p === 'cal')}${nav('brands', 'brands', 'Brands', r.p === 'brands')}${seesAds() ? nav('ads', 'ads', 'Ads', r.p === 'ads') : ''}${admin() ? nav('money', 'money', 'Money', r.p === 'money') + nav('team', 'team', 'Team', r.p === 'team') : ''}${nav('settings', 'gear', 'Settings', r.p === 'settings')}
  ${list().length ? '<h3>Brands</h3>' : ''}${list().map(b => { const l = monthCards(b).filter(late).length; return `<a href="#b/${esc(b.id)}" ${r.b === b.id ? 'aria-current="page"' : ''}>${dot(b.color)}<span>${esc(b.name)}</span>${l ? `<span class="n" title="Late">${l}</span>` : ''}</a>`; }).join('')}
  <div class="me"><button class="fb" data-act="face" aria-label="Change your look" title="Change your look">${av(me.id)}</button><div><b>${esc(me.name)}</b><small>${txt(me.job || (admin() ? 'Manager' : 'Team member'))}</small></div><button class="sbtn" id="out" aria-label="Log out" title="Log out">${icon('out')}</button></div>`;
  $('bot').innerHTML = nav('home', 'home', 'Home', r.p === 'home') + nav('tasks', 'tasks', 'Tasks', r.p === 'tasks', bub) + nav('brands', 'brands', 'Brands', r.p === 'brands' || r.b) + (!admin() && list().some(b => canAd(b.id)) ? nav('ads', 'ads', 'Ads', r.p === 'ads') : nav('cal', 'cal', 'Calendar', r.p === 'cal')) + nav('settings', 'gear', 'Settings', r.p === 'settings' || r.p === 'team' || r.p === 'money');
  $('app').dataset.p = r.p; $('page').innerHTML = { home, tasks: tasksPage, brands: brandsPage, cal: calPage, ads: adsPage, money: moneyPage, team, settings, brand }[r.p](r); Scene.buttons();
  const rk = r.p + r.b + r.v; if (rk !== lastRoute || fresh) { lastRoute = rk; const p = $('page'); p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); clearTimeout(p.t); p.t = setTimeout(() => p.classList.remove('enter'), 800); }
  document.title = (n ? `(${n}) ` : '') + 'Random Flow';
  if (sc && $('board')) $('board').scrollLeft = sc;
  if (key) document.querySelector(`#page [data-${key}="${CSS.escape(val)}"]`)?.focus({ preventScroll: true }); else if (fid) $(fid)?.focus({ preventScroll: true });
  if ($('drawer').open && cur?.c) { const c = find(at(cur.c)); if (c && c.stage !== cur.c.stage) openCard(c, null, true); }
}
const head = (t, s, acts = '') => `<div class="head"><div>${t.startsWith('<') ? t : `<h1>${esc(t)}</h1>`}${s ? `<p>${s}</p>` : ''}</div><div class="acts">${acts}</div></div>`;
const sbar = cs => `<span class="sbar" role="img" aria-label="${ST.map((s, i) => `${s.n} ${cs.filter(c => c.stage === i).length}`).join(', ')}">${[5, 4, 3, 2, 1].map(i => { const n = cs.filter(c => c.stage === i).length; return n ? `<i style="width:${n / cs.length * 100}%;background:var(--s${i})"></i>` : ''; }).join('')}</span>`;
const brandRow = b => { const cs = monthCards(b), l = cs.filter(late).length; return `<a class="r" href="#b/${esc(b.id)}">${dot(b.color)}<span class="m"><b>${esc(b.name)}</b><small>Published ${cs.filter(c => c.stage === 5).length} of ${cs.length}</small></span><span style="flex:1.2">${sbar(cs)}</span><span class="e ${l ? 'bad' : 'mut'}" style="min-width:74px">${l ? l + ' late' : 'On time'}</span></a>`; };


function home() {
  const all = list().flatMap(monthCards), mine = tasks(me.id), t = today(), soon = everyCard().filter(c => c.stage < 5 && c.pub >= t && c.pub <= plus(t, 7)).sort((a, b) => a.pub.localeCompare(b.pub)), h = new Date().getHours();
  const logs = list().flatMap(b => data[b.id]?.log || []).sort((a, b) => b.at - a.at).slice(0, 7), flow = ST.slice(0, 5).map((s, i) => { const x = all.filter(c => c.stage === i); return { s, i, n: x.length, d: Math.max(0, ...x.map(stuck)) }; }), top = Math.max(1, ...flow.map(x => x.n)), load = members.map(m => ({ m, cs: tasks(m.id) })).filter(x => x.cs.length).sort((a, b) => b.cs.length - a.cs.length), max = Math.max(1, ...load.map(x => x.cs.length));
  return head(`<div class="hi"><button class="fb" data-act="face" aria-label="Change your look" title="Change your look">${av(me.id, 'l')}</button><h1>${h < 5 ? 'Up all night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'}, ${esc(me.name)}</h1></div>`, new Date().toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }), list().length ? sendBtn + (admin() ? `<button class="b" data-act="newBrand">${icon('plus')}New brand</button>` : '') : admin() ? `<button class="b p" data-act="newBrand">${icon('plus')}New brand</button>` : '') +
  (facesIn && !faces[me.id] ? `<div class="box nudge">${['cat', 'bot', 'ghost', 'frog'].map(k => avOf('', '', k)).join('')}<span><b>No look yet?</b> Upload a photo or pick a character.</span><button class="b p" data-act="face">Pick your look</button></div>` : '') + `<div class="box kpi"><div><b>${mine.length}</b><span>Waiting for you</span></div><div><b>${all.filter(c => c.stage === 3).length}</b><span>With clients</span></div><div class="${all.some(late) ? 'bad' : ''}"><b>${all.filter(late).length}</b><span>Late</span></div><div><b>${all.filter(c => c.stage === 5).length}</b><span>Published out of ${all.length}</span></div></div>
  <div class="cols"><div class="stack"><section class="box"><div class="bh"><h2>Waiting for you</h2>${mine.length > 6 ? '<a href="#tasks">See all</a>' : ''}</div>${mine.slice(0, 6).map(taskRow).join('') || '<p class="empty">Legend, you cleared it all. Nothing’s waiting.</p>'}</section>
  <section class="box"><div class="bh"><h2>Where work is stuck</h2></div><div class="where">${flow.map(x => `<div class="${x.n === top ? 'hot' : ''}"><b>${x.n}</b><i style="height:${Math.max(4, x.n / top * 100)}%"></i><span>${x.s.n}${x.d > 2 ? `<small class="bad">Oldest: ${count(x.d, DAYS)}</small>` : ''}</span></div>`).join('')}</div></section>
  <section class="box"><div class="bh"><h2>How brands are doing</h2></div>${list().map(brandRow).join('') || `<p class="empty">${admin() ? 'No brands yet. Go on, the first “New brand” is yours.' : 'You’re not on any brand yet. Ask your manager to add you.'}</p>`}</section></div>
  <div class="stack"><section class="box"><div class="bh"><h2>Going out this week</h2><a href="#cal">Calendar</a></div>${soon.slice(0, 5).map(c => `<button class="r" data-open="${at(c)}">${dot(brands[c.brand].color)}<span class="m"><b>${txt(c.title)}</b><small>${esc(brands[c.brand].name)}, ${near(c.pub)}</small></span>${tag(c.stage)}</button>`).join('') || '<p class="empty">Nothing to publish in the next 7 days.</p>'}</section>
  ${admin() && load.length ? `<section class="box"><div class="bh"><h2>Who’s on what</h2><a href="#tasks/team">All tables</a></div>${load.map(({ m, cs }) => `<div class="r rr"><button data-tasks="${esc(m.id)}">${av(m.id)}<span class="load"><b style="font-weight:600">${esc(m.name)}</b><span class="mut sm">${count(cs.length, TASKN)}</span><span class="sbar"><i style="width:${cs.length / max * 100}%;background:var(--pri)"></i></span></span></button>${remBtn(m)}</div>`).join('')}</section>` : ''}
  <section class="box"><div class="bh"><h2>What’s new</h2></div>${logs.length ? `<div class="log" style="padding:4px 18px 18px">${logs.map(l => logRow(l, 1)).join('')}</div>` : '<p class="empty">The first card move will show up here.</p>'}</section></div></div>`;
}

const clientMsg = b => { const l = cardsOf(b.id).filter(c => c.month === flt.month && c.stage === 3).sort((x, y) => (x.pub || '').localeCompare(y.pub || '')); copy(ar(`أهلًا بيكم، ده المحتوى الجاهز للمراجعة لـ ${b.name}:\n\n${l.map((c, i) => `${i + 1}. ${c.title}${c.product ? `، ${c.product}` : ''}، ميعاد النشر ${fmt(c.pub, undefined, 'ar-EG-u-nu-latn')}\n${c.file || '(ناقص لينك الملف)'}`).join('\n\n')}\n\nمحتاجين موافقتكم أو كل التعديلات في رسالة واحدة خلال 48 ساعة.`), l.some(c => !c.file) ? 'Message copied, but some cards have no link.' : 'Message copied. Send it to the client group.'); };
const gid = u => /^https:\/\/drive\.google\.com\//.test(u || '') && (u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/) || [])[1];
const preview = u => gid(u) ? `<iframe class="view" src="https://drive.google.com/file/d/${gid(u)}/preview" loading="lazy" title="File preview" allow="autoplay; fullscreen" referrerpolicy="no-referrer"></iframe>` : isUrl(u) && /\.(png|jpe?g|webp|gif)(\?|$)/i.test(u) ? `<img class="view" src="${esc(u)}" alt="File preview" loading="lazy" referrerpolicy="no-referrer">` : '';
const logRow = (l, full) => {
  const t = txt(l.title), b = full ? `, ${esc(brands[l.brand]?.name)}` : '', line = l.kind === 'comment' ? (full ? t + b : '') : l.kind === 'assign' ? `${full ? t + ' ' : ''}assigned to ${esc(nameOf(l.to))}${b}` : `${full ? t + ' moved to' : 'Moved it to'} “${txt(l.text)}”${b}`;
  return `<div>${av(l.by, 's')}<div style="flex:1"><small><b>${esc(nameOf(l.by))}</b>, ${ago(l.at)}</small>${l.kind === 'comment' ? `<p class="cm">${esc(l.text)}</p>` : ''}${line ? `<p class="sm">${line}</p>` : ''}</div></div>`;
};
function brandsPage() {
  const arc = admin() ? Object.values(brands).filter(b => b.archived) : [];
  return head('Brands', count(list().length, ['1 brand', '2 brands', 'brands']) + ' active', admin() ? `<button class="b p" data-act="newBrand">${icon('plus')}New brand</button>` : '') + `<div class="stack"><section class="box">${list().map(brandRow).join('') || '<p class="empty" style="border:0">No brands yet.</p>'}</section>${arc.length ? `<section class="box"><div class="bh"><h2>Archive</h2></div>${arc.map(b => `<div class="r">${dot(b.color)}<span class="m"><b>${esc(b.name)}</b></span><button class="b" data-restore="${esc(b.id)}">Restore</button></div>`).join('')}</section>` : ''}</div>`;
}
function team() {
  return head('Team', 'If you’re not on this list, the system won’t let you in', `<button class="b p" data-act="newMem">${icon('plus')}Add member</button>`) + `<section class="box">${[...members].sort((a, b) => a.name.localeCompare(b.name, 'ar')).map((m, i) => `<div class="r mrow" ${i ? '' : 'style="border:0"'}>${av(m.id)}<span class="m"><b>${esc(m.name)}</b><small>${txt(m.job || (m.role === 'admin' ? 'Manager' : 'Team member'))}, ${m.role === 'admin' ? 'All brands' : esc((m.brands || []).map(b => brands[b]?.name).filter(Boolean).join(', ')) || 'No brands'}</small><small class="ltr" style="text-align:start">${esc(m.id)}</small></span><span class="acts">${remBtn(m)}${m.id === me.id ? '' : `<button class="b sq" data-invite="${esc(m.id)}" aria-label="Copy invite for ${esc(m.name)}" title="Copy the invite">${icon('copy')}</button>`}<button class="b" data-mem="${esc(m.id)}">Edit</button></span></div>`).join('')}</section>`;
}
function settings() {
  let th = '', mo = ''; try { th = localStorage.getItem('flow-theme') || ''; mo = localStorage.getItem('flow-motion') || ''; } catch { }
  return head('Settings', esc(db.demo ? 'Demo' : me.id)) + `<div class="stack" style="max-width:760px"><section class="box"><div class="r" style="border:0">${av(me.id, 'l')}<span class="m"><b>Your look</b><small>Your photo, or a cartoon character</small></span><button class="b" data-act="face">Change</button></div><div class="r"><span class="m"><b>Language</b><small>Changes the system only. Your work stays as written</small></span><select class="in" id="lang" style="width:auto" aria-label="Language">${opt(LANGS, LANG)}</select></div><div class="r"><span class="m"><b>Theme</b><small>On this device only</small></span><select class="in" id="theme" style="width:auto" aria-label="Theme">${opt([['', 'Dark'], ['light', 'Light'], ['auto', 'Match device']], th)}</select></div><div class="r"><span class="m"><b>Motion</b><small>Floating shapes and page motion</small></span><select class="in" id="motion" style="width:auto" aria-label="Motion">${opt([['', 'Match device'], ['on', 'On'], ['off', 'Off']], mo)}</select></div><div class="r"><span class="m"><b>Opening music</b><small>${Scene.song() === 'mine' ? 'The first 45 seconds of your file. Saved on this device only' : 'Plays once when the system opens'}</small></span>${Scene.song() === 'mine' ? `<label class="b up">Choose file<input type="file" id="tune" accept="audio/*"></label>` : ''}<button class="b sq" data-music></button><select class="in" id="music" style="width:auto" aria-label="Opening music">${opt([['', 'Random theme'], ['mine', 'From your device'], ['off', 'Off']], Scene.song())}</select></div><div class="r pc"><span class="m"><b>Cursor</b><small>Random hand, or your device’s own</small></span><select class="in" id="cursor" style="width:auto" aria-label="Cursor">${opt([['', 'Random hand'], ['off', 'Device default']], document.documentElement.dataset.cursor === 'off' ? 'off' : '')}</select></div>
  ${appRow()}${db.demo ? '' : `<div class="r"><span class="m"><b>Password</b><small>We’ll email you a link to set a new one</small></span><button class="b" data-act="reset">Send the link</button></div>`}
  ${seesAds() ? `<a class="r" href="#ads"><span class="m"><b>Ads</b><small>Campaigns and budgets for all brands</small></span>${icon('next')}</a>` : ''}${admin() ? `<a class="r" href="#money"><span class="m"><b>Money and renewals</b><small>Who paid, who still owes, and renewal dates</small></span>${icon('next')}</a><a class="r" href="#team"><span class="m"><b>Team</b><small>Add members or change which brands they see</small></span>${icon('next')}</a><div class="r"><span class="m"><b>Backup</b><small>A file with brands, cards, team, ads, money, reports and recent tasks, without comments.</small></span><button class="b" data-act="backup">${icon('down')}Download</button></div>` : ''}
  ${db.demo ? '<div class="r"><span class="m"><b>Demo data</b><small>Resets the examples</small></span><button class="b" data-act="resetDemo">Start over</button></div>' : ''}<div class="r"><span class="m"><b>Log out</b><small>${esc(me.name)}</small></span><button class="b" data-act="out">${icon('out')}Log out</button></div></section></div>`;
}
function brand({ b: id, v }) {
  const b = brands[id], months = [...(b.months || [])].sort();
  if (lastBrand !== id) { lastBrand = id; flt = { month: months.at(-1) || '', batch: '', type: '', who: '' }; lane = -1; picked.clear(); }
  if (!months.includes(flt.month)) flt.month = months.at(-1) || '';
  const cs = cardsOf(id).filter(c => c.month === flt.month), steps = (data[id]?.steps || []).filter(s => s.month === flt.month).sort((x, y) => x.end.localeCompare(y.end)), next = steps.find(s => !s.done);
  if (lane < 0 && cs.length) lane = Math.max(0, ST.findIndex((_, i) => cs.some(c => c.stage === i)));
  const l = cs.filter(c => (!flt.batch || c.batch == flt.batch) && (!flt.type || c.type === flt.type) && (!flt.who || c.who === flt.who)), uniq = k => [...new Set(cs.map(c => c[k]).filter(Boolean))], sel = (k, t, o) => `<select class="in" id="f_${k}" aria-label="${t}">${opt(o, flt[k])}</select>`, atClient = cs.filter(c => c.stage === 3).length;
  const h = head(`<div class="bn"><span class="bl" style="background:${C(b.color)}">${esc([...b.name][0])}</span><div><h1>${esc(b.name)}</h1><p>${next ? `Current step: ${txt(next.title)}, until ${fmt(next.end)}` : 'This month’s steps are done'}</p></div></div>`, '', `${admin() && atClient ? `<button class="b" data-act="clientMsg">${icon('copy')}Client message (${atClient})</button>` : ''}${v === 'tasks' ? sendBtn : v === 'ads' || v === 'report' ? '' : `<button class="b p" data-act="newCard">${icon('plus')}New card</button>`}`);
  const tabs = `<nav class="tabs" aria-label="Brand views">${[['board', 'board', 'Stages'], ['table', 'table', 'Table'], ['tasks', 'tasks', 'Tasks'], ['cal', 'cal', 'Calendar'], ['ads', 'ads', 'Ads'], ['info', 'info', 'Brand and plan'], ...(canRep(id) ? [['report', 'doc', 'Report']] : [])].map(([k, i, t]) => `<a href="#b/${esc(id)}/${k}" ${v === k ? 'aria-current="page"' : ''}>${icon(i)}${t}</a>`).join('')}</nav>`;
  const bar = ['info', 'tasks', 'ads', 'report'].includes(v) ? '' : `<div class="flt">${months.length > 1 ? sel('month', 'Month', months.map(m => [m, 'Month of ' + fmt(m)])) : ''}${sel('batch', 'Batch', [['', 'Both batches'], ['1', 'First batch'], ['2', 'Second batch']])}${sel('type', 'Type', [['', 'All types'], ...uniq('type').map(x => [x, tr(x)])])}${sel('who', 'Owner', [['', 'Whole team'], ...uniq('who').map(x => [x, nameOf(x)])])}${v === 'table' ? `<button class="b sp" data-act="csv">${icon('down')}Export to Excel</button>` : ''}</div>`;
  return h + tabs + bar + { board: boardV, table: tableV, tasks: () => brandTasks(b), ads: () => adsV([...adsIn(id)], 1, id), cal: x => calV(x, steps, 1), info: () => infoV(b, cs, steps, next), report: () => reportV(b, cs) }[v](l);
}
function boardV(l) {
  l.sort((a, b) => (a.pub || '9').localeCompare(b.pub || '9'));
  return `<div id="chips" role="group" aria-label="Stage">${ST.map((s, i) => `<button data-lane="${i}" aria-pressed="${i === lane}">${s.n} ${l.filter(c => c.stage === i).length}</button>`).join('')}</div><div id="board">${ST.map((s, i) => { const x = l.filter(c => c.stage === i); return `<section class="lane ${i === lane ? 'on' : ''}" data-drop="${i}" style="--c:var(--s${i})"><header><span class="dot"></span><b>${s.n}</b><span>${x.length}</span></header><p>${s.by}</p>${x.map(cardV).join('')}</section>`; }).join('')}</div>`;
}
const cardV = c => `<article class="card" ${can(c) ? 'draggable="true"' : ''} data-card="${at(c)}"><button class="o" data-open="${at(c)}">${txt(c.title)}<small>${esc([c.product, `Batch ${c.batch}`].filter(Boolean).join(', '))}</small></button><ul>${flags(c)}</ul><div class="meta"><span>${c.stage < 2 ? 'Due: ' + near(c.due) : 'Post: ' + near(c.pub)}</span>${av(c.who, 's')}</div>${btns(c) ? `<div class="go">${btns(c)}</div>` : ''}</article>`;
function tableV(l) {
  const [k, d] = sort, val = c => k === 'who' ? nameOf(c.who) : c[k] ?? ''; l.sort((a, b) => (k === 'stage' ? a.stage - b.stage : String(val(a)).localeCompare(String(val(b)), 'ar', { numeric: true })) * d);
  const ids = l.filter(can); picked = new Set([...picked].filter(x => find(x)));
  const th = (key, t) => `<th aria-sort="${k === key ? (d > 0 ? 'ascending' : 'descending') : 'none'}"><button data-sort="${key}">${t}${k === key ? (d > 0 ? ' ↑' : ' ↓') : ''}</button></th>`;
  return `${picked.size ? `<div class="flt sel"><b>${count(picked.size, CARDS)}</b><select class="in" id="bulkWho" aria-label="Assign to">${opt([['', 'Assign to…'], ...folks(lastBrand).map(m => [m.id, m.name])], '')}</select>${[...picked].some(x => find(x)?.stage === 0) ? '<button class="b p" data-act="bulkGo">Copy done, send to production</button>' : ''}<button class="b g" data-act="unpick">Clear selection</button></div>` : ''}<div class="box tw"><table><thead><tr><th><input type="checkbox" id="pickAll" aria-label="Select all" ${ids.length && ids.every(c => picked.has(at(c))) ? 'checked' : ''}></th>${th('title', 'Card')}${th('stage', 'Stage')}${th('who', 'Owner')}${th('due', 'Due')}${th('pub', 'Post date')}<th>File</th><th>Post</th></tr></thead><tbody>${l.map(c => `<tr><td>${can(c) ? `<input type="checkbox" data-pick="${at(c)}" aria-label="Select ${txt(c.title)}" ${picked.has(at(c)) ? 'checked' : ''}>` : ''}</td><td><button class="o" data-open="${at(c)}">${txt(c.title)}${c.product ? `<span class="mut" style="font-weight:400">, ${esc(c.product)}</span>` : ''}</button></td><td>${tag(c.stage)}</td><td class="hm"><span class="per">${av(c.who, 's')}${esc(nameOf(c.who) || 'Not yet')}</span></td><td class="hm ${c.stage < 2 && late(c) ? 'bad' : ''}">${near(c.due)}</td><td class="${c.stage < 5 && c.pub < today() ? 'bad' : 'mut'}">${near(c.pub)}</td><td class="hm">${isUrl(c.file) ? out(c.file, 'Open') : '<span class="mut">Not yet</span>'}</td><td class="hm">${isUrl(c.post) ? out(c.post, 'Open') : '<span class="mut">Not yet</span>'}</td></tr>`).join('')}</tbody></table>${l.length ? '' : '<p class="empty">No cards match this filter.</p>'}</div>`;
}
function calV(l, steps = [], one) {
  const f = day(month + '-01'), s = new Date(f), e = new Date(f.getFullYear(), f.getMonth() + 1, 0); s.setDate(1 - (s.getDay() + 1) % 7); e.setDate(e.getDate() + 6 - (e.getDay() + 1) % 7); let h = '', any = 0;
  for (const d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) { const k = iso(d), c = l.filter(x => x.pub === k), st = steps.filter(x => x.end === k), inM = k.startsWith(month); if (inM) any += c.length + st.length;
    h += `<div class="dy ${inM ? '' : 'out'} ${(c.length || st.length) && inM ? '' : 'none'} ${k === today() ? 'now' : ''}" data-day="${k}"><time datetime="${k}">${innerWidth <= 860 ? fmt(k, { weekday: 'long', day: 'numeric', month: 'long' }) : d.getDate()}</time>${c.map(x => `<button class="ev" data-open="${at(x)}" data-card="${at(x)}" ${can(x) ? 'draggable="true"' : ''} title="${esc(brands[x.brand].name)}, ${ST[x.stage].n}"><span class="dot" style="background:${one ? `var(--s${x.stage})` : C(brands[x.brand].color)}"></span><span>${txt(x.title)}${one ? '' : `, ${esc(brands[x.brand].name)}`}</span></button>`).join('')}${st.map(x => `<div class="ev st"><span>${txt(x.title)}</span></div>`).join('')}</div>`; }
  return `<section class="box"><div class="bh"><h2>${f.toLocaleDateString(LOC, { month: 'long', year: 'numeric' })}</h2><div class="acts"><button class="b sq" data-act="mPrev" aria-label="Previous month">${icon('prev')}</button><button class="b" data-act="mNow">Today</button><button class="b sq" data-act="mNext" aria-label="Next month">${icon('next')}</button></div></div><div class="cal" style="border-top:1px solid var(--line)">${['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(x => `<div class="wd">${x}</div>`).join('')}${h}</div>${any ? '' : '<p class="empty">Nothing to publish this month.</p>'}</section>`;
}
const calPage = () => head('Calendar', 'Post dates for every brand. <span class="desk">Drag a card to another day to change its date.</span>') + calV(everyCard());
function infoV(b, cs, steps, next) {
  const k = b.links || {}, t = b.team || {}, links = [['drive', 'Drive folder'], ['brief', 'Brief'], ['facebook', 'Facebook'], ['instagram', 'Instagram']].filter(([x]) => isUrl(k[x]));
  return `<div class="cols"><section class="box"><div class="bh"><h2>Month plan</h2>${admin() ? `<button class="b" data-act="newMonth">${icon('plus')}New month</button>` : ''}</div>${steps.map(s => `<label class="step ${s.done ? 'done' : ''} ${s === next ? 'nowx' : ''}"><input type="checkbox" data-step="${esc(s.id)}" ${s.done ? 'checked' : ''} ${admin() ? '' : 'disabled'}><span class="mut">${s.start === s.end ? fmt(s.end) : fmt(s.start) + ' – ' + fmt(s.end)}</span><span>${txt(s.title)}</span></label>`).join('')}</section>
  <div class="stack"><section class="box"><div class="bh"><h2>About the brand</h2>${admin() ? '<button class="b" data-act="editBrand">Edit</button>' : ''}</div><div style="padding:0 18px 18px;display:grid;gap:14px"><div>${sbar(cs)}<p class="mut sm" style="margin-top:6px">Published ${cs.filter(c => c.stage === 5).length} of ${cs.length}</p></div>${links.length ? `<div class="acts">${links.map(([x, n]) => out(k[x], n)).join('')}</div>` : '<p class="mut">No links for this brand yet.</p>'}${b.notes ? `<p style="white-space:pre-line;overflow-wrap:anywhere">${esc(b.notes)}</p>` : ''}</div></section>
  <section class="box"><div class="bh"><h2>Who owns what</h2></div>${ROLES.map(([x, n]) => `<div class="r">${av(t[x])}<span class="m"><b>${esc(nameOf(t[x]) || 'Not set')}</b><small>${n}</small></span></div>`).join('')}</section></div></div>`;
}


const folks = b => members.filter(m => m.role === 'admin' || (m.brands || []).includes(b));
const read = () => { const o = Object.fromEntries(F.map(f => [f, NUM.includes(f) ? Number($(f).value) || 0 : $(f).value.trim()])), was = cur.c?.title; if (was && o.title === tr(was)) o.title = was; return o; };
const changed = () => { const v = read(), c = cur.c || cur.blank; return Object.fromEntries(F.filter(f => v[f] !== (c[f] ?? (NUM.includes(f) ? 0 : ''))).map(f => [f, v[f]])); };
function openCard(c, b, again) {
  const id = c?.brand || b; cur = { c, b: id, blank: { type: ar('بوست'), stage: 0, batch: 1, rev: 0, who: brands[id].team?.content || '' }, stop: cur?.stop }; const v = c || cur.blank, ok = !c || can(c), ppl = folks(id);
  $('who').innerHTML = opt([['', 'Not set'], ...ppl.map(m => [m.id, m.name + (m.job ? `, ${tr(m.job)}` : '')]), ...(c?.who && !ppl.some(m => m.id === c.who) ? [[c.who, nameOf(c.who)]] : [])], v.who);
  $('type').innerHTML = opt(TYPES.map(x => [x, tr(x)])); $('stage').innerHTML = opt(ST.map((s, i) => [i, s.n]).filter(([i]) => admin() || i <= 2 || i === v.stage));
  F.forEach(f => $(f).value = v[f] ?? ''); $('title').value = tr(v.title ?? ''); $('title').disabled = !ok;[1, 2, 3, 4].forEach(i => $('dF' + i).disabled = !ok); $('dRO').hidden = ok; $('dSave').hidden = !ok; $('dSave').textContent = c ? 'Save' : 'Add card'; $('dDel').hidden = !c || !admin(); $('dDel').textContent = 'Delete'; delete $('dDel').dataset.sure;
  $('dBrand').innerHTML = `${dot(brands[id].color)}<span class="mut">${esc(brands[id].name)}</span>`; $('dSteps').innerHTML = ST.map((_, i) => `<i ${i <= v.stage ? `style="background:var(--s${v.stage})"` : ''}></i>`).join('');
  $('dStage').innerHTML = tag(v.stage) + (c && late(c) ? ` <span class="bad sm">${late(c)}</span>` : ''); $('dActs').innerHTML = c ? btns(c) + (admin() && c.stage < 2 && c.who && c.who !== me.id && mem(c.who) ? `<button class="b" data-remindc="${at(c)}">${icon('chat')}Send reminder</button>` : '') + `<button class="b" data-sendc="${at(c)}">${icon('send')}Send to someone</button>` : ''; $('dMore').open = !c; $('dCap').hidden = !v.caption;
  $('dLinks').innerHTML = [['file', 'Open file'], ['post', 'Open post']].filter(([k]) => isUrl(v[k])).map(([k, t]) => out(v[k], t)).join(''); $('dTalk').hidden = !c; $('dDup').hidden = !c || !ok; if (!again || $('dView').dataset.u !== (v.file || '')) { $('dView').dataset.u = v.file || ''; $('dView').innerHTML = preview(v.file) ? '<button type="button" class="b" id="dPrev">Preview file here</button>' : ''; if ($('dPrev')) $('dPrev').onclick = () => $('dView').innerHTML = preview(v.file); }
  if (!again) { cur.stop?.(); $('cText').value = ''; $('dLog').innerHTML = ''; cur.stop = c && db.col(`brands/${id}/log`, l => $('dLog').innerHTML = l.sort((x, y) => y.at - x.at).map(x => logRow(x)).join('') || '<p class="mut">No comments yet. Start the conversation.</p>', fail, { where: ['card', c.id] }); $('drawer').showModal(); $('drawer').querySelector('.body').scrollTop = 0; if (!c) $('title').focus(); else $('dX').focus(); }
}
function check(v) { if (!v.title) { toast('Enter the card name.'); $('title').focus(); return false; } for (const f of ['file', 'post']) if (v[f] && !isUrl(v[f])) { toast('The link must start with https://'); $(f).focus(); return false; } return true; }
async function saveCard() {
  const v = read(), c = cur.c; if (!check(v)) return false; $('dSave').disabled = true; let ok = true;
  if (c) { const p = changed(); if (p.stage === 3 && !p.sent) p.sent = stamp(); if (Object.keys(p).length) { ok = await save([{ patch: path(c), data: p }, ...('stage' in p ? [logOp({ ...c, title: v.title }, 'move', ST[p.stage].a, p.stage < 2 && v.who)] : p.who && v.stage < 2 ? [logOp({ ...c, title: v.title }, 'assign', '', p.who)] : [])], 'Saved'); if (ok) cur.c = { ...c, ...p }; } }
  else { if (v.stage === 3 && !v.sent) v.sent = stamp(); const k = uid('c'); ok = await save([{ set: `brands/${cur.b}/cards/${k}`, data: { ...v, month: flt.month, moved: today() } }, ...(v.who && v.stage < 2 ? [logOp({ ...v, brand: cur.b, id: k }, 'assign', '', v.who)] : [])], 'Card added'); }
  $('dSave').disabled = false; return ok;
}
function closeCard(force) {
  if (!force && !$('dSave').hidden && (Object.keys(changed()).length || $('cText').value.trim())) return ask('Wait! You have unsaved changes', '<p>Save them before closing?</p>', 'Save and close', async () => { if (!await saveCard()) return true; if ($('cText').value.trim()) await comment(); closeCard(1); return true; }, () => closeCard(1), 'Close without saving');
  cur?.stop?.(); cur = null; $('drawer').close();
}
async function comment() { const t = $('cText').value.trim(); if (t && await save([logOp(cur.c, 'comment', t)])) $('cText').value = ''; }


function ask(title, body, ok, fn, no, noText = 'Cancel', extra = '') {
  stopT?.(); stopT = null;
  const f = $('dlgForm'); f.innerHTML = `<h2>${esc(title)}</h2>${body}<div class="end"><button class="b p" id="dlgOk">${ok}</button><button type="button" class="b g" id="dlgNo">${noText}</button>${extra}</div>`;
  f.onsubmit = async e => { e.preventDefault(); $('dlgOk').disabled = true; const r = await fn(); if ($('dlgOk')) $('dlgOk').disabled = false; if (r !== false && r !== undefined) $('dlg').close(); };
  $('dlgNo').onclick = () => { $('dlg').close(); no?.(); }; if (!$('dlg').open) $('dlg').showModal();
}
const armed = (b, t) => b.dataset.sure ? true : (b.dataset.sure = 1, b.textContent = t, false);
const lf = (t, id, a = '', w = '') => `<label class="l ${w}">${t}<input class="in" id="${id}" ${a}></label>`;
const pid = k => 't' + k[0].toUpperCase() + k.slice(1), pick3 = (t = {}) => ROLES.map(([k, n]) => `<label class="l">${n}<select class="in" id="${pid(k)}">${opt([['', 'Not set'], ...members.map(m => [m.id, m.name + (m.job ? `, ${tr(m.job)}` : '')])], t[k])}</select></label>`).join('');
const colors = v => `<div class="l w">Color<div class="sw" role="radiogroup" aria-label="Brand color">${PAL.map((c, i) => `<input type="radio" name="col" value="${i}" style="--c:${c}" aria-label="Color ${i + 1}" ${i === (v | 0) ? 'checked' : ''}>`).join('')}</div></div>`;
const gen = s => `<label class="l w">Package<select class="in" id="bPack">${opt([['8,4', 'Starter: 8 posts and 4 reels'], ['12,8', 'Growth: 12 posts and 8 reels'], ['16,12', 'Full: 16 posts and 12 reels'], ['', 'Other numbers']], '8,4')}</select></label>${lf('Posts', 'bPosts', 'type="number" min="0" max="60" value="8" required')}${lf('Reels', 'bReels', 'type="number" min="0" max="60" value="4" required')}${lf('Payment date', 'bStart', `type="date" required value="${s}"`, 'w')}`;
const wireGen = () => { const p = $('bPack'), a = $('bPosts'), r = $('bReels'); p.onchange = () => { if (p.value) [a.value, r.value] = p.value.split(','); else a.focus(); }; a.oninput = r.oninput = () => { const v = a.value + ',' + r.value; p.value = [...p.options].some(o => o.value === v) ? v : ''; }; };
const readTeam = () => Object.fromEntries(ROLES.map(([k]) => [k, $(pid(k)).value]));

const grant = (id, t) => [...new Set(Object.values(t))].map(mem).filter(m => m && m.role !== 'admin' && !(m.brands || []).includes(id)).map(m => ({ patch: 'members/' + m.id, data: { brands: [...(m.brands || []), id] } }));
const monthOps = (id, s, p, r, t) => { const m = makeMonth(s, p, r, t); return ['cards', 'steps'].flatMap(k => Object.entries(m[k]).map(([i, d]) => ({ set: `brands/${id}/${k}/${i}`, data: d }))); };
const monthLog = (id, s, n, t) => t?.content ? [logOp({ brand: id, id: '', title: `Month of ${fmt(s)}, ${count(n, CARDS)}` }, 'assign', '', t.content)] : [];
function newBrand() {
  ask('New brand', `<div class="g2">${lf('Brand name', 'bName', 'maxlength="60" required', 'w')}${colors(Object.keys(brands).length)}${gen(today())}${pick3()}</div><p class="note" style="margin-top:16px">This creates the month’s empty cards in two dated batches. Content gets the strategy and plan tasks. When a card moves to production, it goes to the designer or editor by itself.</p>`, 'Create brand', async () => {
    const name = $('bName').value.trim(), p = +$('bPosts').value, r = +$('bReels').value, s = $('bStart').value, t = readTeam(), id = uid('b'); if (!name) return toast('What’s the brand called? Name it first.'), false; if (p + r < 1) return toast('Add at least one post or reel.'), false;
    const ok = await save([{ set: 'brands/' + id, data: { name, color: +$('dlgForm').col.value, months: [s], archived: false, team: t, links: {}, notes: '' } }, ...grant(id, t), ...monthOps(id, s, p, r, t), ...monthLog(id, s, p + r, t), ...startTasks(id, s, t, 1)], 'Brand ready. Let’s create'); if (ok) location.hash = 'b/' + id; return ok;
  }); wireGen();
}
function newMonth(b) {
  ask('New month for ' + b.name, `<div class="g2">${gen(lastMonth(b) ? plus(lastMonth(b), 30) : today())}</div>`, 'Create month', async () => {
    const p = +$('bPosts').value, r = +$('bReels').value, s = $('bStart').value; if (p + r < 1) return toast('Add at least one post or reel.'), false; if ((b.months || []).includes(s)) return toast('There’s already a month with that start date.'), false;
    const ok = await save([{ patch: 'brands/' + b.id, data: { months: [...(b.months || []), s] } }, ...monthOps(b.id, s, p, r, b.team), ...monthLog(b.id, s, p + r, b.team), ...startTasks(b.id, s, b.team)], 'New month ready. Let’s go'); if (ok) { flt.month = s; lane = -1; draw(); } return ok;
  }); wireGen();
}
function editBrand(b) {
  const k = b.links || {}, u = 'type="url" placeholder="https://"';
  ask('Edit ' + b.name, `<div class="g2">${lf('Brand name', 'bName', `maxlength="60" required value="${esc(b.name)}"`, 'w')}${colors(b.color)}${pick3(b.team)}${lf('Drive folder', 'k_drive', `${u} value="${esc(k.drive)}"`, 'w')}${lf('Brief', 'k_brief', `${u} value="${esc(k.brief)}"`, 'w')}${lf('Facebook', 'k_facebook', `${u} value="${esc(k.facebook)}"`)}${lf('Instagram', 'k_instagram', `${u} value="${esc(k.instagram)}"`)}<label class="l w">Notes for the team<textarea class="in" id="bNotes" maxlength="3000">${esc(b.notes)}</textarea></label></div>`, 'Save', async () => {
    const name = $('bName').value.trim(), t = readTeam(), links = Object.fromEntries(['drive', 'brief', 'facebook', 'instagram'].map(x => [x, $('k_' + x).value.trim()])); if (!name) return toast('What’s the brand called? Name it first.'), false; if (Object.values(links).some(x => x && !isUrl(x))) return toast('Links must start with https://'), false;
    return save([{ patch: 'brands/' + b.id, data: { name, color: +$('dlgForm').col.value, team: t, links, notes: $('bNotes').value.trim() } }, ...grant(b.id, t)], 'Saved');
  }, null, 'Cancel', '<button type="button" class="b g d" id="arc">Archive brand</button>');
  $('arc').onclick = async () => { if (armed($('arc'), 'Sure? Archive') && await save([{ patch: 'brands/' + b.id, data: { archived: true } }], 'Brand archived')) { $('dlg').close(); location.hash = 'brands'; } };
}
const inviteText = m => `Hi ${m.name}, welcome to the team. I’ve added you to Random Flow, where all our work happens.\n1. Open: ${location.origin + location.pathname}\n2. Sign in with your Google account ${m.id}, or tap “First time?” and create a password for the same email.\n3. Pick your look in Settings. Your work is in Tasks.`;
function editMem(m) {
  ask(m ? 'Edit ' + m.name : 'New member', `<div class="g2">${lf('Name', 'mName', `maxlength="40" required value="${esc(m?.name)}"`)}${lf('Job', 'mJob', `maxlength="40" placeholder="Content, designer, media buyer" value="${esc(m?.job)}"`)}${lf('Email', 'mMail', `type="email" maxlength="120" required placeholder="name@gmail.com" value="${esc(m?.id)}" ${m ? 'disabled' : ''}`, 'w')}${lf('WhatsApp number for reminders, only managers see it', 'mTel', `type="tel" inputmode="tel" dir="ltr" maxlength="20" placeholder="010 or country code" value="${esc(m ? phones[m.id] : '')}"`, 'w')}<label class="l w">Access<select class="in" id="mRole" ${m?.id === me.id ? 'disabled' : ''}>${opt([['team', 'Team member: writes and produces, up to review'], ['admin', 'Manager: approves, publishes and sees every brand']], m?.role || 'team')}</select></label><fieldset class="w" id="mBrands"><b>Brands they can see</b>${list().map(b => `<label class="chk"><input type="checkbox" value="${esc(b.id)}" ${m?.brands?.includes(b.id) ? 'checked' : ''}>${dot(b.color)}${esc(b.name)}</label>`).join('') || '<p class="mut">No brands yet.</p>'}</fieldset></div>`, m ? 'Save' : 'Add and copy invite', async () => {
    const mail = $('mMail').value.trim().toLowerCase(), name = $('mName').value.trim(); if (!name) return toast('Enter the name.'), false; if (!m && mem(mail)) return toast('This member is already here.'), false; const tel = $('mTel').value.trim(), n = phoneOf(tel); if (tel && !n) return toast('That number isn’t right. Outside Egypt, include the country code.'), false;
    const v = { name, role: $('mRole').value, job: $('mJob').value.trim(), brands: [...[...$('mBrands').querySelectorAll('input:checked')].map(i => i.value), ...(m?.brands || []).filter(b => brands[b]?.archived)] };
    const ok = await save([{ set: 'members/' + mail, data: v }, ...(n ? [{ set: 'phones/' + mail, data: { n } }] : phones[mail] ? [{ del: 'phones/' + mail }] : [])], 'Saved'); if (ok && !m) copy(inviteText({ ...v, id: mail }), 'Member added and invite copied. Send it over.'); return ok;
  }, null, 'Cancel', m && m.id !== me.id ? '<button type="button" class="b g d" id="mDel">Remove from team</button>' : '');
  const r = () => $('mBrands').hidden = $('mRole').value === 'admin'; $('mRole').onchange = r; r();
  if ($('mDel')) $('mDel').onclick = async () => { if (armed($('mDel'), 'Sure? Remove') && await save([{ del: 'members/' + m.id }, ...(faces[m.id] ? [{ del: 'faces/' + m.id }] : []), ...(phones[m.id] ? [{ del: 'phones/' + m.id }] : [])], 'Member removed')) $('dlg').close(); };
}
function pickFace() {
  let v = faces[me.id]?.v || '', u = faces[me.id]?.u; const L = Object.keys(FACES).filter(k => k === 'dr' ? admin() : k !== 'widow' || k === v) ;
  ask('Pick your look', `<div class="fme"><div id="fBig"></div><div><b>${esc(me.name)}</b><p class="mut sm">This is what the team sees next to your work.</p><div class="acts"><label class="b up">${icon('plus')}Upload photo<input type="file" id="fFile" accept="image/*"></label><button type="button" class="b g" id="fNone">Just my initial</button></div></div></div><div class="fgrid" id="fGrid">${L.map(k => `<label title="${esc(FACES[k][0])}"><input type="radio" name="face" value="${k}" ${k === v ? 'checked' : ''} aria-label="${esc(FACES[k][0])}"><span style="background:${FACES[k][1]}">${faceSvg(k)}</span></label>`).join('')}</div>`, 'Use this look', () => save([v ? { set: 'faces/' + me.id, data: { v } } : { del: 'faces/' + me.id }], 'New look, looking good'));
  const show = () => $('fBig').innerHTML = avOf(me.id, me.name, v, u, 'xl'), off = () => document.querySelectorAll('[name=face]:checked').forEach(x => x.checked = false); show();
  $('fGrid').onchange = e => { v = e.target.value; u = ''; show(); }; $('fNone').onclick = () => { v = u = ''; off(); show(); };
  $('fFile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { v = await shrink(f); u = ''; off(); show(); } catch (x) { console.error(x); toast('That image won’t open. Try JPG or PNG.'); } };
}
function csv() {
  const q = s => { s = String(s ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replaceAll('"', '""')}"`; }, b = brands[lastBrand];
  download(`${b.name}-${flt.month}.csv`, '\ufeff' + [['Card', 'Type', 'Product', 'Stage', 'Owner', 'Batch', 'Due', 'Post date', 'Copy', 'Caption', 'File', 'Post', 'Revisions'], ...cardsOf(b.id).filter(c => c.month === flt.month).sort((x, y) => (x.pub || '').localeCompare(y.pub || '')).map(c => [tr(c.title), tr(c.type), c.product, ST[c.stage].n, nameOf(c.who), c.batch, c.due, c.pub, c.text, c.caption, c.file, c.post, c.rev])].map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
}


const ERR = { 'invalid-credential': 'Wrong email or password. Check and try again.', 'wrong-password': 'Wrong email or password. Check and try again.', 'user-not-found': 'Wrong email or password. Check and try again.', 'email-already-in-use': 'This email already has an account. Sign in, or tap “Forgot password”.', 'weak-password': 'That password is too easy. Use 8 characters or more.', 'too-many-requests': 'Easy! Too many tries. Wait a bit and try again.', 'network-request-failed': 'You’re offline. Check your connection and try again.', 'popup-blocked': 'Your browser blocked the Google window. Allow pop-ups and try again.', 'invalid-email': 'That email doesn’t look right.', 'user-disabled': 'This account is disabled. Ask your manager.' };
function login(mode, note = '', good) {
  document.querySelectorAll('dialog[open]').forEach(d => d.close()); $('app').hidden = true; const first = $('login').hidden; $('login').hidden = false; Scene.show(); const L = $('lform'), n = note ? `<p class="note ${good ? 'ok' : 'bad'}" role="alert">${esc(note)}</p>` : '', keepMail = $('lMail')?.value || '';
  const pw = (id, ac, t = 'Password') => `<label class="l">${t}<span class="pw" style="display:block"><input class="in" id="${id}" type="password" autocomplete="${ac}" required minlength="${ac === 'new-password' ? 8 : 1}"><button type="button" id="eye" aria-label="Show password" aria-pressed="false">${icon('eye')}</button></span></label>`, mail = `<label class="l">Email<input class="in" id="lMail" type="email" autocomplete="username" required placeholder="name@gmail.com" value="${esc(keepMail)}"></label>`, stay = '<label class="chk"><input type="checkbox" id="lKeep" checked>Keep me signed in</label>';
  const go = async (b, f) => { b.disabled = true; try { await f(); } catch (e) { const k = String(e.code || '').replace('auth/', ''); if (/popup-closed|cancelled-popup/.test(k)) { b.disabled = false; return; } console.error(k || e); if (k === 'verify-not-sent') return login('verify', 'The link wasn’t sent. Tap “Send again”.'); login(mode, ERR[k] || 'Sign-in got stuck. Try again.'); } };
  if (mode === 'load') L.innerHTML = '<p role="status">One sec, warming up…</p>';
  else if (mode === 'error') L.innerHTML = `<h1>The system won’t open</h1><p>${user ? 'You are signed in, but your data did not load. Reload, and if it keeps happening, sign in again.' : 'Check your connection and reload the page.'}</p>${note ? `<p class="note ltr">${esc(note)}</p>` : ''}<div class="acts" style="margin-top:16px"><button class="b p" id="re">Reload</button>${user ? '<button class="b" id="swap">Sign in again</button>' : ''}</div>`;
  else if (mode === 'denied') L.innerHTML = `<h1>You’re not on the list yet</h1><p>Send this email to your manager to be added. The page will open by itself.</p><p class="note ltr">${esc(user.email)}</p><button class="b" id="swap" style="margin-top:16px">Use another account</button>`;
  else if (mode === 'verify') L.innerHTML = `<h1>Verify your email</h1><p>We sent a link to <span dir="ltr">${esc(user.email)}</span>. Open it, then come back here. Can’t find it? Check Spam.</p>${n}<div class="acts" style="margin-top:16px"><button class="b p" id="done">I verified it</button><button class="b" id="again">Send again</button><button class="b g" id="swap">Another account</button></div>`;
  else if (db.demo && mode === 'demo') L.innerHTML = `<h1>Welcome. Who are you today?</h1><p>This is a demo. Pick anyone and see the system through their eyes.</p><div class="who">${db.people().sort((a, b) => (a.role > b.role) - (a.role < b.role)).map(m => `<button data-enter="${esc(m.id)}">${avOf(m.id, m.name, m.v)}<span><b>${esc(m.name)}</b><small>${txt(m.job)}</small></span></button>`).join('')}</div><p class="mut sm" style="margin-top:18px">Your team will sign in with email and password, or with Google.</p><button class="a" data-mode="in">See the sign-in page</button>`;
  else if (mode === 'reset') L.innerHTML = `<h1>New password</h1><p>Enter your email and we’ll send a link to set your password.</p><form id="lf">${n}${mail}<button class="b p">Send the link</button></form><button class="a" data-mode="in">Back to sign in</button>`;
  else { const up = mode === 'up'; L.innerHTML = `<h1>${up ? 'Welcome, first time here' : 'Let’s get you in'}</h1><p>${up ? 'Create a password for the email your manager added.' : 'Use the email your manager added to the team.'}</p><form id="lf">${n}${mail}${pw('lPass', up ? 'new-password' : 'current-password', up ? 'Choose a password, 8 characters or more' : 'Password')}<div class="lrow">${stay}${up ? '' : '<button type="button" class="a" data-mode="reset">Forgot password</button>'}</div><button class="b p">${up ? 'Create account' : 'Sign in'}</button></form><p class="or" style="margin-block:18px">or</p><button class="b" id="goo" type="button">Continue with Google</button>${isIOS && inApp() ? '<p class="mut sm" style="margin-top:10px">If Google doesn’t open here, use your email and password. No password yet? Tap “Forgot password”.</p>' : ''}<button class="a" data-mode="${up ? 'in' : 'up'}" style="margin-top:14px">${up ? 'Have an account? Sign in' : 'First time? Create a password'}</button>`; }
  if (first || L.dataset.m !== mode) { L.dataset.m = mode; L.classList.remove('enter'); void L.offsetWidth; L.classList.add('enter'); }
  if (db?.demo && $('lf')) { L.insertAdjacentHTML('beforeend', '<button class="a" data-mode="demo">Back to the demo</button>'); L.querySelectorAll('.in').forEach(i => i.disabled = true); }
  const f = $('lf'), on = (i, h) => $(i) && ($(i).onclick = h);
  if (f) f.onsubmit = e => { e.preventDefault(); if (db.demo) return; const m = $('lMail').value.trim(), p = $('lPass')?.value, k = $('lKeep')?.checked; if (mode === 'up' && p.length < 8) return login('up', ERR['weak-password']); go(f.querySelector('.b.p'), async () => { if (mode === 'reset') { try { await db.reset(m); } catch (x) { if (!/user-not-found/.test(x.code)) throw x; } login('in', 'If this email has an account, a link is on its way.', 1); } else await (mode === 'up' ? db.signUp(m, p, k) : db.signIn(m, p, k)); }); };
  on('goo', e => { if (db.demo) return toast('This is just the look. Real sign-in works on the live site.'); const k = $('lKeep').checked; go(e.currentTarget, () => db.google(k)); }); on('eye', () => { const s = $('lPass').type === 'password'; $('lPass').type = s ? 'text' : 'password'; $('eye').setAttribute('aria-pressed', s); });
  on('swap', () => db.signOut()); on('re', () => location.reload()); on('done', e => go(e.currentTarget, async () => { if (!await db.verified()) login('verify', 'Not verified yet. Open the link in your email first.'); })); on('again', e => go(e.currentTarget, async () => { await db.resend(); login('verify', 'Link sent again.', 1); }));
}


const ACT = {
  face: pickFace,
  allow, send: () => sendForm(route().b ? { b: route().b } : {}), bulkGo, newAd: () => editAd(), newBrand, newMem: () => editMem(), newMonth: () => newMonth(brands[route().b]), editBrand: () => editBrand(brands[route().b]), newCard: () => openCard(null, route().b), clientMsg: () => clientMsg(brands[route().b]), csv, unpick: () => { picked.clear(); draw(); },
  mPrev: () => shift(-1), mNext: () => shift(1), mNow: () => { month = today().slice(0, 7); draw(); }, out: () => db.signOut(), reset: async () => { try { await db.reset(me.id); toast('The link is in your inbox.'); } catch (e) { console.error(e); toast('The email wasn’t sent. Try again.'); } },
  backup: () => download(`random-flow-${today()}.json`, JSON.stringify({ date: new Date().toISOString(), members, phones, brands: Object.values(brands).map(b => ({ ...b, cards: cardsOf(b.id), steps: data[b.id]?.steps || [], tasks: tasksIn(b.id), ads: adsIn(b.id), reports: data[b.id]?.reports || [] })), money }, null, 1), 'application/json'),
  editRep: () => editRep(brands[route().b]), print: printRep,
  install: async () => { const p = window.flowApp; if (!p) return; p.prompt(); const r = await p.userChoice; if (r.outcome === 'accepted') window.flowApp = null; draw(); },
  resetDemo: () => ask('Reset the examples?', '<p>Everything you did in the demo will be erased.</p>', 'Reset', () => { localStorage.removeItem('random-flow-demo-5'); location.reload(); })
};
const shift = n => { const d = day(month + '-01'); d.setMonth(d.getMonth() + n); month = iso(d).slice(0, 7); draw(); };
async function act(c, f) { 
  if ($('drawer').open && cur?.c) { if (!await saveCard()) return; c = cur.c; } f(c);
}
document.addEventListener('pointerdown', e => aim = [e.clientX, e.clientY], true);
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!e.target.closest('.find')) $('hits').hidden = true; if (e.target.closest('#bell')) return bell(); if (!e.target.closest('#notes') || e.target.closest('[data-open],[data-go2],[data-task]')) bell(false); if (!b) return; const d = b.dataset; let c;
  if ((d.open || d.task) && b.closest('#dlg')) $('dlg').close(); if (d.pay) { const [i, m] = d.pay.split('|'); return payForm(brands[i], m); } if (d.renew) return copy(renewMsg(brands[d.renew]), 'Message copied. Send it to the client.'); if (d.task || d.ad || d.adgo || d.sendto || d.sendc) { $('hits').hidden = true; if (d.task) (c = findT(d.task)) && openTask(c); else if (d.ad) (c = findA(d.ad)) && editAd(c); else if (d.adgo) { const [st, k] = d.adgo.split('|'); (c = findA(k)) && adGo(c, +st); } else if (d.sendto) sendForm({ to: [d.sendto], pre: folksBrand(d.sendto) }); else (c = find(d.sendc)) && act(c, x => sendForm({ b: x.brand, card: x.id, title: x.title, link: x.file || '', kind: x.stage ? (x.type === ar('ريل') ? 'video' : 'design') : 'copy' })); }
  else if (d.close != null) closeCard(); else if (d.act) { $('hits').hidden = true; ACT[d.act]?.(); } else if (d.enter) db.enter(d.enter); else if (d.mode) login(d.mode);
  else if (d.open) { $('hits').hidden = true; (c = find(d.open)) && openCard(c); } else if (d.go) (c = find(d.go)) && act(c, x => move(x, Math.min(5, x.stage + 1))); else if (d.back) (c = find(d.back)) && act(c, back);
  else if (d.lane) { lane = +d.lane; draw(); } else if (d.sort) { sort = [d.sort, sort[0] === d.sort ? -sort[1] : 1]; draw(); } else if (d.tasks) { taskOf = d.tasks; $('hits').hidden = true; $('q').value = ''; location.hash === '#tasks' ? draw() : location.hash = 'tasks'; }
  else if (d.go2) { location.hash = d.go2; $('hits').hidden = true; $('q').value = ''; } else if (d.restore) save([{ patch: 'brands/' + d.restore, data: { archived: false } }], 'Brand restored'); else if (d.mem) editMem(mem(d.mem)); else if (d.remind) remind(d.remind); else if (d.remindc) { const c = find(d.remindc); if (c) remind(c.who, c); } else if (d.invite) copy(inviteText(mem(d.invite)), 'Invite copied.'); else if (b.id === 'out') db.signOut();
});
document.addEventListener('change', e => {
  const t = e.target; if (t.id.startsWith('f_')) { flt[t.id.slice(2)] = t.value; if (t.id === 'f_month') lane = -1; draw(); } else if (t.id === 'taskOf') { taskOf = t.value; draw(); }
  else if (t.id === 'theme') { try { t.value ? localStorage.setItem('flow-theme', t.value) : localStorage.removeItem('flow-theme'); } catch { } setTheme(); } else if (t.id === 'lang') setLang(t.value);
  else if (t.id === 'music' || t.id === 'cursor') { try { t.value ? localStorage.setItem('flow-' + t.id, t.value) : localStorage.removeItem('flow-' + t.id); } catch { } if (t.id === 'cursor') Scene.mouse(); else { Scene.drop(); draw(); } }
  else if (t.id === 'tune') { const f = t.files[0]; t.value = ''; if (!f) return; if (f.size > 2e7) return toast('That file is too big. Choose one under 20 MB.'); Scene.setTune(f).then(ok => toast(ok ? 'Your music is saved' : 'That file won’t play. Try MP3.')); }
  else if (t.id === 'motion') { try { t.value ? localStorage.setItem('flow-motion', t.value) : localStorage.removeItem('flow-motion'); } catch { } Scene.apply(); }
  else if (t.dataset.tick) { tick(t.dataset.tick); draw(); }
  else if (t.dataset.pick) { t.checked ? picked.add(t.dataset.pick) : picked.delete(t.dataset.pick); draw(); } else if (t.id === 'pickAll') { document.querySelectorAll('[data-pick]').forEach(x => t.checked ? picked.add(x.dataset.pick) : picked.delete(x.dataset.pick)); draw(); }
  else if (t.id === 'bulkWho' && t.value) { const l = [...picked].map(find).filter(c => c && can(c)), w = t.value; save(l.flatMap(c => [{ patch: path(c), data: { who: w } }, ...(c.stage < 2 && c.who !== w ? [logOp(c, 'assign', '', w)] : [])]), `${count(l.length, CARDS)} now with ${nameOf(w)}`, l.map(c => ({ patch: path(c), data: { who: c.who || '' } }))).then(k => { if (k) { picked.clear(); draw(); } }); }
  else if (t.dataset.step) save([{ patch: `brands/${route().b}/steps/${t.dataset.step}`, data: { done: t.checked } }]).then(k => k || draw());
});
$('q').oninput = () => {
  const s = $('q').value.trim().toLowerCase(), h = $('hits'); if (!s) return h.hidden = true; const m = x => String(x || '').toLowerCase().includes(s);
  const bs = list().filter(b => m(b.name)), cs = everyCard().filter(c => m(c.title) || m(tr(c.title)) || m(c.product) || m(c.text) || m(c.caption) || m(nameOf(c.who))).slice(0, 12), hit = (at, ic, t, k) => `<button ${at}>${ic}<span style="flex:1">${esc(t)}</span><span class="mut sm">${k}</span></button>`;
  const pages = [['home', 'home', 'Home'], ['tasks', 'tasks', 'Tasks'], ['cal', 'cal', 'Calendar'], ['brands', 'brands', 'Brands'], ...(seesAds() ? [['ads', 'ads', 'Ads']] : []), ...(admin() ? [['money', 'money', 'Money'], ['team', 'team', 'Team']] : []), ['settings', 'gear', 'Settings']].filter(x => m(x[2])), acts = [['send', 'Send task'], ...(admin() ? [['newBrand', 'New brand'], ['newMem', 'Add member'], ['backup', 'Backup']] : [])].filter(x => m(x[1])), ts = everyTask().filter(x => m(x.title) || m(tr(x.title)) || m(x.note) || m(nameOf(x.to))).slice(0, 8), ds = everyAd().filter(x => m(x.name)).slice(0, 5);
  h.hidden = false; h.innerHTML = bs.map(b => hit(`data-go2="b/${esc(b.id)}"`, dot(b.color), b.name, 'Brand')).join('') + pages.map(x => hit(`data-go2="${x[0]}"`, icon(x[1]), x[2], 'Page')).join('') + acts.map(x => hit(`data-act="${x[0]}"`, icon('plus'), x[1], 'Action')).join('') + (admin() ? members.filter(x => m(x.name) || m(x.job)).map(x => hit(`data-tasks="${esc(x.id)}"`, av(x.id, 's'), x.name, 'Tasks')).join('') : '')
    + ts.map(x => hit(`data-task="${at(x)}"`, dot(brands[x.brand].color), tr(x.title), x.done ? 'Done' : 'task')).join('') + ds.map(x => hit(`data-ad="${at(x)}"`, icon('ads'), x.name, 'Ad')).join('') + cs.map(c => `<button data-open="${at(c)}">${dot(brands[c.brand].color)}<span style="flex:1">${txt(c.title)}<span class="mut">, ${esc(brands[c.brand].name)}</span></span>${tag(c.stage)}</button>`).join('') || '<p class="mut">We looked. Nothing found.</p>';
};
$('q').onkeydown = e => { if (e.key === 'Escape') { $('q').value = ''; $('hits').hidden = true; } else if (e.key === 'Enter') $('hits').querySelector('button')?.click(); else if (e.key === 'ArrowDown') { e.preventDefault(); $('hits').querySelector('button')?.focus(); } };
$('hits').onkeydown = e => { const n = { ArrowDown: 'nextElementSibling', ArrowUp: 'previousElementSibling' }[e.key]; if (n) { e.preventDefault(); (document.activeElement[n] || $('q')).focus(); } else if (e.key === 'Escape') { $('hits').hidden = true; $('q').focus(); } };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('notes').hidden) { bell(false); $('bell').focus(); } if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK' && me) { e.preventDefault(); $('q').focus(); } });
let held = null; const zone = e => e.target.closest?.('[data-drop],[data-day]');
document.addEventListener('dragstart', e => { const c = e.target.closest?.('[data-card]'); if (!c) return; held = c.dataset.card; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', held); c.classList.add('drag'); });
document.addEventListener('dragend', () => { held = null; document.querySelectorAll('.drag,.over').forEach(x => x.classList.remove('drag', 'over')); });
document.addEventListener('dragover', e => { const z = held && zone(e); document.querySelectorAll('.over').forEach(x => x !== z && x.classList.remove('over')); if (z) { e.preventDefault(); z.classList.add('over'); } });
document.addEventListener('drop', e => {
  const z = held && zone(e), c = z && find(held); if (!c) return; e.preventDefault(); aim = [e.clientX, e.clientY]; if (z.dataset.day) { const p = z.dataset.day; if (p !== c.pub) save([{ patch: path(c), data: { pub: p } }], `${tr(c.title)}: posting on ${fmt(p)}`, [{ patch: path(c), data: { pub: c.pub || '' } }]); }
  else { const to = +z.dataset.drop; c.stage === 3 && to === 1 ? back(c) : move(c, to); }
});
$('dlg').addEventListener('close', () => { stopT?.(); stopT = null; });
$('dSave').onclick = async () => { if (await saveCard()) closeCard(1); }; $('drawer').addEventListener('cancel', e => { e.preventDefault(); closeCard(); });
$('dDel').onclick = async () => { if (!armed($('dDel'), 'Sure? Delete')) return; const { id, brand: _, ...v } = cur.c, p = path(cur.c); closeCard(1); save([{ del: p }], 'Card deleted', [{ set: p, data: v }]); };
$('dDup').onclick = async () => { if (!await saveCard()) return; const { id, brand: b, ...v } = cur.c, k = uid('c'); closeCard(1); if (await save([{ set: `brands/${b}/cards/${k}`, data: { ...v, title: (v.title + ' (copy)').slice(0, 80), stage: 0, rev: 0, sent: '', file: '', post: '', moved: today(), who: brands[b].team?.content || v.who || '' } }], 'Card duplicated in the first stage') && find(`${b}/${k}`)) openCard(find(`${b}/${k}`)); };
$('cForm').onsubmit = e => { e.preventDefault(); comment(); }; $('dCap').onclick = () => copy($('caption').value, 'Caption copied.'); $('dX').innerHTML = icon('x'); $('cSend').innerHTML = icon('send');
addEventListener('hashchange', () => { draw(); scrollTo(0, 0); }); let small = innerWidth <= 860; addEventListener('resize', () => { if (small !== innerWidth <= 860) { small = !small; draw(); } }); setInterval(() => $('dlg').open || draw(), 6e5);

(async () => {
  Scene.start(); login('load'); try { db = window.FLOW_CONFIG ? await firebaseStore(window.FLOW_CONFIG) : demoStore(); } catch (e) { console.error(e); return login('error', 'firebase-load'); }
  if ('serviceWorker' in navigator) { navigator.serviceWorker.addEventListener('message', e => { const g = String(e.data?.open || ''); if (g.startsWith('#')) location.hash = g; else if (me && !document.querySelector('dialog[open]')) { const t = g.startsWith('t:') && findT(g.slice(2)), c = !t && find(g); if (t) openTask(t); else if (c) openCard(c); } }); if ('Notification' in window && Notification.permission === 'granted') navigator.serviceWorker.register('sw.js').catch(e => console.error(e)); }
  db.onUser(u => { if ($('toast').matches(':popover-open')) $('toast').hidePopover(); sync({}); cur?.stop?.(); cur = null; user = u; me = null; members = []; brands = {}; data = {}; phones = {}; setFaces([]); facesIn = false; fired = null; since = 0; $('notes').hidden = true; lastRoute = ''; tried = renewed = false; lastBrand = ''; taskOf = ''; picked.clear(); if (!u) login(db.demo ? 'demo' : 'in'); else if (!u.verified) login('verify'); else { login('load'); subscribe(); } });
})();
}
