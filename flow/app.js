{
const PAL = ['#0b6b68', '#b4551d', '#1f5fd0', '#a3336b', '#17683a', '#6d3be0', '#9a5b00', '#566074'], C = i => PAL[(i | 0) % 8];
let phones = {}, lastRoute = '', aim = [0, 0];
let db, user = null, me = null, members = [], brands = {}, data = {}, subs = {}, cur = null, timer, tried = false;
let flt = { month: '', batch: '', type: '', who: '' }, lastBrand = '', lane = -1, month = today().slice(0, 7), sort = ['pub', 1], picked = new Set(), taskOf = '';
const admin = () => me?.role === 'admin', can = c => admin() || c.stage <= 2;
const mem = e => members.find(m => m.id === e), nameOf = e => mem(e)?.name || (e ? e.split('@')[0] : '');
const list = () => Object.values(brands).filter(b => !b.archived).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
const cardsOf = b => data[b]?.cards || [], everyCard = () => list().flatMap(b => cardsOf(b.id));
const lastMonth = b => [...(b.months || [])].sort().at(-1) || '', monthCards = b => cardsOf(b.id).filter(c => c.month === lastMonth(b));
const hue = s => PAL[[...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 8];
const av = (e, s = '') => e ? `<span class="av ${s}" style="background:${hue(e)}" title="${esc(nameOf(e))}">${esc([...nameOf(e)][0] || '؟')}</span>` : `<span class="av none ${s}" title="من غير مسؤول">؟</span>`;
const dot = c => `<span class="dot" style="background:${C(c)}"></span>`, tag = i => `<span class="tag" style="--c:var(--s${i})">${ST[i].n}</span>`;
const at = c => `${esc(c.brand)}/${esc(c.id)}`, path = c => `brands/${c.brand}/cards/${c.id}`;
const find = k => { const i = k.indexOf('/'); return cardsOf(k.slice(0, i)).find(c => c.id === k.slice(i + 1)); };
const opt = (l, v) => l.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v ?? '') ? 'selected' : ''}>${esc(t)}</option>`).join('');
const isUrl = s => /^https:\/\//.test(s || ''), out = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`;

/* ---------- الاشتراكات ---------- */
const fail = e => { console.error(e); toast('فيه بيانات ما اتحمّلتش. افتح الصفحة تاني.'); };
function sync(want) { Object.keys(subs).forEach(k => { if (!want[k]) { subs[k](); delete subs[k]; } }); Object.entries(want).forEach(([k, f]) => subs[k] ??= f()); }
function subscribe() {
  if (!me) return sync(user ? { me: watchMe } : {});
  const w = { me: watchMe, members: () => db.col('members', l => { members = l; draw(); }, fail) };
  if (admin()) w.brands = () => db.col('brands', l => { brands = Object.fromEntries(l.map(b => [b.id, b])); subscribe(); draw(); }, fail);
  if (admin()) w.phones = () => db.col('phones', l => { phones = Object.fromEntries(l.map(x => [x.id, x.n])); }, fail);
  const ids = admin() ? Object.keys(brands) : me.brands || [];
  if (!admin()) Object.keys(brands).forEach(b => ids.includes(b) || delete brands[b]);
  ids.forEach(b => {
    if (!admin()) w['b:' + b] = () => db.doc('brands/' + b, x => { x ? brands[b] = x : delete brands[b]; draw(); }, fail);
    if (brands[b]?.archived) return;
    const put = (k, f) => w[k + ':' + b] = () => db.col(`brands/${b}/${k}`, l => { (data[b] ??= {})[k] = f(l); draw(); }, fail, k === 'log' ? { latest: 25 } : {});
    put('cards', l => l.map(c => ({ ...c, brand: b, title: String(c.title || ''), stage: Math.min(5, Math.max(0, c.stage | 0)) }))); put('steps', l => l); put('log', l => l.map(x => ({ ...x, brand: b })));
  });
  sync(w);
}
const watchMe = () => db.doc('members/' + user.email, async m => {
  if (!m) {
    if (!tried && !db.demo) { tried = true; /* أول دخول للمالك بس، والقواعد بترفض أي حد تاني */
      try { await db.run([{ set: 'members/' + user.email, data: { name: user.name || 'المدير', role: 'admin', job: 'مدير', brands: [] } }]); return; } catch { } }
    me = null; sync({ me: watchMe }); return login('denied');
  }
  const was = me?.role; me = m; if (was && was !== m.role) { brands = {}; data = {}; } subscribe(); draw();
}, e => { console.error(e); login('error'); });

/* ---------- الحفظ والرسايل ---------- */
function toast(t, undo) {
  const b = $('toast'), u = b.lastElementChild; if (b.matches(':popover-open')) b.hidePopover(); b.firstElementChild.textContent = t; u.hidden = !undo || !!document.querySelector('dialog[open]');
  u.onclick = () => { b.hidePopover(); undo(); }; b.showPopover(); clearTimeout(timer); timer = setTimeout(() => b.matches(':popover-open') && b.hidePopover(), undo ? 8000 : 4500);
}
async function save(ops, ok, undo) {
  try {
    const p = db.run(ops), r = await Promise.race([p, new Promise(f => setTimeout(f, 9000, 'slow'))]);
    if (r === 'slow') { p.catch(e => { console.error(e); toast('آخر تعديل ما اتحفظش.'); }); toast('النت بطيء. سيب الصفحة مفتوحة لحد ما يتحفظ.'); } else if (ok) toast(ok, undo && (() => save(undo, 'رجع زي ما كان')));
    return true;
  } catch (e) { console.error(e); toast(/permission/.test(e.code || e.message) ? 'مش مسموح لحسابك بالخطوة دي.' : 'الحفظ ماتمّش. جرّب تاني.'); return false; }
}
const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch { toast('النسخ ماتمّش. دوس زرار النسخ تاني.'); } };
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

/* ---------- منطق الكارت ---------- */
const late = c => { const t = today(); return c.stage < 2 && c.due && c.due < t ? 'التسليم اتأخر' : c.stage < 5 && c.pub && c.pub < t ? 'ميعاد النشر عدّى' : ''; };
const stuck = c => okDate(c.moved) && c.stage > 0 && c.stage < 5 ? Math.round((day(today()) - day(c.moved)) / 864e5) : 0, DAYS = ['يوم', 'يومين', 'أيام'];
const left = c => c.sent ? Math.ceil(48 - (Date.now() - new Date(c.sent)) / 36e5) : null;
const waited = c => c.stage === 3 && left(c) !== null && left(c) <= 0;
function flags(c) {
  const r = [], add = (t, k = 'bad') => r.push(`<li class="${k}">${esc(t)}</li>`), h = left(c);
  if (late(c)) add(late(c)); if (c.stage === 3 && h !== null) h > 0 ? add(`باقي ${h} ساعة على رد العميل`, 'ok') : add('عدّت 48 ساعة، كلّم العميل');
  if (stuck(c) > 2) add(`بقاله ${count(stuck(c), DAYS)} في المرحلة دي`, 'mut');
  if (c.stage > 0 && !c.text) add('ناقص النص'); if (c.stage > 1 && !c.file) add('ناقص لينك الملف'); if (c.stage === 5 && !c.post) add('ناقص لينك البوست');
  if (c.rev) add(c.rev > 3 ? `${c.rev} تعديلات، الزيادة عن 3 مدفوعة` : `تعديل ${c.rev} من 3`, c.rev > 3 ? 'bad' : 'mut'); return r.join('');
}
function moveData(c, to, extra = {}) {
  const p = { stage: to, moved: today(), ...extra }, t = brands[c.brand]?.team || {}; if (to === 3) p.sent = stamp();
  const next = to === 0 ? t.content : to === 1 ? (c.type === 'ريل' ? t.video || t.design : t.design) : ''; if (next && to !== c.stage && !('who' in extra)) p.who = next; return p;
}
const old = (c, p) => Object.fromEntries(Object.keys(p).map(k => [k, c[k] ?? (NUM.includes(k) ? 0 : '')]));
const logOp = (c, kind, text, to) => ({ log: c.brand, data: { card: c.id, title: c.title, kind, text, ...(to ? { to } : {}) } });
function move(c, to, extra, more = []) {
  if (to === c.stage) return; if (!can(c) || (!admin() && to > 2)) return toast('الخطوة دي عند المدير.');
  const p = moveData(c, to, extra), who = p.who && p.who !== c.who ? `، ومع ${nameOf(p.who)}` : '';
  const [x, y] = aim;
  return save([{ patch: path(c), data: p }, logOp(c, 'move', ST[to].n, to < 2 && (p.who || c.who)), ...more], `${c.title}: ${ST[to].n}${who}`, [{ patch: path(c), data: old(c, p) }, logOp(c, 'move', ST[c.stage].n)]).then(k => { if (k && to === 5) Scene.burst(x, y); return k; });
}
const btns = (c, k = '') => { const s = ST[c.stage]; return (s.go && (admin() || c.stage < 2) ? `<button class="b p" data-go="${at(c)}">${s.go}</button>` : '') + (s.back && can(c) ? `<button class="b ${k}" data-back="${at(c)}">${s.back}</button>` : ''); };
function back(c) {
  if (c.stage !== 3 && c.stage !== 2) return;
  const client = c.stage === 3;
  ask(client ? 'العميل طلب إيه؟' : 'إيه اللي يتعدل؟', `<label class="l">التعديلات<textarea class="in" id="xText" maxlength="1500" placeholder="اكتبها كلها مرة واحدة"></textarea></label>${client && (c.rev || 0) >= 3 ? '<p class="note bad" style="margin-top:12px">العميل خلّص 3 تعديلات، واللي بعدها مدفوعة حسب العقد.</p>' : ''}`, 'رجّعه للتنفيذ', () => {
    const t = $('xText').value.trim(); return move(c, 1, client ? { rev: (c.rev || 0) + 1 } : {}, t ? [logOp(c, 'comment', t)] : []);
  });
}

/* ---------- الإشعارات: محسوبة من النشاط والمواعيد، من غير تخزين زيادة ---------- */
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const seenKey = () => (db.demo ? 'flow-seen-demo-' : 'flow-seen-') + me.id;
let fired = null, firedDay = '', since = 0, bellAt = 0;
function notices() {
  const out = [], t = today(), t0 = day(t).getTime(), add = (id, at, text, sub, go, due) => out.push({ id, at, text, sub, go, due });
  list().forEach(b => (data[b.id]?.log || []).forEach(l => {
    if (l.by === me.id || !l.at) return; const c = l.card ? cardsOf(b.id).find(x => x.id === l.card) : null, go = c ? `${b.id}/${c.id}` : ''; if (l.card && !c) return;
    if (l.kind === 'comment') { if (admin() || c?.who === me.id) add(l.id, l.at, `${nameOf(l.by)} كتب على ${l.title}`, l.text, go); }
    else if (l.to === me.id) { if (!c || (c.who === me.id && c.stage < 2)) add(l.id, l.at, `عليك: ${l.title}`, b.name + (c ? `، تسليم ${near(c.due)}` : ''), go); }
    else if (admin() && l.kind === 'move' && l.text === ST[2].n && c?.stage === 2) add(l.id, l.at, `${l.title} مستني مراجعتك`, b.name, go);
  }));
  const mine = tasks(me.id), due = (k, f, x) => { const n = mine.filter(f).length; if (n) add(`due-${k}-${t}`, t0, x(count(n, CARDS), n === 1 ? 'ميعاده' : n === 2 ? 'ميعادهم' : 'ميعادها'), 'افتح المهام', '#tasks', 1); };
  due('late', x => x.d && x.d < t, (n, w) => `${n} عدّى ${w}`); due('now', x => x.d === t, (n, w) => `${n} ${w} النهارده`); due('next', x => x.d === plus(t, 1), (n, w) => `${n} ${w} بكرة`);
  return out.sort((a, b) => b.at - a.at).slice(0, 30);
}
function drawBell() {
  const l = notices(), seen = +store(seenKey()) || 0, n = l.filter(x => x.at > seen).length, b = $('bell'); b.innerHTML = icon('bell') + (n ? `<span class="n">${n}</span>` : ''); b.setAttribute('aria-label', n ? `الإشعارات، ${n} جديد` : 'الإشعارات');
  const can = 'Notification' in window && 'serviceWorker' in navigator, p = can ? Notification.permission : '';
  $('notes').innerHTML = `<div class="bh"><h2>الإشعارات</h2></div>${p === 'default' ? `<div class="ntop"><p class="sm">يوصلك إشعار على الجهاز طول ما الصفحة مفتوحة، حتى لو إنت في برنامج تاني.</p><button class="b p" data-act="allow">شغّل إشعارات الجهاز</button></div>` : p === 'denied' ? '<div class="ntop"><p class="sm">إشعارات الجهاز مقفولة من المتصفح. تقدر تفتحها من إعدادات الموقع جنب اللينك.</p></div>' : ''}${l.map(x => `<button class="r ${x.at > (bellAt || seen) ? 'new' : ''}" ${x.go.startsWith('#') ? `data-go2="${x.go.slice(1)}"` : x.go ? `data-open="${esc(x.go)}"` : 'data-go2="tasks"'}><span class="m"><b>${esc(x.text)}</b><small>${esc(x.sub).slice(0, 160)}</small></span><span class="e mut">${x.due ? 'النهارده' : ago(x.at)}</span></button>`).join('') || '<p class="empty">مفيش إشعارات لسه.</p>'}`;
  /* أول 5 ثواني بتتحمّل البيانات القديمة، فمفيش تنبيه عليها */
  const old = fired; fired = new Set([...(fired || []), ...l.map(x => x.id)]); if (!old || Date.now() - since < 5000) { firedDay = today(); return; }
  const fresh = l.filter(x => !old.has(x.id) && (x.due ? firedDay !== today() : x.at > Date.now() - 6e5)); firedDay = today(); if (fresh.length) alertAll(fresh);
}
async function alertAll(l) {
  b_shake(); if (document.hasFocus()) { if (!$('toast').matches(':popover-open')) toast(l.length > 1 ? `عندك ${l.length} إشعارات جديدة` : l[0].text); return; }
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try { const reg = await navigator.serviceWorker.ready; (l.length > 3 ? [{ id: 'many', text: `عندك ${l.length} إشعارات جديدة`, sub: '', go: '#home' }] : l).forEach(x => reg.showNotification(x.text, { body: x.sub, tag: x.id, icon: 'logo.webp', lang: 'ar', dir: 'rtl', data: x.go })); } catch (e) { console.error(e); }
}
const b_shake = () => { const b = $('bell'); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); };
function bell(open = $('notes').hidden) {
  if (open === !$('notes').hidden) return; $('notes').hidden = !open; $('bell').setAttribute('aria-expanded', open);
  if (open) { bellAt = +store(seenKey()) || 1; store(seenKey(), Date.now()); } else bellAt = 0; drawBell();
}
async function allow() { try { if (await Notification.requestPermission() === 'granted') { await navigator.serviceWorker.register('sw.js'); toast('إشعارات الجهاز شغالة.'); } } catch (e) { console.error(e); toast('المتصفح ده مش بيدعم إشعارات الجهاز.'); } drawBell(); }

/* ---------- التذكير على واتساب: المدير بيدوس إرسال بنفسه ---------- */
function phoneOf(s) { let n = String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').replace(/^00/, ''); if (/^01\d{9}$/.test(n)) n = '2' + n; return /^[1-9]\d{9,14}$/.test(n) ? n : ''; }
function remindText(m, only) {
  const t = today(), l = only ? [{ c: only, w: only.stage ? 'سلّم الملف' : 'اكتب الفكرة والنص', d: only.due }] : tasks(m.id), h = new Date().getHours(), row = x => `- ${x.c.title}، ${brands[x.c.brand].name}: ${x.w}${x.d ? ` (${near(x.d)})` : ''}`;
  if (!l.length) return ''; const g = [['متأخر', x => x.d && x.d < t], ['النهارده', x => x.d === t], ['الجاي', x => !x.d || x.d > t]].map(([n, f]) => { const x = l.filter(f), k = n === 'الجاي' ? 3 : 8; return x.length ? `${n}:\n${x.slice(0, k).map(row).join('\n')}${x.length > k ? `\n- و${count(x.length - k, CARDS)} كمان` : ''}` : ''; }).filter(Boolean);
  return `${h < 12 ? 'صباح الخير' : 'مساء الخير'} يا ${m.name}، تذكير بالشغل على راندوم فلو:\n\n${g.join('\n\n')}\n\nالتفاصيل: ${location.origin + location.pathname}#tasks`;
}
function remind(e, only) {
  const m = mem(e), t = m && remindText(m, only); if (!t) return toast('مفيش شغل مستني من العضو ده.');
  const p = phoneOf(phones[e]); if (!p) return copy(t, 'الرسالة اتنسخت. ضيف رقم واتساب العضو من «التيم» عشان تتفتح لوحدها.');
  window.open(`https://wa.me/${p}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
}
const remBtn = (m, x = 'sq') => m.id === me.id ? '' : `<button class="b ${x}" data-remind="${esc(m.id)}" aria-label="ابعت تذكير لـ ${esc(m.name)}" title="تذكير على واتساب">${icon('chat')}${x ? '' : 'ابعت تذكير'}</button>`;

/* ---------- المهام ---------- */
function tasks(who) {
  const boss = mem(who)?.role === 'admin', t = today();
  return everyCard().map(c => {
    let w = ''; if (boss) w = c.stage === 2 ? 'مستني مراجعتك' : waited(c) ? 'العميل ما ردّش، كلّمه' : c.stage === 4 && c.pub <= t ? 'جه ميعاد نشره' : '';
    if (!w && c.who === who && c.stage < 2) w = c.stage ? 'سلّم الملف' : 'اكتب الفكرة والنص';
    return w && { c, w, d: c.stage < 2 ? c.due : c.pub };
  }).filter(Boolean).sort((a, b) => (a.d || '9').localeCompare(b.d || '9'));
}
const taskRow = ({ c, w, d }) => `<button class="r" data-open="${at(c)}">${dot(brands[c.brand].color)}<span class="m"><b>${esc(c.title)}</b><small>${esc(brands[c.brand].name)}، ${esc(w)}</small></span><span class="e ${d && d < today() ? 'bad' : 'mut'}">${near(d)}</span></button>`;

/* ---------- الهيكل ---------- */
const route = () => { const [p, b, v] = location.hash.slice(1).split('/'); if (p === 'b' && brands[b] && !brands[b].archived) return { p: 'brand', b, v: ['board', 'table', 'cal', 'info'].includes(v) ? v : 'board' }; return { p: p === 'team' && !admin() ? 'home' : { tasks, brands: 1, cal: 1, team: 1, settings: 1 }[p] ? p : 'home' }; };
function draw() {
  if (!me) return; const fresh = $('app').hidden; $('login').hidden = true; Scene.show(); $('app').hidden = false; $('demoTag').hidden = !db.demo; since ||= Date.now(); drawBell();
  const r = route(), n = tasks(me.id).length, a = document.activeElement, ds = a?.dataset || {}, key = ['open', 'go', 'back', 'lane', 'step', 'pick', 'sort'].find(k => ds[k] != null), val = key && ds[key], fid = $('page').contains(a) && a.id;
  const sc = $('board')?.scrollLeft, nav = (h, i, t, on, x = '') => `<a href="#${h}" ${on ? 'aria-current="page"' : ''}>${icon(i)}<span>${t}</span>${x}</a>`, bub = n ? `<span class="n">${n}</span>` : '';
  $('side').innerHTML = `<div class="logo"><img src="logo.webp" alt="Random" width="520" height="344" style="height:auto">فلو</div>${nav('home', 'home', 'الرئيسية', r.p === 'home')}${nav('tasks', 'tasks', 'المهام', r.p === 'tasks', bub)}${nav('cal', 'cal', 'الكاليندر', r.p === 'cal')}${nav('brands', 'brands', 'البراندات', r.p === 'brands')}${admin() ? nav('team', 'team', 'التيم', r.p === 'team') : ''}${nav('settings', 'gear', 'الإعدادات', r.p === 'settings')}
  ${list().length ? '<h3>براندات</h3>' : ''}${list().map(b => { const l = monthCards(b).filter(late).length; return `<a href="#b/${esc(b.id)}" ${r.b === b.id ? 'aria-current="page"' : ''}>${dot(b.color)}<span>${esc(b.name)}</span>${l ? `<span class="n" title="متأخر">${l}</span>` : ''}</a>`; }).join('')}
  <div class="me">${av(me.id)}<div><b>${esc(me.name)}</b><small>${esc(me.job || (admin() ? 'مدير' : 'عضو تيم'))}</small></div><button class="sbtn" id="out" aria-label="خروج" title="خروج">${icon('out')}</button></div>`;
  $('bot').innerHTML = nav('home', 'home', 'الرئيسية', r.p === 'home') + nav('tasks', 'tasks', 'المهام', r.p === 'tasks', bub) + nav('brands', 'brands', 'البراندات', r.p === 'brands' || r.b) + nav('cal', 'cal', 'الكاليندر', r.p === 'cal') + nav('settings', 'gear', 'الإعدادات', r.p === 'settings' || r.p === 'team');
  $('page').innerHTML = { home, tasks: tasksPage, brands: brandsPage, cal: calPage, team, settings, brand }[r.p](r);
  const rk = r.p + r.b + r.v; if (rk !== lastRoute || fresh) { lastRoute = rk; const p = $('page'); p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); clearTimeout(p.t); p.t = setTimeout(() => p.classList.remove('in'), 800); }
  document.title = (n ? `(${n}) ` : '') + 'راندوم فلو';
  if (sc && $('board')) $('board').scrollLeft = sc;
  if (key) document.querySelector(`#page [data-${key}="${CSS.escape(val)}"]`)?.focus({ preventScroll: true }); else if (fid) $(fid)?.focus({ preventScroll: true });
  if ($('drawer').open && cur?.c) { const c = find(at(cur.c)); if (c && c.stage !== cur.c.stage) openCard(c, null, true); }
}
const head = (t, s, acts = '') => `<div class="head"><div>${t.startsWith('<') ? t : `<h1>${esc(t)}</h1>`}${s ? `<p>${s}</p>` : ''}</div><div class="acts">${acts}</div></div>`;
const sbar = cs => `<span class="sbar" role="img" aria-label="${ST.map((s, i) => `${s.n} ${cs.filter(c => c.stage === i).length}`).join('، ')}">${[5, 4, 3, 2, 1].map(i => { const n = cs.filter(c => c.stage === i).length; return n ? `<i style="width:${n / cs.length * 100}%;background:var(--s${i})"></i>` : ''; }).join('')}</span>`;
const brandRow = b => { const cs = monthCards(b), l = cs.filter(late).length; return `<a class="r" href="#b/${esc(b.id)}">${dot(b.color)}<span class="m"><b>${esc(b.name)}</b><small>اتنشر ${cs.filter(c => c.stage === 5).length} من ${cs.length}</small></span><span style="flex:1.2">${sbar(cs)}</span><span class="e ${l ? 'bad' : 'mut'}" style="min-width:74px">${l ? l + ' متأخر' : 'في ميعاده'}</span></a>`; };

/* ---------- الصفحات ---------- */
function home() {
  const all = list().flatMap(monthCards), mine = tasks(me.id), t = today(), soon = everyCard().filter(c => c.stage < 5 && c.pub >= t && c.pub <= plus(t, 7)).sort((a, b) => a.pub.localeCompare(b.pub)), h = new Date().getHours();
  const logs = list().flatMap(b => data[b.id]?.log || []).sort((a, b) => b.at - a.at).slice(0, 7), flow = ST.slice(0, 5).map((s, i) => { const x = all.filter(c => c.stage === i); return { s, i, n: x.length, d: Math.max(0, ...x.map(stuck)) }; }), top = Math.max(1, ...flow.map(x => x.n)), load = members.map(m => ({ m, cs: everyCard().filter(c => c.who === m.id && c.stage < 2) })).filter(x => x.cs.length).sort((a, b) => b.cs.length - a.cs.length), max = Math.max(1, ...load.map(x => x.cs.length));
  return head(`${h < 12 ? 'صباح الخير' : 'مساء الخير'} يا ${me.name}`, new Date().toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }), admin() ? `<button class="b p" data-act="newBrand">${icon('plus')}براند جديد</button>` : '') +
  `<div class="box kpi"><div><b>${mine.length}</b><span>مستنيك</span></div><div><b>${all.filter(c => c.stage === 3).length}</b><span>عند العملاء</span></div><div class="${all.some(late) ? 'bad' : ''}"><b>${all.filter(late).length}</b><span>متأخر</span></div><div><b>${all.filter(c => c.stage === 5).length}</b><span>اتنشر من ${all.length}</span></div></div>
  <div class="cols"><div class="stack"><section class="box"><div class="bh"><h2>مستنيك</h2>${mine.length > 6 ? '<a href="#tasks">شوف الكل</a>' : ''}</div>${mine.slice(0, 6).map(taskRow).join('') || '<p class="empty">كله خلصان. مفيش حاجة مستنياك.</p>'}</section>
  <section class="box"><div class="bh"><h2>تقدم البراندات</h2></div>${list().map(brandRow).join('') || `<p class="empty">${admin() ? 'لسه مفيش براندات. ابدأ بـ«براند جديد».' : 'المدير لسه ما ضافكش على براند.'}</p>`}</section></div>
  <div class="stack"><section class="box"><div class="bh"><h2>هيتنشر الأسبوع ده</h2><a href="#cal">الكاليندر</a></div>${soon.slice(0, 5).map(c => `<button class="r" data-open="${at(c)}">${dot(brands[c.brand].color)}<span class="m"><b>${esc(c.title)}</b><small>${esc(brands[c.brand].name)}، ${near(c.pub)}</small></span>${tag(c.stage)}</button>`).join('') || '<p class="empty">مفيش نشر في السبع أيام الجاية.</p>'}</section>
  <section class="box"><div class="bh"><h2>الشغل واقف فين</h2></div><div class="where">${flow.map(x => `<div><span>${x.s.n}</span><span class="sbar"><i style="width:${x.n / top * 100}%;background:var(--s${x.i})"></i></span><span class="sm ${x.d > 2 ? 'bad' : 'mut'}">${x.n}${x.d > 2 ? `، أقدمهم من ${count(x.d, DAYS)}` : ''}</span></div>`).join('')}</div></section>
  ${admin() && load.length ? `<section class="box"><div class="bh"><h2>شغل التيم دلوقتي</h2></div>${load.map(({ m, cs }) => `<div class="r rr"><button data-tasks="${esc(m.id)}">${av(m.id)}<span class="load"><b style="font-weight:600">${esc(m.name)}</b><span class="mut sm">${count(cs.length, CARDS)}</span><span class="sbar"><i style="width:${cs.length / max * 100}%;background:var(--pri)"></i></span></span></button>${remBtn(m)}</div>`).join('')}</section>` : ''}
  <section class="box"><div class="bh"><h2>آخر النشاط</h2></div>${logs.length ? `<div class="log" style="padding:4px 18px 18px">${logs.map(l => logRow(l, 1)).join('')}</div>` : '<p class="empty">أي حركة على الكروت هتظهر هنا.</p>'}</section></div></div>`;
}
/* ---------- رسالة العميل: التيم بيبعتها بنفسه على الجروب ---------- */
const clientMsg = b => { const l = cardsOf(b.id).filter(c => c.month === flt.month && c.stage === 3).sort((x, y) => (x.pub || '').localeCompare(y.pub || '')); copy(`أهلًا بيكم، ده المحتوى الجاهز للمراجعة لـ ${b.name}:\n\n${l.map((c, i) => `${i + 1}. ${c.title}${c.product ? `، ${c.product}` : ''}، ميعاد النشر ${fmt(c.pub)}\n${c.file || '(ناقص لينك الملف)'}`).join('\n\n')}\n\nمحتاجين موافقتكم أو كل التعديلات في رسالة واحدة خلال 48 ساعة.`, l.some(c => !c.file) ? 'الرسالة اتنسخت، بس فيه كروت ناقصها لينك.' : 'الرسالة اتنسخت. ابعتها على جروب العميل.'); };
const gid = u => /^https:\/\/drive\.google\.com\//.test(u || '') && (u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/) || [])[1];
const preview = u => gid(u) ? `<iframe class="view" src="https://drive.google.com/file/d/${gid(u)}/preview" loading="lazy" title="معاينة الملف" allow="autoplay; fullscreen" referrerpolicy="no-referrer"></iframe>` : isUrl(u) && /\.(png|jpe?g|webp|gif)(\?|$)/i.test(u) ? `<img class="view" src="${esc(u)}" alt="معاينة الملف" loading="lazy" referrerpolicy="no-referrer">` : '';
const logRow = (l, full) => {
  const t = esc(l.title), b = full ? `، ${esc(brands[l.brand]?.name)}` : '', line = l.kind === 'comment' ? (full ? t + b : '') : l.kind === 'assign' ? `${full ? t + ' ' : ''}اتوزع على ${esc(nameOf(l.to))}${b}` : `${full ? t + ' بقى في' : 'نقله إلى'} «${esc(l.text)}»${b}`;
  return `<div>${av(l.by, 's')}<div style="flex:1"><small><b>${esc(nameOf(l.by))}</b>، ${ago(l.at)}</small>${l.kind === 'comment' ? `<p class="cm">${esc(l.text)}</p>` : ''}${line ? `<p class="sm">${line}</p>` : ''}</div></div>`;
};
function tasksPage() {
  const who = admin() && mem(taskOf) ? taskOf : me.id, l = tasks(who), t = today(), g = [['متأخر', x => x.d && x.d < t], ['النهارده', x => x.d === t], ['السبع أيام الجاية', x => x.d > t && x.d <= plus(t, 7)], ['بعد كده', x => !x.d || x.d > plus(t, 7)]];
  return head(who === me.id ? 'المهام بتاعتك' : 'مهام ' + nameOf(who), l.length ? count(l.length, ['حاجة واحدة', 'حاجتين', 'حاجات']) + ' محتاجة شغل' : 'مفيش حاجة مستنية', admin() ? `${mem(who) && l.length ? remBtn(mem(who), '') : ''}<select class="in" id="taskOf" aria-label="مهام مين" style="width:auto">${opt([[me.id, 'مهامي'], ...members.filter(m => m.id !== me.id).map(m => [m.id, m.name])], who)}</select>` : '') +
    `<div class="stack">${g.map(([n, f]) => { const x = l.filter(f); return x.length ? `<section class="box"><div class="bh"><h2 class="${n === 'متأخر' ? 'bad' : ''}">${n}</h2><span class="mut">${x.length}</span></div>${x.map(taskRow).join('')}</section>` : ''; }).join('') || '<section class="box"><p class="empty" style="border:0">كله خلصان.</p></section>'}</div>`;
}
function brandsPage() {
  const arc = admin() ? Object.values(brands).filter(b => b.archived) : [];
  return head('البراندات', count(list().length, ['براند واحد', 'براندين', 'براندات']) + ' شغالة', admin() ? `<button class="b p" data-act="newBrand">${icon('plus')}براند جديد</button>` : '') + `<div class="stack"><section class="box">${list().map(brandRow).join('') || '<p class="empty" style="border:0">لسه مفيش براندات.</p>'}</section>${arc.length ? `<section class="box"><div class="bh"><h2>الأرشيف</h2></div>${arc.map(b => `<div class="r">${dot(b.color)}<span class="m"><b>${esc(b.name)}</b></span><button class="b" data-restore="${esc(b.id)}">رجّعه</button></div>`).join('')}</section>` : ''}</div>`;
}
function team() {
  return head('التيم', 'اللي مش في القايمة دي مش بيقدر يفتح أي حاجة', `<button class="b p" data-act="newMem">${icon('plus')}ضيف عضو</button>`) + `<section class="box">${[...members].sort((a, b) => a.name.localeCompare(b.name, 'ar')).map((m, i) => `<div class="r mrow" ${i ? '' : 'style="border:0"'}>${av(m.id)}<span class="m"><b>${esc(m.name)}</b><small>${esc(m.job || (m.role === 'admin' ? 'مدير' : 'عضو تيم'))}، ${m.role === 'admin' ? 'كل البراندات' : esc((m.brands || []).map(b => brands[b]?.name).filter(Boolean).join('، ')) || 'من غير براندات'}</small><small class="ltr" style="text-align:right">${esc(m.id)}</small></span><span class="acts">${remBtn(m)}${m.id === me.id ? '' : `<button class="b sq" data-invite="${esc(m.id)}" aria-label="انسخ دعوة ${esc(m.name)}" title="انسخ رسالة الدعوة">${icon('copy')}</button>`}<button class="b" data-mem="${esc(m.id)}">تعديل</button></span></div>`).join('')}</section>`;
}
function settings() {
  let th = '', mo = ''; try { th = localStorage.getItem('flow-theme') || ''; mo = localStorage.getItem('flow-motion') || ''; } catch { }
  return head('الإعدادات', esc(db.demo ? 'نسخة تجربة' : me.id)) + `<div class="stack" style="max-width:760px"><section class="box"><div class="r" style="border:0"><span class="m"><b>شكل النظام</b><small>على الجهاز ده بس</small></span><select class="in" id="theme" style="width:auto" aria-label="شكل النظام">${opt([['', 'زي الجهاز'], ['light', 'فاتح'], ['dark', 'غامق']], th)}</select></div><div class="r"><span class="m"><b>الحركة</b><small>الأشكال العايمة وحركة الصفحات</small></span><select class="in" id="motion" style="width:auto" aria-label="الحركة">${opt([['', 'زي الجهاز'], ['on', 'شغالة'], ['off', 'واقفة']], mo)}</select></div>
  ${db.demo ? '' : `<div class="r"><span class="m"><b>الباسورد</b><small>هيوصلك لينك على الإيميل تعمل منه باسورد جديد</small></span><button class="b" data-act="reset">ابعت اللينك</button></div>`}
  ${admin() ? `<a class="r" href="#team"><span class="m"><b>التيم</b><small>ضيف عضو، أو غيّر البراندات اللي يشوفها</small></span>${icon('next')}</a><div class="r"><span class="m"><b>نسخة احتياطية</b><small>ملف فيه كل البراندات والكروت والتيم، من غير الكومنتات. نزّله مرة كل أسبوع.</small></span><button class="b" data-act="backup">${icon('down')}نزّل</button></div>` : ''}
  ${db.demo ? '<div class="r"><span class="m"><b>بيانات التجربة</b><small>يرجّع الأمثلة زي الأول</small></span><button class="b" data-act="resetDemo">ابدأ من الأول</button></div>' : ''}<div class="r"><span class="m"><b>خروج</b><small>${esc(me.name)}</small></span><button class="b" data-act="out">${icon('out')}اخرج</button></div></section></div>`;
}
function brand({ b: id, v }) {
  const b = brands[id], months = [...(b.months || [])].sort();
  if (lastBrand !== id) { lastBrand = id; flt = { month: months.at(-1) || '', batch: '', type: '', who: '' }; lane = -1; picked.clear(); }
  if (!months.includes(flt.month)) flt.month = months.at(-1) || '';
  const cs = cardsOf(id).filter(c => c.month === flt.month), steps = (data[id]?.steps || []).filter(s => s.month === flt.month).sort((x, y) => x.end.localeCompare(y.end)), next = steps.find(s => !s.done);
  if (lane < 0 && cs.length) lane = Math.max(0, ST.findIndex((_, i) => cs.some(c => c.stage === i)));
  const l = cs.filter(c => (!flt.batch || c.batch == flt.batch) && (!flt.type || c.type === flt.type) && (!flt.who || c.who === flt.who)), uniq = k => [...new Set(cs.map(c => c[k]).filter(Boolean))], sel = (k, t, o) => `<select class="in" id="f_${k}" aria-label="${t}">${opt(o, flt[k])}</select>`, atClient = cs.filter(c => c.stage === 3).length;
  const h = head(`<div class="bn"><span class="bl" style="background:${C(b.color)}">${esc([...b.name][0])}</span><div><h1>${esc(b.name)}</h1><p>${next ? `الخطوة الحالية: ${esc(next.title)}، لحد ${fmt(next.end)}` : 'خطوات الشهر خلصت'}</p></div></div>`, '', `${admin() && atClient ? `<button class="b" data-act="clientMsg">${icon('copy')}رسالة العميل (${atClient})</button>` : ''}<button class="b p" data-act="newCard">${icon('plus')}كارت جديد</button>`);
  const tabs = `<nav class="tabs" aria-label="أجزاء البراند">${[['board', 'board', 'المراحل'], ['table', 'table', 'الجدول'], ['cal', 'cal', 'الكاليندر'], ['info', 'info', 'البراند والخطة']].map(([k, i, t]) => `<a href="#b/${esc(id)}/${k}" ${v === k ? 'aria-current="page"' : ''}>${icon(i)}${t}</a>`).join('')}</nav>`;
  const bar = v === 'info' ? '' : `<div class="flt">${months.length > 1 ? sel('month', 'الشهر', months.map(m => [m, 'شهر ' + fmt(m)])) : ''}${sel('batch', 'الدفعة', [['', 'الدفعتين'], ['1', 'الدفعة الأولى'], ['2', 'الدفعة التانية']])}${sel('type', 'النوع', [['', 'كل الأنواع'], ...uniq('type').map(x => [x, x])])}${sel('who', 'المسؤول', [['', 'كل التيم'], ...uniq('who').map(x => [x, nameOf(x)])])}${v === 'table' ? `<button class="b sp" data-act="csv">${icon('down')}نزّل إكسيل</button>` : ''}</div>`;
  return h + tabs + bar + { board: boardV, table: tableV, cal: x => calV(x, steps, 1), info: () => infoV(b, cs, steps, next) }[v](l);
}
function boardV(l) {
  l.sort((a, b) => (a.pub || '9').localeCompare(b.pub || '9'));
  return `<div id="chips" role="group" aria-label="المرحلة">${ST.map((s, i) => `<button data-lane="${i}" aria-pressed="${i === lane}">${s.n} ${l.filter(c => c.stage === i).length}</button>`).join('')}</div><div id="board">${ST.map((s, i) => { const x = l.filter(c => c.stage === i); return `<section class="lane ${i === lane ? 'on' : ''}" data-drop="${i}" style="--c:var(--s${i})"><header><span class="dot"></span><b>${s.n}</b><span>${x.length}</span></header><p>${s.by}</p>${x.map(cardV).join('')}</section>`; }).join('')}</div>`;
}
const cardV = c => `<article class="card" ${can(c) ? 'draggable="true"' : ''} data-card="${at(c)}"><button class="o" data-open="${at(c)}">${esc(c.title)}<small>${esc([c.product, `دفعة ${c.batch}`].filter(Boolean).join('، '))}</small></button><ul>${flags(c)}</ul><div class="meta"><span>${c.stage < 2 ? 'تسليم ' + near(c.due) : 'نشر ' + near(c.pub)}</span>${av(c.who, 's')}</div>${btns(c) ? `<div class="go">${btns(c)}</div>` : ''}</article>`;
function tableV(l) {
  const [k, d] = sort, val = c => k === 'who' ? nameOf(c.who) : c[k] ?? ''; l.sort((a, b) => (k === 'stage' ? a.stage - b.stage : String(val(a)).localeCompare(String(val(b)), 'ar', { numeric: true })) * d);
  const ids = l.filter(can); picked = new Set([...picked].filter(x => find(x)));
  const th = (key, t) => `<th aria-sort="${k === key ? (d > 0 ? 'ascending' : 'descending') : 'none'}"><button data-sort="${key}">${t}${k === key ? (d > 0 ? ' ↑' : ' ↓') : ''}</button></th>`;
  return `${picked.size ? `<div class="flt sel"><b>${count(picked.size, CARDS)}</b><select class="in" id="bulkWho" aria-label="وزّع على">${opt([['', 'وزّع على…'], ...folks(lastBrand).map(m => [m.id, m.name])], '')}</select><button class="b g" data-act="unpick">سيب الاختيار</button></div>` : ''}<div class="box tw"><table><thead><tr><th><input type="checkbox" id="pickAll" aria-label="اختار الكل" ${ids.length && ids.every(c => picked.has(at(c))) ? 'checked' : ''}></th>${th('title', 'الكارت')}${th('stage', 'المرحلة')}${th('who', 'المسؤول')}${th('due', 'التسليم')}${th('pub', 'النشر')}<th>الملف</th><th>البوست</th></tr></thead><tbody>${l.map(c => `<tr><td>${can(c) ? `<input type="checkbox" data-pick="${at(c)}" aria-label="اختار ${esc(c.title)}" ${picked.has(at(c)) ? 'checked' : ''}>` : ''}</td><td><button class="o" data-open="${at(c)}">${esc(c.title)}${c.product ? `<span class="mut" style="font-weight:400">، ${esc(c.product)}</span>` : ''}</button></td><td>${tag(c.stage)}</td><td class="hm"><span class="per">${av(c.who, 's')}${esc(nameOf(c.who) || 'لسه')}</span></td><td class="hm ${c.stage < 2 && late(c) ? 'bad' : ''}">${near(c.due)}</td><td class="${c.stage < 5 && c.pub < today() ? 'bad' : 'mut'}">${near(c.pub)}</td><td class="hm">${isUrl(c.file) ? out(c.file, 'افتح') : '<span class="mut">لسه</span>'}</td><td class="hm">${isUrl(c.post) ? out(c.post, 'افتح') : '<span class="mut">لسه</span>'}</td></tr>`).join('')}</tbody></table>${l.length ? '' : '<p class="empty">مفيش كروت بالاختيار ده.</p>'}</div>`;
}
function calV(l, steps = [], one) {
  const f = day(month + '-01'), s = new Date(f), e = new Date(f.getFullYear(), f.getMonth() + 1, 0); s.setDate(1 - (s.getDay() + 1) % 7); e.setDate(e.getDate() + 6 - (e.getDay() + 1) % 7); let h = '', any = 0;
  for (const d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) { const k = iso(d), c = l.filter(x => x.pub === k), st = steps.filter(x => x.end === k), inM = k.startsWith(month); if (inM) any += c.length + st.length;
    h += `<div class="dy ${inM ? '' : 'out'} ${(c.length || st.length) && inM ? '' : 'none'} ${k === today() ? 'now' : ''}" data-day="${k}"><time datetime="${k}">${innerWidth <= 860 ? fmt(k, { weekday: 'long', day: 'numeric', month: 'long' }) : d.getDate()}</time>${c.map(x => `<button class="ev" data-open="${at(x)}" data-card="${at(x)}" ${can(x) ? 'draggable="true"' : ''} title="${esc(brands[x.brand].name)}، ${ST[x.stage].n}"><span class="dot" style="background:${one ? `var(--s${x.stage})` : C(brands[x.brand].color)}"></span><span>${esc(x.title)}${one ? '' : `، ${esc(brands[x.brand].name)}`}</span></button>`).join('')}${st.map(x => `<div class="ev st"><span>${esc(x.title)}</span></div>`).join('')}</div>`; }
  return `<section class="box"><div class="bh"><h2>${f.toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' })}</h2><div class="acts"><button class="b sq" data-act="mPrev" aria-label="الشهر اللي فات">${icon('prev')}</button><button class="b" data-act="mNow">النهارده</button><button class="b sq" data-act="mNext" aria-label="الشهر الجاي">${icon('next')}</button></div></div><div class="cal" style="border-top:1px solid var(--line)">${['السبت', 'الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة'].map(x => `<div class="wd">${x}</div>`).join('')}${h}</div>${any ? '' : '<p class="empty">مفيش نشر في الشهر ده.</p>'}</section>`;
}
const calPage = () => head('الكاليندر', 'مواعيد نشر كل البراندات. <span class="desk">اسحب أي كارت ليوم تاني عشان تغيّر ميعاده.</span>') + calV(everyCard());
function infoV(b, cs, steps, next) {
  const k = b.links || {}, t = b.team || {}, links = [['drive', 'فولدر الدرايف'], ['brief', 'البريف'], ['facebook', 'فيسبوك'], ['instagram', 'إنستجرام']].filter(([x]) => isUrl(k[x]));
  return `<div class="cols"><section class="box"><div class="bh"><h2>خطة الشهر</h2>${admin() ? `<button class="b" data-act="newMonth">${icon('plus')}شهر جديد</button>` : ''}</div>${steps.map(s => `<label class="step ${s.done ? 'done' : ''} ${s === next ? 'nowx' : ''}"><input type="checkbox" data-step="${esc(s.id)}" ${s.done ? 'checked' : ''} ${admin() ? '' : 'disabled'}><span class="mut">${s.start === s.end ? fmt(s.end) : fmt(s.start) + ' – ' + fmt(s.end)}</span><span>${esc(s.title)}</span></label>`).join('')}</section>
  <div class="stack"><section class="box"><div class="bh"><h2>عن البراند</h2>${admin() ? '<button class="b" data-act="editBrand">تعديل</button>' : ''}</div><div style="padding:0 18px 18px;display:grid;gap:14px"><div>${sbar(cs)}<p class="mut sm" style="margin-top:6px">اتنشر ${cs.filter(c => c.stage === 5).length} من ${cs.length}</p></div>${links.length ? `<div class="acts">${links.map(([x, n]) => out(k[x], n)).join('')}</div>` : '<p class="mut">لسه مفيش لينكات للبراند.</p>'}${b.notes ? `<p style="white-space:pre-line;overflow-wrap:anywhere">${esc(b.notes)}</p>` : ''}</div></section>
  <section class="box"><div class="bh"><h2>مين ماسك إيه</h2></div>${[['content', 'الكونتنت'], ['design', 'التصميم'], ['video', 'المونتاج']].map(([x, n]) => `<div class="r">${av(t[x])}<span class="m"><b>${esc(nameOf(t[x]) || 'لسه')}</b><small>${n}</small></span></div>`).join('')}</section></div></div>`;
}

/* ---------- الكارت ---------- */
const folks = b => members.filter(m => m.role === 'admin' || (m.brands || []).includes(b));
const read = () => Object.fromEntries(F.map(f => [f, NUM.includes(f) ? Number($(f).value) || 0 : $(f).value.trim()]));
const changed = () => { const v = read(), c = cur.c || cur.blank; return Object.fromEntries(F.filter(f => v[f] !== (c[f] ?? (NUM.includes(f) ? 0 : ''))).map(f => [f, v[f]])); };
function openCard(c, b, again) {
  const id = c?.brand || b; cur = { c, b: id, blank: { type: 'بوست', stage: 0, batch: 1, rev: 0, who: brands[id].team?.content || '' }, stop: cur?.stop }; const v = c || cur.blank, ok = !c || can(c), ppl = folks(id);
  $('who').innerHTML = opt([['', 'لسه'], ...ppl.map(m => [m.id, m.name + (m.job ? `، ${m.job}` : '')]), ...(c?.who && !ppl.some(m => m.id === c.who) ? [[c.who, nameOf(c.who)]] : [])], v.who);
  $('type').innerHTML = opt(TYPES.map(x => [x, x])); $('stage').innerHTML = opt(ST.map((s, i) => [i, s.n]).filter(([i]) => admin() || i <= 2 || i === v.stage));
  F.forEach(f => $(f).value = v[f] ?? ''); $('title').disabled = !ok;[1, 2, 3, 4].forEach(i => $('dF' + i).disabled = !ok); $('dRO').hidden = ok; $('dSave').hidden = !ok; $('dSave').textContent = c ? 'حفظ' : 'ضيف الكارت'; $('dDel').hidden = !c || !admin(); $('dDel').textContent = 'امسح'; delete $('dDel').dataset.sure;
  $('dBrand').innerHTML = `${dot(brands[id].color)}<span class="mut">${esc(brands[id].name)}</span>`; $('dSteps').innerHTML = ST.map((_, i) => `<i ${i <= v.stage ? `style="background:var(--s${v.stage})"` : ''}></i>`).join('');
  $('dStage').innerHTML = tag(v.stage) + (c && late(c) ? ` <span class="bad sm">${late(c)}</span>` : ''); $('dActs').innerHTML = c ? btns(c) + (admin() && c.stage < 2 && c.who && c.who !== me.id && mem(c.who) ? `<button class="b" data-remindc="${at(c)}">${icon('chat')}ابعت تذكير</button>` : '') : ''; $('dMore').open = !c; $('dCap').hidden = !v.caption;
  $('dLinks').innerHTML = [['file', 'افتح الملف'], ['post', 'افتح البوست']].filter(([k]) => isUrl(v[k])).map(([k, t]) => out(v[k], t)).join(''); $('dTalk').hidden = !c; $('dDup').hidden = !c || !ok; if (!again || $('dView').dataset.u !== (v.file || '')) { $('dView').dataset.u = v.file || ''; $('dView').innerHTML = preview(v.file) ? '<button type="button" class="b" id="dPrev">اعرض الملف هنا</button>' : ''; if ($('dPrev')) $('dPrev').onclick = () => $('dView').innerHTML = preview(v.file); }
  if (!again) { cur.stop?.(); $('cText').value = ''; $('dLog').innerHTML = ''; cur.stop = c && db.col(`brands/${id}/log`, l => $('dLog').innerHTML = l.sort((x, y) => y.at - x.at).map(x => logRow(x)).join('') || '<p class="mut">لسه مفيش كومنتات.</p>', fail, { where: ['card', c.id] }); $('drawer').showModal(); $('drawer').querySelector('.body').scrollTop = 0; if (!c) $('title').focus(); else $('dX').focus(); }
}
function check(v) { if (!v.title) { toast('اكتب اسم الكارت.'); $('title').focus(); return false; } for (const f of ['file', 'post']) if (v[f] && !isUrl(v[f])) { toast('اللينك لازم يبدأ بـ https://'); $(f).focus(); return false; } return true; }
async function saveCard() {
  const v = read(), c = cur.c; if (!check(v)) return false; $('dSave').disabled = true; let ok = true;
  if (c) { const p = changed(); if (p.stage === 3 && !p.sent) p.sent = stamp(); if (Object.keys(p).length) { ok = await save([{ patch: path(c), data: p }, ...('stage' in p ? [logOp({ ...c, title: v.title }, 'move', ST[p.stage].n, p.stage < 2 && v.who)] : p.who && v.stage < 2 ? [logOp({ ...c, title: v.title }, 'assign', '', p.who)] : [])], 'اتحفظ'); if (ok) cur.c = { ...c, ...p }; } }
  else { if (v.stage === 3 && !v.sent) v.sent = stamp(); const k = uid('c'); ok = await save([{ set: `brands/${cur.b}/cards/${k}`, data: { ...v, month: flt.month, moved: today() } }, ...(v.who && v.stage < 2 ? [logOp({ ...v, brand: cur.b, id: k }, 'assign', '', v.who)] : [])], 'الكارت اتضاف'); }
  $('dSave').disabled = false; return ok;
}
function closeCard(force) {
  if (!force && !$('dSave').hidden && (Object.keys(changed()).length || $('cText').value.trim())) return ask('فيه تعديلات ما اتحفظتش', '<p>تحفظها قبل ما تقفل؟</p>', 'احفظ واقفل', async () => { if (!await saveCard()) return true; if ($('cText').value.trim()) await comment(); closeCard(1); return true; }, () => closeCard(1), 'اقفل من غير حفظ');
  cur?.stop?.(); cur = null; $('drawer').close();
}
async function comment() { const t = $('cText').value.trim(); if (t && await save([logOp(cur.c, 'comment', t)])) $('cText').value = ''; }

/* ---------- نافذة عامة ---------- */
function ask(title, body, ok, fn, no, noText = 'إلغاء', extra = '') {
  const f = $('dlgForm'); f.innerHTML = `<h2>${esc(title)}</h2>${body}<div class="end"><button class="b p" id="dlgOk">${ok}</button><button type="button" class="b g" id="dlgNo">${noText}</button>${extra}</div>`;
  f.onsubmit = async e => { e.preventDefault(); $('dlgOk').disabled = true; const r = await fn(); if ($('dlgOk')) $('dlgOk').disabled = false; if (r !== false && r !== undefined) $('dlg').close(); };
  $('dlgNo').onclick = () => { $('dlg').close(); no?.(); }; if (!$('dlg').open) $('dlg').showModal();
}
const armed = (b, t) => b.dataset.sure ? true : (b.dataset.sure = 1, b.textContent = t, false);
const lf = (t, id, a = '', w = '') => `<label class="l ${w}">${t}<input class="in" id="${id}" ${a}></label>`;
const pick3 = (t = {}) => { const o = v => opt([['', 'لسه'], ...members.map(m => [m.id, m.name + (m.job ? `، ${m.job}` : '')])], v); return `<label class="l">الكونتنت<select class="in" id="tContent">${o(t.content)}</select></label><label class="l">التصميم<select class="in" id="tDesign">${o(t.design)}</select></label><label class="l">المونتاج<select class="in" id="tVideo">${o(t.video)}</select></label>`; };
const colors = v => `<div class="l w">اللون<div class="sw" role="radiogroup" aria-label="لون البراند">${PAL.map((c, i) => `<input type="radio" name="col" value="${i}" style="--c:${c}" aria-label="لون ${i + 1}" ${i === (v | 0) ? 'checked' : ''}>`).join('')}</div></div>`;
const gen = s => `<label class="l w">الباقة<select class="in" id="bPack">${opt([['8,4', 'البداية: 8 بوستات و4 ريلز'], ['12,8', 'النمو: 12 بوست و8 ريلز'], ['16,12', 'الكاملة: 16 بوست و12 ريل'], ['', 'أرقام تانية']], '8,4')}</select></label>${lf('بوستات', 'bPosts', 'type="number" min="0" max="60" value="8" required')}${lf('ريلز', 'bReels', 'type="number" min="0" max="60" value="4" required')}${lf('يوم وصول التحويل', 'bStart', `type="date" required value="${s}"`, 'w')}`;
const wireGen = () => { const p = $('bPack'), a = $('bPosts'), r = $('bReels'); p.onchange = () => { if (p.value) [a.value, r.value] = p.value.split(','); else a.focus(); }; a.oninput = r.oninput = () => { const v = a.value + ',' + r.value; p.value = [...p.options].some(o => o.value === v) ? v : ''; }; };
const readTeam = () => ({ content: $('tContent').value, design: $('tDesign').value, video: $('tVideo').value });
/* اللي ماسك شغل في البراند لازم يشوفه */
const grant = (id, t) => [...new Set(Object.values(t))].map(mem).filter(m => m && m.role !== 'admin' && !(m.brands || []).includes(id)).map(m => ({ patch: 'members/' + m.id, data: { brands: [...(m.brands || []), id] } }));
const monthOps = (id, s, p, r, t) => { const m = makeMonth(s, p, r, t); return ['cards', 'steps'].flatMap(k => Object.entries(m[k]).map(([i, d]) => ({ set: `brands/${id}/${k}/${i}`, data: d }))); };
const monthLog = (id, s, n, t) => t?.content ? [logOp({ brand: id, id: '', title: `شهر ${fmt(s)}، ${count(n, CARDS)}` }, 'assign', '', t.content)] : [];
function newBrand() {
  ask('براند جديد', `<div class="g2">${lf('اسم البراند', 'bName', 'maxlength="60" required', 'w')}${colors(Object.keys(brands).length)}${gen(today())}${pick3()}</div><p class="note" style="margin-top:16px">هتتعمل كروت الشهر فاضية على دفعتين بمواعيدها. ولما الكارت ينتقل للتنفيذ، يروح لوحده للمصمم أو المونتير.</p>`, 'اعمل البراند', async () => {
    const name = $('bName').value.trim(), p = +$('bPosts').value, r = +$('bReels').value, s = $('bStart').value, t = readTeam(), id = uid('b'); if (!name) return toast('اكتب اسم البراند.'), false; if (p + r < 1) return toast('حط بوست أو ريل واحد على الأقل.'), false;
    const ok = await save([{ set: 'brands/' + id, data: { name, color: +$('dlgForm').col.value, months: [s], archived: false, team: t, links: {}, notes: '' } }, ...grant(id, t), ...monthOps(id, s, p, r, t), ...monthLog(id, s, p + r, t)], 'البراند جاهز'); if (ok) location.hash = 'b/' + id; return ok;
  }); wireGen();
}
function newMonth(b) {
  ask('شهر جديد لـ ' + b.name, `<div class="g2">${gen(lastMonth(b) ? plus(lastMonth(b), 30) : today())}</div>`, 'اعمل الشهر', async () => {
    const p = +$('bPosts').value, r = +$('bReels').value, s = $('bStart').value; if (p + r < 1) return toast('حط بوست أو ريل واحد على الأقل.'), false; if ((b.months || []).includes(s)) return toast('فيه شهر بنفس تاريخ البداية.'), false;
    const ok = await save([{ patch: 'brands/' + b.id, data: { months: [...(b.months || []), s] } }, ...monthOps(b.id, s, p, r, b.team), ...monthLog(b.id, s, p + r, b.team)], 'الشهر الجديد جاهز'); if (ok) { flt.month = s; lane = -1; draw(); } return ok;
  }); wireGen();
}
function editBrand(b) {
  const k = b.links || {}, u = 'type="url" placeholder="https://"';
  ask('تعديل ' + b.name, `<div class="g2">${lf('اسم البراند', 'bName', `maxlength="60" required value="${esc(b.name)}"`, 'w')}${colors(b.color)}${pick3(b.team)}${lf('فولدر الدرايف', 'k_drive', `${u} value="${esc(k.drive)}"`, 'w')}${lf('البريف', 'k_brief', `${u} value="${esc(k.brief)}"`, 'w')}${lf('فيسبوك', 'k_facebook', `${u} value="${esc(k.facebook)}"`)}${lf('إنستجرام', 'k_instagram', `${u} value="${esc(k.instagram)}"`)}<label class="l w">ملاحظات للتيم<textarea class="in" id="bNotes" maxlength="3000">${esc(b.notes)}</textarea></label></div>`, 'حفظ', async () => {
    const name = $('bName').value.trim(), t = readTeam(), links = Object.fromEntries(['drive', 'brief', 'facebook', 'instagram'].map(x => [x, $('k_' + x).value.trim()])); if (!name) return toast('اكتب اسم البراند.'), false; if (Object.values(links).some(x => x && !isUrl(x))) return toast('اللينكات لازم تبدأ بـ https://'), false;
    return save([{ patch: 'brands/' + b.id, data: { name, color: +$('dlgForm').col.value, team: t, links, notes: $('bNotes').value.trim() } }, ...grant(b.id, t)], 'اتحفظ');
  }, null, 'إلغاء', '<button type="button" class="b g d" id="arc">أرشف البراند</button>');
  $('arc').onclick = async () => { if (armed($('arc'), 'متأكد؟ أرشف') && await save([{ patch: 'brands/' + b.id, data: { archived: true } }], 'البراند في الأرشيف')) { $('dlg').close(); location.hash = 'brands'; } };
}
const inviteText = m => `أهلًا ${m.name}، ضفتك على «راندوم فلو»، النظام اللي بنتابع عليه الشغل.\n1. افتح: ${location.origin + location.pathname}\n2. ادخل بحساب جوجل ${m.id}، أو دوس «أول مرة؟» واعمل باسورد لنفس الإيميل.\n3. شغلك هتلاقيه في «المهام».`;
function editMem(m) {
  ask(m ? 'تعديل ' + m.name : 'عضو جديد', `<div class="g2">${lf('الاسم', 'mName', `maxlength="40" required value="${esc(m?.name)}"`)}${lf('شغلته', 'mJob', `maxlength="40" placeholder="كونتنت، مصمم، مونتير" value="${esc(m?.job)}"`)}${lf('الإيميل', 'mMail', `type="email" maxlength="120" required placeholder="name@gmail.com" value="${esc(m?.id)}" ${m ? 'disabled' : ''}`, 'w')}${lf('رقم واتساب للتذكير، المدير بس بيشوفه', 'mTel', `type="tel" inputmode="tel" dir="ltr" maxlength="20" placeholder="010 أو كود الدولة" value="${esc(m ? phones[m.id] : '')}"`, 'w')}<label class="l w">الصلاحية<select class="in" id="mRole" ${m?.id === me.id ? 'disabled' : ''}>${opt([['team', 'عضو تيم: يكتب وينفذ لحد المراجعة'], ['admin', 'مدير: يعتمد وينشر ويشوف كل البراندات']], m?.role || 'team')}</select></label><fieldset class="w" id="mBrands"><b>البراندات اللي يشوفها</b>${list().map(b => `<label class="chk"><input type="checkbox" value="${esc(b.id)}" ${m?.brands?.includes(b.id) ? 'checked' : ''}>${dot(b.color)}${esc(b.name)}</label>`).join('') || '<p class="mut">لسه مفيش براندات.</p>'}</fieldset></div>`, m ? 'حفظ' : 'ضيف وانسخ الدعوة', async () => {
    const mail = $('mMail').value.trim().toLowerCase(), name = $('mName').value.trim(); if (!name) return toast('اكتب الاسم.'), false; if (!m && mem(mail)) return toast('العضو ده موجود بالفعل.'), false; const tel = $('mTel').value.trim(), n = phoneOf(tel); if (tel && !n) return toast('الرقم مش مظبوط. برّه مصر اكتبه بكود الدولة.'), false;
    const v = { name, role: $('mRole').value, job: $('mJob').value.trim(), brands: [...[...$('mBrands').querySelectorAll('input:checked')].map(i => i.value), ...(m?.brands || []).filter(b => brands[b]?.archived)] };
    const ok = await save([{ set: 'members/' + mail, data: v }, ...(n ? [{ set: 'phones/' + mail, data: { n } }] : phones[mail] ? [{ del: 'phones/' + mail }] : [])], 'اتحفظ'); if (ok && !m) copy(inviteText({ ...v, id: mail }), 'العضو اتضاف، ورسالة الدعوة اتنسخت. ابعتهاله.'); return ok;
  }, null, 'إلغاء', m && m.id !== me.id ? '<button type="button" class="b g d" id="mDel">شيله من التيم</button>' : '');
  const r = () => $('mBrands').hidden = $('mRole').value === 'admin'; $('mRole').onchange = r; r();
  if ($('mDel')) $('mDel').onclick = async () => { if (armed($('mDel'), 'متأكد؟ شيله') && await save([{ del: 'members/' + m.id }, ...(phones[m.id] ? [{ del: 'phones/' + m.id }] : [])], 'العضو اتشال')) $('dlg').close(); };
}
function csv() {
  const q = s => { s = String(s ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replaceAll('"', '""')}"`; }, b = brands[lastBrand];
  download(`${b.name}-${flt.month}.csv`, '\ufeff' + [['الكارت', 'النوع', 'المنتج', 'المرحلة', 'المسؤول', 'الدفعة', 'التسليم', 'النشر', 'النص', 'الكابشن', 'الملف', 'البوست', 'تعديلات'], ...cardsOf(b.id).filter(c => c.month === flt.month).sort((x, y) => (x.pub || '').localeCompare(y.pub || '')).map(c => [c.title, c.type, c.product, ST[c.stage].n, nameOf(c.who), c.batch, c.due, c.pub, c.text, c.caption, c.file, c.post, c.rev])].map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
}

/* ---------- تسجيل الدخول ---------- */
const ERR = { 'invalid-credential': 'الإيميل أو الباسورد غلط.', 'wrong-password': 'الإيميل أو الباسورد غلط.', 'user-not-found': 'الإيميل أو الباسورد غلط.', 'email-already-in-use': 'الإيميل ده ليه حساب بالفعل. ادخل، أو دوس «نسيت الباسورد».', 'weak-password': 'الباسورد ضعيف. خليه 8 حروف أو أكتر.', 'too-many-requests': 'محاولات كتير. استنى شوية وجرّب تاني.', 'network-request-failed': 'النت فاصل. جرّب تاني.', 'popup-blocked': 'المتصفح منع نافذة جوجل. اسمح بالنوافذ المنبثقة وجرّب تاني.', 'invalid-email': 'الإيميل مكتوب غلط.', 'user-disabled': 'الحساب ده متوقف. كلّم المدير.' };
function login(mode, note = '', good) {
  document.querySelectorAll('dialog[open]').forEach(d => d.close()); $('app').hidden = true; const first = $('login').hidden; $('login').hidden = false; Scene.show(); const L = $('lform'), n = note ? `<p class="note ${good ? 'ok' : 'bad'}" role="alert">${esc(note)}</p>` : '', keepMail = $('lMail')?.value || '';
  const pw = (id, ac, t = 'الباسورد') => `<label class="l">${t}<span class="pw" style="display:block"><input class="in" id="${id}" type="password" autocomplete="${ac}" required minlength="${ac === 'new-password' ? 8 : 1}"><button type="button" id="eye" aria-label="اظهر الباسورد" aria-pressed="false">${icon('eye')}</button></span></label>`, mail = `<label class="l">الإيميل<input class="in" id="lMail" type="email" autocomplete="username" required placeholder="name@gmail.com" value="${esc(keepMail)}"></label>`, stay = '<label class="chk"><input type="checkbox" id="lKeep" checked>خليني داخل</label>';
  const go = async (b, f) => { b.disabled = true; try { await f(); } catch (e) { const k = String(e.code || '').replace('auth/', ''); if (/popup-closed|cancelled-popup/.test(k)) { b.disabled = false; return; } console.error(k || e); if (k === 'verify-not-sent') return login('verify', 'اللينك ما اتبعتش. دوس «ابعته تاني».'); login(mode, ERR[k] || 'الدخول ماتمّش. جرّب تاني.'); } };
  if (mode === 'load') L.innerHTML = '<p role="status">بيفتح النظام…</p>';
  else if (mode === 'error') L.innerHTML = '<h1>النظام مافتحش</h1><p>اتأكد من النت، وافتح الصفحة تاني.</p><button class="b p" id="re">افتح تاني</button>';
  else if (mode === 'denied') L.innerHTML = `<h1>حسابك لسه مش على التيم</h1><p>ابعت الإيميل ده للمدير يضيفك، والصفحة هتفتح لوحدها.</p><p class="note ltr">${esc(user.email)}</p><button class="b" id="swap" style="margin-top:16px">ادخل بحساب تاني</button>`;
  else if (mode === 'verify') L.innerHTML = `<h1>فعّل الإيميل</h1><p>بعتنا لينك على <span dir="ltr">${esc(user.email)}</span>. افتحه وارجع هنا. لو مش لاقيه، بص في الـ Spam.</p>${n}<div class="acts" style="margin-top:16px"><button class="b p" id="done">فعّلته</button><button class="b" id="again">ابعته تاني</button><button class="b g" id="swap">حساب تاني</button></div>`;
  else if (db.demo && mode === 'demo') L.innerHTML = `<h1>أهلًا بيك</h1><p>دي نسخة تجربة. ادخل بأي عضو وشوف النظام من مكانه.</p><div class="who">${db.people().sort((a, b) => (a.role > b.role) - (a.role < b.role)).map(m => `<button data-enter="${esc(m.id)}"><span class="av" style="background:${hue(m.id)}">${esc([...m.name][0])}</span><span><b>${esc(m.name)}</b><small>${esc(m.job)}</small></span></button>`).join('')}</div><p class="mut sm" style="margin-top:18px">للتيم الدخول هيبقى بإيميل وباسورد، أو بحساب جوجل.</p><button class="a" data-mode="in">شوف شكل صفحة الدخول</button>`;
  else if (mode === 'reset') L.innerHTML = `<h1>باسورد جديد</h1><p>اكتب إيميلك، ويوصلك لينك تعمل منه باسورد.</p><form id="lf">${n}${mail}<button class="b p">ابعت اللينك</button></form><button class="a" data-mode="in">ارجع للدخول</button>`;
  else { const up = mode === 'up'; L.innerHTML = `<h1>${up ? 'أول مرة ليك هنا' : 'سجّل دخولك'}</h1><p>${up ? 'اعمل باسورد لنفس الإيميل اللي المدير ضافه.' : 'ادخل بالإيميل اللي المدير ضافه على التيم.'}</p><form id="lf">${n}${mail}${pw('lPass', up ? 'new-password' : 'current-password', up ? 'اختار باسورد، 8 حروف أو أكتر' : 'الباسورد')}<div class="lrow">${stay}${up ? '' : '<button type="button" class="a" data-mode="reset">نسيت الباسورد</button>'}</div><button class="b p">${up ? 'اعمل الحساب' : 'ادخل'}</button></form><p class="or" style="margin-block:18px">أو</p><button class="b" id="goo" type="button">ادخل بحساب جوجل</button><button class="a" data-mode="${up ? 'in' : 'up'}" style="margin-top:14px">${up ? 'عندك حساب؟ ادخل' : 'أول مرة؟ اعمل باسورد'}</button>`; }
  if (first || L.dataset.m !== mode) { L.dataset.m = mode; L.classList.remove('in'); void L.offsetWidth; L.classList.add('in'); }
  if (db?.demo && $('lf')) { L.insertAdjacentHTML('beforeend', '<button class="a" data-mode="demo">ارجع لنسخة التجربة</button>'); L.querySelectorAll('.in').forEach(i => i.disabled = true); }
  const f = $('lf'), on = (i, h) => $(i) && ($(i).onclick = h);
  if (f) f.onsubmit = e => { e.preventDefault(); if (db.demo) return; const m = $('lMail').value.trim(), p = $('lPass')?.value, k = $('lKeep')?.checked; if (mode === 'up' && p.length < 8) return login('up', ERR['weak-password']); go(f.querySelector('.b.p'), async () => { if (mode === 'reset') { try { await db.reset(m); } catch (x) { if (!/user-not-found/.test(x.code)) throw x; } login('in', 'لو الإيميل ده ليه حساب، هيوصله لينك دلوقتي.', 1); } else await (mode === 'up' ? db.signUp(m, p, k) : db.signIn(m, p, k)); }); };
  on('goo', e => { if (db.demo) return toast('ده الشكل بس. الدخول الحقيقي بيشتغل بعد تشغيل Firebase.'); const k = $('lKeep').checked; go(e.currentTarget, () => db.google(k)); }); on('eye', () => { const s = $('lPass').type === 'password'; $('lPass').type = s ? 'text' : 'password'; $('eye').setAttribute('aria-pressed', s); });
  on('swap', () => db.signOut()); on('re', () => location.reload()); on('done', e => go(e.currentTarget, async () => { if (!await db.verified()) login('verify', 'لسه ما اتفعّلش. افتح اللينك اللي في الإيميل الأول.'); })); on('again', e => go(e.currentTarget, async () => { await db.resend(); login('verify', 'اللينك اتبعت تاني.', 1); }));
}

/* ---------- الأحداث ---------- */
const ACT = {
  allow, newBrand, newMem: () => editMem(), newMonth: () => newMonth(brands[route().b]), editBrand: () => editBrand(brands[route().b]), newCard: () => openCard(null, route().b), clientMsg: () => clientMsg(brands[route().b]), csv, unpick: () => { picked.clear(); draw(); },
  mPrev: () => shift(-1), mNext: () => shift(1), mNow: () => { month = today().slice(0, 7); draw(); }, out: () => db.signOut(), reset: async () => { try { await db.reset(me.id); toast('اللينك اتبعت على إيميلك.'); } catch (e) { console.error(e); toast('الإيميل ما اتبعتش. جرّب تاني.'); } },
  backup: () => download(`random-flow-${today()}.json`, JSON.stringify({ date: new Date().toISOString(), members, phones, brands: Object.values(brands).map(b => ({ ...b, cards: cardsOf(b.id), steps: data[b.id]?.steps || [] })) }, null, 1), 'application/json'),
  resetDemo: () => ask('ترجّع الأمثلة؟', '<p>كل اللي عملته في نسخة التجربة هيتمسح.</p>', 'رجّعها', () => { localStorage.removeItem('random-flow-demo-3'); location.reload(); })
};
const shift = n => { const d = day(month + '-01'); d.setMonth(d.getMonth() + n); month = iso(d).slice(0, 7); draw(); };
async function act(c, f) { /* من جوه الكارت: احفظ اللي اتكتب الأول */
  if ($('drawer').open && cur?.c) { if (!await saveCard()) return; c = cur.c; } f(c);
}
document.addEventListener('pointerdown', e => aim = [e.clientX, e.clientY], true);
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!e.target.closest('.find')) $('hits').hidden = true; if (e.target.closest('#bell')) return bell(); if (!e.target.closest('#notes') || e.target.closest('[data-open],[data-go2]')) bell(false); if (!b) return; const d = b.dataset; let c;
  if (d.close != null) closeCard(); else if (d.act) { $('hits').hidden = true; ACT[d.act]?.(); } else if (d.enter) db.enter(d.enter); else if (d.mode) login(d.mode);
  else if (d.open) { $('hits').hidden = true; (c = find(d.open)) && openCard(c); } else if (d.go) (c = find(d.go)) && act(c, x => move(x, Math.min(5, x.stage + 1))); else if (d.back) (c = find(d.back)) && act(c, back);
  else if (d.lane) { lane = +d.lane; draw(); } else if (d.sort) { sort = [d.sort, sort[0] === d.sort ? -sort[1] : 1]; draw(); } else if (d.tasks) { taskOf = d.tasks; $('hits').hidden = true; $('q').value = ''; route().p === 'tasks' ? draw() : location.hash = 'tasks'; }
  else if (d.go2) { location.hash = d.go2; $('hits').hidden = true; $('q').value = ''; } else if (d.restore) save([{ patch: 'brands/' + d.restore, data: { archived: false } }], 'البراند رجع'); else if (d.mem) editMem(mem(d.mem)); else if (d.remind) remind(d.remind); else if (d.remindc) { const c = find(d.remindc); if (c) remind(c.who, c); } else if (d.invite) copy(inviteText(mem(d.invite)), 'رسالة الدعوة اتنسخت.'); else if (b.id === 'out') db.signOut();
});
document.addEventListener('change', e => {
  const t = e.target; if (t.id.startsWith('f_')) { flt[t.id.slice(2)] = t.value; if (t.id === 'f_month') lane = -1; draw(); } else if (t.id === 'taskOf') { taskOf = t.value; draw(); }
  else if (t.id === 'theme') { try { t.value ? localStorage.setItem('flow-theme', t.value) : localStorage.removeItem('flow-theme'); } catch { } t.value ? document.documentElement.dataset.theme = t.value : delete document.documentElement.dataset.theme; }
  else if (t.id === 'motion') { try { t.value ? localStorage.setItem('flow-motion', t.value) : localStorage.removeItem('flow-motion'); } catch { } Scene.apply(); }
  else if (t.dataset.pick) { t.checked ? picked.add(t.dataset.pick) : picked.delete(t.dataset.pick); draw(); } else if (t.id === 'pickAll') { document.querySelectorAll('[data-pick]').forEach(x => t.checked ? picked.add(x.dataset.pick) : picked.delete(x.dataset.pick)); draw(); }
  else if (t.id === 'bulkWho' && t.value) { const l = [...picked].map(find).filter(c => c && can(c)), w = t.value; save(l.flatMap(c => [{ patch: path(c), data: { who: w } }, ...(c.stage < 2 && c.who !== w ? [logOp(c, 'assign', '', w)] : [])]), `${count(l.length, CARDS)} مع ${nameOf(w)}`, l.map(c => ({ patch: path(c), data: { who: c.who || '' } }))).then(k => { if (k) { picked.clear(); draw(); } }); }
  else if (t.dataset.step) save([{ patch: `brands/${route().b}/steps/${t.dataset.step}`, data: { done: t.checked } }]).then(k => k || draw());
});
$('q').oninput = () => {
  const s = $('q').value.trim().toLowerCase(), h = $('hits'); if (!s) return h.hidden = true; const m = x => String(x || '').toLowerCase().includes(s);
  const bs = list().filter(b => m(b.name)), cs = everyCard().filter(c => m(c.title) || m(c.product) || m(c.text) || m(c.caption) || m(nameOf(c.who))).slice(0, 12), hit = (at, ic, t, k) => `<button ${at}>${ic}<span style="flex:1">${esc(t)}</span><span class="mut sm">${k}</span></button>`;
  const pages = [['home', 'home', 'الرئيسية'], ['tasks', 'tasks', 'المهام'], ['cal', 'cal', 'الكاليندر'], ['brands', 'brands', 'البراندات'], ...(admin() ? [['team', 'team', 'التيم']] : []), ['settings', 'gear', 'الإعدادات']].filter(x => m(x[2])), acts = admin() ? [['newBrand', 'براند جديد'], ['newMem', 'ضيف عضو'], ['backup', 'نسخة احتياطية']].filter(x => m(x[1])) : [];
  h.hidden = false; h.innerHTML = bs.map(b => hit(`data-go2="b/${esc(b.id)}"`, dot(b.color), b.name, 'براند')).join('') + pages.map(x => hit(`data-go2="${x[0]}"`, icon(x[1]), x[2], 'صفحة')).join('') + acts.map(x => hit(`data-act="${x[0]}"`, icon('plus'), x[1], 'أمر')).join('') + (admin() ? members.filter(x => m(x.name) || m(x.job)).map(x => hit(`data-tasks="${esc(x.id)}"`, av(x.id, 's'), x.name, 'مهامه')).join('') : '')
    + cs.map(c => `<button data-open="${at(c)}">${dot(brands[c.brand].color)}<span style="flex:1">${esc(c.title)}<span class="mut">، ${esc(brands[c.brand].name)}</span></span>${tag(c.stage)}</button>`).join('') || '<p class="mut">مفيش نتايج.</p>';
};
$('q').onkeydown = e => { if (e.key === 'Escape') { $('q').value = ''; $('hits').hidden = true; } else if (e.key === 'Enter') $('hits').querySelector('button')?.click(); else if (e.key === 'ArrowDown') { e.preventDefault(); $('hits').querySelector('button')?.focus(); } };
$('hits').onkeydown = e => { const n = { ArrowDown: 'nextElementSibling', ArrowUp: 'previousElementSibling' }[e.key]; if (n) { e.preventDefault(); (document.activeElement[n] || $('q')).focus(); } else if (e.key === 'Escape') { $('hits').hidden = true; $('q').focus(); } };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('notes').hidden) { bell(false); $('bell').focus(); } if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK' && me) { e.preventDefault(); $('q').focus(); } });
let held = null; const zone = e => e.target.closest?.('[data-drop],[data-day]');
document.addEventListener('dragstart', e => { const c = e.target.closest?.('[data-card]'); if (!c) return; held = c.dataset.card; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', held); c.classList.add('drag'); });
document.addEventListener('dragend', () => { held = null; document.querySelectorAll('.drag,.over').forEach(x => x.classList.remove('drag', 'over')); });
document.addEventListener('dragover', e => { const z = held && zone(e); document.querySelectorAll('.over').forEach(x => x !== z && x.classList.remove('over')); if (z) { e.preventDefault(); z.classList.add('over'); } });
document.addEventListener('drop', e => {
  const z = held && zone(e), c = z && find(held); if (!c) return; e.preventDefault(); aim = [e.clientX, e.clientY]; if (z.dataset.day) { const p = z.dataset.day; if (p !== c.pub) save([{ patch: path(c), data: { pub: p } }], `${c.title}: نشر ${fmt(p)}`, [{ patch: path(c), data: { pub: c.pub || '' } }]); }
  else { const to = +z.dataset.drop; c.stage === 3 && to === 1 ? back(c) : move(c, to); }
});
$('dSave').onclick = async () => { if (await saveCard()) closeCard(1); }; $('drawer').addEventListener('cancel', e => { e.preventDefault(); closeCard(); });
$('dDel').onclick = async () => { if (!armed($('dDel'), 'متأكد؟ امسح')) return; const { id, brand: _, ...v } = cur.c, p = path(cur.c); closeCard(1); save([{ del: p }], 'الكارت اتمسح', [{ set: p, data: v }]); };
$('dDup').onclick = async () => { if (!await saveCard()) return; const { id, brand: b, ...v } = cur.c, k = uid('c'); closeCard(1); if (await save([{ set: `brands/${b}/cards/${k}`, data: { ...v, title: (v.title + ' (نسخة)').slice(0, 80), stage: 0, rev: 0, sent: '', file: '', post: '', moved: today(), who: brands[b].team?.content || v.who || '' } }], 'الكارت اتكرر في أول مرحلة') && find(`${b}/${k}`)) openCard(find(`${b}/${k}`)); };
$('cForm').onsubmit = e => { e.preventDefault(); comment(); }; $('dCap').onclick = () => copy($('caption').value, 'الكابشن اتنسخ.'); $('dX').innerHTML = icon('x'); $('cSend').innerHTML = icon('send');
addEventListener('hashchange', () => { draw(); scrollTo(0, 0); }); let small = innerWidth <= 860; addEventListener('resize', () => { if (small !== innerWidth <= 860) { small = !small; draw(); } }); setInterval(() => $('dlg').open || draw(), 6e5);

(async () => {
  Scene.start(); login('load'); try { db = window.FLOW_CONFIG ? await firebaseStore(window.FLOW_CONFIG) : demoStore(); } catch (e) { console.error(e); return login('error'); }
  if ('serviceWorker' in navigator) { navigator.serviceWorker.addEventListener('message', e => { const g = String(e.data?.open || ''); if (g.startsWith('#')) location.hash = g; else if (me && !document.querySelector('dialog[open]')) { const c = find(g); if (c) openCard(c); } }); if ('Notification' in window && Notification.permission === 'granted') navigator.serviceWorker.register('sw.js').catch(e => console.error(e)); }
  db.onUser(u => { if ($('toast').matches(':popover-open')) $('toast').hidePopover(); sync({}); cur?.stop?.(); cur = null; user = u; me = null; members = []; brands = {}; data = {}; phones = {}; fired = null; since = 0; $('notes').hidden = true; lastRoute = ''; tried = false; lastBrand = ''; taskOf = ''; picked.clear(); if (!u) login(db.demo ? 'demo' : 'in'); else if (!u.verified) login('verify'); else { login('load'); subscribe(); } });
})();
}
