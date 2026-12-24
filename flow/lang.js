/* اللغة والشكل: بيتحمّل قبل أي حاجة. البيانات المحفوظة بتفضل عربي، و tr بيترجم عرضها بس */
const LANGS = [['ar', 'العربية'], ['en', 'English']], pref = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const LANG = pref('flow-lang') === 'en' ? 'en' : 'ar', EN = LANG === 'en', LOC = EN ? 'en-GB' : 'ar-EG-u-nu-latn';
const DATA = {
  'الفكرة والنص': 'Idea and copy', 'التنفيذ': 'Production', 'المراجعة': 'Review', 'موافقة العميل': 'Client approval', 'جاهز للنشر': 'Ready to post', 'اتنشر': 'Published',
  'بوست': 'Post', 'ريل': 'Reel', 'كاروسيل': 'Carousel', 'ستوري': 'Story',
  'الاستراتيجي': 'Strategy', 'خطة الشهر': 'Month plan', 'نصوص المحتوى': 'Content copy', 'تصميم': 'Design', 'فيديو': 'Video', 'طلب إعلان': 'Ad request', 'تقرير': 'Report', 'حاجة تانية': 'Something else',
  'فيسبوك وإنستجرام': 'Facebook and Instagram', 'تيك توك': 'TikTok', 'جوجل': 'Google', 'سناب شات': 'Snapchat', 'منصة تانية': 'Another platform',
  'رسايل': 'Messages', 'مبيعات': 'Sales', 'عملاء محتملين': 'Leads', 'زيارات': 'Traffic', 'مشاهدات': 'Views', 'تفاعل': 'Engagement', 'جنيه': 'EGP', 'درهم': 'AED', 'دينار': 'KWD', 'ريال': 'SAR', 'دولار': 'USD',
  'إجابات العميل والصلاحيات، وخطة الشهر من الكونتنت': 'Client answers and access, plus the month plan from Content', 'العميل يوافق على الخطة': 'Client approves the plan', 'تنفيذ الدفعة الأولى ومراجعتها': 'Produce and review the first batch', 'العميل يوافق على الدفعة الأولى': 'Client approves the first batch', 'نشر الدفعة الأولى، والتانية تروح للعميل': 'Publish the first batch, second goes to the client', 'نشر الدفعة التانية، والحملة لو الميزانية اتحددت': 'Publish the second batch, and the campaign if a budget is set', 'تقرير الشهر': 'Month report',
  'المتابعين': 'Followers', 'الوصول': 'Reach', 'زيارات الصفحة': 'Page visits', 'التفاعل': 'Engagement', 'رسايل العملاء': 'Client messages',
  'مدير': 'Manager', 'المدير': 'Manager', 'كونتنت': 'Content', 'مصمم': 'Designer', 'مونتير': 'Video editor', 'أكونت مانجر': 'Account manager', 'أكونت': 'Account', 'ميديا باير': 'Media buyer',
  'مدير تجريبي': 'Demo Manager', 'كونتنت تجريبي': 'Demo Content', 'مصمم تجريبي': 'Demo Designer', 'مونتير تجريبي': 'Demo Editor', 'أكونت تجريبي': 'Demo Account', 'ميديا باير تجريبي': 'Demo Media Buyer', 'كافيه تجريبي': 'Demo Café', 'عيادة تجريبية': 'Demo Clinic', 'متجر تجريبي': 'Demo Store', 'حملة تجريبية': 'Demo campaign', 'تصميم غلاف الهايلايتس': 'Highlights cover design', 'فيديو تعريفي': 'Intro video', 'صور المنتجات': 'Product photos', 'ملاحظة تجريبية': 'Demo note'
};
const ar = s => s, tr = s => { if (!EN || typeof s !== 'string') return s; if (Object.hasOwn(DATA, s)) return DATA[s]; const m = s.match(/^(.+) (\d+)$/); return m && Object.hasOwn(DATA, m[1]) ? `${DATA[m[1]]} ${m[2]}` : s; };
function setTheme() { const t = pref('flow-theme') || 'dark', d = document.documentElement; t === 'auto' ? delete d.dataset.theme : d.dataset.theme = t; }
function setLang(l) { try { localStorage.setItem('flow-lang', l); } catch { } location.reload(); }
/* كلام index.html نفسه */
function staticEn(map) {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, t = n.data.trim(); if (map[t] != null) n.data = n.data.replace(t, map[t]); }
  document.querySelectorAll('[placeholder],[aria-label]').forEach(e => ['placeholder', 'aria-label'].forEach(a => { const v = map[e.getAttribute(a)]; if (v) e.setAttribute(a, v); })); document.title = map['راندوم فلو'];
}
document.documentElement.lang = LANG; document.documentElement.dir = EN ? 'ltr' : 'rtl'; setTheme();
/* زرار التثبيت: المتصفح بيبعت الحدث بدري، فبنحتفظ بيه للإعدادات */
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.flowApp = e; });
addEventListener('DOMContentLoaded', () => document.querySelectorAll('[data-lang]').forEach(b => { const [k, n] = LANGS[EN ? 0 : 1]; b.lang = k; b.textContent = b.dataset.lang === 'short' ? (EN ? 'ع' : 'EN') : n; b.title = n; b.setAttribute('aria-label', n); b.onclick = () => setLang(k); }));
