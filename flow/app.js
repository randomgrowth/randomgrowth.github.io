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
const avOf = (e, n, v, u, s = '') => { const k = skin(v, u); return `<span class="av ${s}" style="background:${Object.hasOwn(FACES, v || '') ? FACES[v][1] : hue(e)}" title="${esc(n)}">${k || esc([...n][0] || '؟')}</span>`; };
const av = (e, s = '') => e ? avOf(e, nameOf(e), faces[e]?.v, faces[e]?.u, s) : `<span class="av none ${s}" title="من غير مسؤول">؟</span>`;
const blobUrl = v => { const [h, d] = v.split(','), b = atob(d); return URL.createObjectURL(new Blob([Uint8Array.from(b, c => c.charCodeAt(0))], { type: h.slice(5, -7) })); };
/* الصورة بتتحول للينك مرة واحدة، عشان ما تتكررش جوه كل جدول */
function setFaces(l) { const was = faces; faces = {}; l.forEach(x => faces[x.id] = was[x.id]?.v === x.v ? was[x.id] : { v: x.v, u: okPic(x.v) ? blobUrl(x.v) : '' }); Object.entries(was).forEach(([k, f]) => f.u && faces[k] !== f && URL.revokeObjectURL(f.u)); }
const dot = c => `<span class="dot" style="background:${C(c)}"></span>`, tag = i => `<span class="tag" style="--c:var(--s${i})">${ST[i].n}</span>`;
const at = c => `${esc(c.brand)}/${esc(c.id)}`, path = c => `brands/${c.brand}/cards/${c.id}`;
const find = k => { const i = k.indexOf('/'); return cardsOf(k.slice(0, i)).find(c => c.id === k.slice(i + 1)); };
const opt = (l, v) => l.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v ?? '') ? 'selected' : ''}>${esc(t)}</option>`).join('');
const isUrl = s => /^https:\/\//.test(s || ''), out = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`;

/* ---------- الاشتراكات ---------- */
const fail = e => { console.error(e); toast('فيه حاجات ما حمّلتش. افتح الصفحة تاني.'); };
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
    if (!tried && !db.demo) { tried = true; /* أول دخول للمالك بس، والقواعد بترفض أي حد تاني */
      try { await db.run([{ set: 'members/' + user.email, data: { name: user.name || ar('المدير'), role: 'admin', job: ar('مدير'), brands: [] } }]); return; } catch { } }
    me = null; sync({ me: watchMe }); return login('denied');
  }
  const was = me?.role; me = m; if (was && was !== m.role) { brands = {}; data = {}; money = []; phones = {}; } subscribe(); draw();
}, async e => {
  console.error(e); const u = user; if (e.code === 'permission-denied' && !renewed && db.renew) { renewed = true; sync({}); try { await db.renew(); } catch (x) { console.error(x); } if (u === user) subscribe(); return; }
  login('error', e.code);
});

/* ---------- الحفظ والرسايل ---------- */
function toast(t, undo) {
  const b = $('toast'), u = b.lastElementChild; if (b.matches(':popover-open')) b.hidePopover(); b.firstElementChild.textContent = t; u.hidden = !undo || !!document.querySelector('dialog[open]');
  u.onclick = () => { b.hidePopover(); undo(); }; b.showPopover(); clearTimeout(timer); timer = setTimeout(() => b.matches(':popover-open') && b.hidePopover(), undo ? 8000 : 4500);
}
async function save(ops, ok, undo) {
  try {
    const p = db.run(ops), r = await Promise.race([p, new Promise(f => setTimeout(f, 9000, 'slow'))]);
    if (r === 'slow') { p.catch(e => { console.error(e); toast('آخر تعديل طار وما اتحفظش. اعمله تاني.'); }); toast('النت بيعافر. سيب الصفحة مفتوحة لحد ما يتحفظ.'); } else if (ok) toast(ok, undo && (() => save(undo, 'رجع زي ما كان')));
    return true;
  } catch (e) { console.error(e); toast(/permission/.test(e.code || e.message) ? 'الخطوة دي مش من صلاحياتك. كلّم المدير.' : 'الحفظ فصل مننا. جرّب تاني.'); return false; }
}
const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch { toast('النسخ ماتمّش. دوس زرار النسخ تاني.'); } };
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

/* ---------- منطق الكارت ---------- */
const late = c => { const t = today(); return c.stage < 2 && c.due && c.due < t ? 'التسليم اتأخر' : c.stage < 5 && c.pub && c.pub < t ? 'ميعاد النشر عدّى' : ''; };
const stuck = c => okDate(c.moved) && c.stage > 0 && c.stage < 5 ? Math.round((day(today()) - day(c.moved)) / 864e5) : 0, DAYS = EN ? ['1 day', '2 days', 'days'] : ['يوم', 'يومين', 'أيام'];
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
  const next = to === 0 ? t.content : to === 1 ? (c.type === ar('ريل') ? t.video || t.design : t.design) : ''; if (next && to !== c.stage && !('who' in extra)) p.who = next; return p;
}
const old = (c, p) => Object.fromEntries(Object.keys(p).map(k => [k, c[k] ?? (NUM.includes(k) ? 0 : '')]));
const logOp = (c, kind, text, to) => ({ log: c.brand, data: { card: c.id, title: c.title, kind, text, ...(to ? { to } : {}) } });
function move(c, to, extra, more = []) {
  if (to === c.stage) return; if (!can(c) || (!admin() && to > 2)) return toast('الخطوة دي ملعب المدير.');
  const p = moveData(c, to, extra), who = p.who && p.who !== c.who ? `، ومع ${nameOf(p.who)}` : '';
  const [x, y] = aim;
  return save([{ patch: path(c), data: p }, logOp(c, 'move', ST[to].a, to < 2 && (p.who || c.who)), ...more], `${tr(c.title)}: ${ST[to].n}${who}`, [{ patch: path(c), data: old(c, p) }, logOp(c, 'move', ST[c.stage].a)]).then(k => { if (k && to === 5) Scene.burst(x, y); return k; });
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
    if (l.by === me.id || !l.at) return; const c = l.card ? cardsOf(b.id).find(x => x.id === l.card) : null, go = c ? `${b.id}/${c.id}` : '', tk = l.kind === 'comment' && l.card ? tasksIn(b.id).filter(x => x.g === l.card && (x.to === me.id || x.by === me.id)) : [];
    if (tk.length && !(c && (admin() || c.who === me.id))) return add(l.id, l.at, `${nameOf(l.by)} كتب على ${tr(l.title)}`, l.text, `t:${b.id}/${(tk.find(x => x.to === me.id && !x.done) || tk[0]).id}`); if (l.card && !c) return;
    if (l.kind === 'comment') { if (admin() || c?.who === me.id) add(l.id, l.at, `${nameOf(l.by)} كتب على ${tr(l.title)}`, l.text, go); }
    else if (l.to === me.id) { if (!c || (c.who === me.id && c.stage < 2)) add(l.id, l.at, `عليك: ${tr(l.title)}`, b.name + (c ? `، تسليم ${near(c.due)}` : ''), go); }
    else if (admin() && l.kind === 'move' && l.text === ST[2].a && c?.stage === 2) add(l.id, l.at, `${tr(l.title)} مستني مراجعتك`, b.name, go);
  }));
  everyTask().forEach(x => { const go = `t:${x.brand}/${x.id}`, n = brands[x.brand].name; if (!x.done && x.to === me.id && x.by !== me.id) add('t' + x.id, x.at, `${nameOf(x.by)} بعتلك: ${tr(x.title)}`, `${n}، ${(ASK[x.ask] || ASK.do)[0]}، ${near(x.due)}`, go); else if (x.done && x.by === me.id && x.to !== me.id && x.res !== 'edit') add('d' + x.id, x.doneAt, `${nameOf(x.to)} ${x.res === 'ok' ? 'وافق على' : 'خلّص'}: ${tr(x.title)}`, n, go); });
  everyAd().forEach(a => { const go = `#b/${a.brand}/ads`, n = brands[a.brand].name; if (admin() && a.st === 1) add('a1' + a.id + a.at, a.at, `إعلان مستني اعتمادك: ${a.name}`, `${n}، ${num(a.budget)} ${tr(a.cur)}`, go); else if (!admin() && a.st === 2 && canAd(a.brand)) add('a2' + a.id + a.at, a.at, `الإعلان اتعتمد: ${a.name}`, n, go); });
  const mine = tasks(me.id), due = (k, f, x) => { const n = mine.filter(f).length; if (n) add(`due-${k}-${t}`, t0, x(count(n, TASKN), n === 1 ? 'ميعاده' : n === 2 ? 'ميعادهم' : 'ميعادها'), 'افتح المهام', '#tasks', 1); };
  due('late', x => x.d && x.d < t, (n, w) => `${n} عدّى ${w}`); due('now', x => x.d === t, (n, w) => `${n} ${w} النهارده`); due('next', x => x.d === plus(t, 1), (n, w) => `${n} ${w} بكرة`);
  return out.sort((a, b) => b.at - a.at).slice(0, 30);
}
function drawBell() {
  const l = notices(), seen = +store(seenKey()) || 0, n = l.filter(x => x.at > seen).length, b = $('bell'); b.innerHTML = icon('bell') + (n ? `<span class="n">${n}</span>` : ''); b.setAttribute('aria-label', n ? `الإشعارات، ${n} جديد` : 'الإشعارات');
  const can = 'Notification' in window && 'serviceWorker' in navigator, p = can ? Notification.permission : '';
  $('notes').innerHTML = `<div class="bh"><h2>الإشعارات</h2></div>${p === 'default' ? `<div class="ntop"><p class="sm">يوصلك إشعار على الجهاز طول ما الصفحة مفتوحة، حتى لو إنت في برنامج تاني.</p><button class="b p" data-act="allow">شغّل إشعارات الجهاز</button></div>` : p === 'denied' ? '<div class="ntop"><p class="sm">إشعارات الجهاز مقفولة من المتصفح. تقدر تفتحها من إعدادات الموقع جنب اللينك.</p></div>' : ''}${l.map(x => `<button class="r ${x.at > (bellAt || seen) ? 'new' : ''}" ${x.go.startsWith('#') ? `data-go2="${esc(x.go.slice(1))}"` : x.go.startsWith('t:') ? `data-task="${esc(x.go.slice(2))}"` : x.go ? `data-open="${esc(x.go)}"` : 'data-go2="tasks"'}><span class="m"><b>${esc(x.text)}</b><small>${esc(x.sub).slice(0, 160)}</small></span><span class="e mut">${x.due ? 'النهارده' : ago(x.at)}</span></button>`).join('') || '<p class="empty">هدوء تام. مفيش إشعارات.</p>'}`;
  /* أول 5 ثواني بتتحمّل البيانات القديمة، فمفيش تنبيه عليها */
  const old = fired; fired = new Set([...(fired || []), ...l.map(x => x.id)]); if (!old || Date.now() - since < 5000) { firedDay = today(); return; }
  const fresh = l.filter(x => !old.has(x.id) && (x.due ? firedDay !== today() : x.at > Date.now() - 6e5)); firedDay = today(); if (fresh.length) alertAll(fresh);
}
async function alertAll(l) {
  b_shake(); if (document.hasFocus()) { if (!$('toast').matches(':popover-open')) toast(l.length > 1 ? `عندك ${l.length} إشعارات جديدة` : l[0].text); return; }
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try { const reg = await navigator.serviceWorker.ready; (l.length > 3 ? [{ id: 'many', text: `عندك ${l.length} إشعارات جديدة`, sub: '', go: '#home' }] : l).forEach(x => reg.showNotification(x.text, { body: x.sub, tag: x.id, icon: 'logo.webp', lang: LANG, dir: EN ? 'ltr' : 'rtl', data: x.go })); } catch (e) { console.error(e); }
}
const b_shake = () => { const b = $('bell'); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); };
function bell(open = $('notes').hidden) {
  if (open === !$('notes').hidden) return; $('notes').hidden = !open; $('bell').setAttribute('aria-expanded', open);
  if (open) { bellAt = +store(seenKey()) || 1; store(seenKey(), Date.now()); } else bellAt = 0; drawBell();
}
async function allow() { try { if (await Notification.requestPermission() === 'granted') { await navigator.serviceWorker.register('sw.js'); toast('تمام، مش هيفوتك حاجة.'); } } catch (e) { console.error(e); toast('المتصفح ده مش بيدعم إشعارات الجهاز.'); } drawBell(); }

/* ---------- التذكير على واتساب: المدير بيدوس إرسال بنفسه ---------- */
function phoneOf(s) { let n = String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').replace(/^00/, ''); if (/^01\d{9}$/.test(n)) n = '2' + n; return /^[1-9]\d{9,14}$/.test(n) ? n : ''; }
function remindText(m, only) {
  const t = today(), l = only ? [{ n: tr(only.title), b: only.brand, w: only.stage ? 'سلّم الملف' : 'اكتب الفكرة والنص', d: only.due }] : tasks(m.id), h = new Date().getHours(), row = x => `- ${tr(x.n)}، ${brands[x.b].name}: ${x.w}${x.d ? ` (${near(x.d)})` : ''}`;
  if (!l.length) return ''; const g = [['متأخر', x => x.d && x.d < t], ['النهارده', x => x.d === t], ['الجاي', x => !x.d || x.d > t]].map(([n, f]) => { const x = l.filter(f), k = n === 'الجاي' ? 3 : 8; return x.length ? `${n}:\n${x.slice(0, k).map(row).join('\n')}${x.length > k ? `\n- و${count(x.length - k, TASKN)} كمان` : ''}` : ''; }).filter(Boolean);
  return `${h < 12 ? 'صباح الخير' : 'مساء الخير'} يا ${m.name}، تذكير بالشغل على راندوم فلو:\n\n${g.join('\n\n')}\n\nالتفاصيل: ${location.origin + location.pathname}#tasks`;
}
function remind(e, only) {
  const m = mem(e), t = m && remindText(m, only); if (!t) return toast('العضو ده مقفّل كله. سيبه يرتاح.');
  const p = phoneOf(phones[e]); if (!p) return copy(t, 'الرسالة اتنسخت. ضيف رقم واتساب العضو من «التيم» عشان تتفتح لوحدها.');
  window.open(`https://wa.me/${p}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
}
const remBtn = (m, x = 'sq') => m.id === me.id ? '' : `<button class="b ${x}" data-remind="${esc(m.id)}" aria-label="ابعت تذكير لـ ${esc(m.name)}" title="تذكير على واتساب">${icon('chat')}${x ? '' : 'ابعت تذكير'}</button>`;

/* ---------- المهام: الكروت والتاسكات والإعلانات في قايمة واحدة لكل عضو ---------- */
/* أي تغيير في القواعد دي يتعمل في reminder/daily-email.gs كمان */
const tasksIn = b => [...(data[b]?.open || []), ...(data[b]?.closed || []).filter(x => x.done)], everyTask = () => list().flatMap(b => tasksIn(b.id));
const adsIn = b => data[b]?.ads || [], everyAd = () => list().flatMap(b => adsIn(b.id));
const pick2 = (k, f) => { const i = k.indexOf('/'); return f(k.slice(0, i)).find(x => x.id === k.slice(i + 1)); }, findT = k => pick2(k, tasksIn), findA = k => pick2(k, adsIn);
const canAd = b => admin() || (!!b && brands[b]?.team?.media === me.id), seesAds = () => admin() || list().some(b => b.team?.media === me.id || b.team?.account === me.id), lead = () => admin() || list().some(b => b.team?.account === me.id);
const askTag = k => { const [n, c] = ASK[k] || ASK.do; return `<span class="tag" style="--c:var(--${c === 'bad' ? c : 's' + c})">${n}</span>`; };
const canRep = b => admin() || (!!b && brands[b]?.team?.account === me.id);
const link2 = x => x.m ? 'data-go2="money"' : x.t ? `data-task="${at(x.t)}"` : x.a ? `data-ad="${at(x.a)}"` : `data-open="${at(x.c)}"`;
const asRow = x => ({ t: x, b: x.brand, n: x.title, w: ASK[x.ask]?.[0] || '', d: x.due, tick: x.to === me.id });
function adNeed(a, who, boss) {
  const t = today(); if (boss && a.st === 1) return ['إعلان مستني اعتمادك', a.start]; if (brands[a.brand].team?.media !== who) return null;
  return a.st === 2 ? ['اتعتمد، شغّله', a.start] : a.st === 3 && a.end && a.end < t ? ['خلص وقته، اكتب النتايج واقفله', a.end] : a.st === 3 && okDate(a.upd) && plus(a.upd, 3) <= t ? ['حدّث المصروف والنتايج', plus(a.upd, 3)] : null;
}
function tasks(who) {
  const boss = mem(who)?.role === 'admin', t = today();
  const cs = everyCard().map(c => {
    let w = '', tick = false; if (boss) w = c.stage === 2 ? 'مستني مراجعتك' : waited(c) ? 'العميل ما ردّش، كلّمه' : c.stage === 4 && c.pub <= t ? 'جه ميعاد نشره' : '';
    if (!w && c.who === who && c.stage < 2) { w = c.stage ? 'سلّم الملف' : 'اكتب الفكرة والنص'; tick = who === me.id; }
    return w && { c, b: c.brand, n: c.title, w, d: c.stage < 2 ? c.due : c.pub, tick };
  }).filter(Boolean), ads = everyAd().map(a => { const r = adNeed(a, who, boss); return r && { a, b: a.brand, n: a.name, w: r[0], d: r[1] }; }).filter(Boolean);
  return [...cs, ...(boss && admin() ? moneyNeed() : []), ...everyTask().filter(x => !x.done && x.to === who).map(asRow), ...ads].sort((a, b) => (a.d || '9').localeCompare(b.d || '9'));
}
const taskRow = x => `<button class="r" ${link2(x)}>${dot(brands[x.b].color)}<span class="m"><b>${txt(x.n)}</b><small>${esc(brands[x.b].name)}، ${esc(x.w)}${x.t && x.t.by !== me.id ? `، من ${esc(nameOf(x.t.by))}` : ''}</small></span><span class="e ${x.d && x.d < today() ? 'bad' : 'mut'}">${near(x.d)}</span></button>`;

/* جدول: person = 'by' (من مين) أو 'to' (عند مين) */
const RES = { ok: ['اتوافق عليه', 5], edit: ['رجع للتعديل', 2], '': ['خلص', 5] };
const stateTag = x => x.t?.done ? `<span class="tag" style="--c:var(--s${RES[x.t.res || ''][1]})">${RES[x.t.res || ''][0]}</span>` : x.m ? `<span class="tag" style="--c:var(--s2)">${esc(x.w)}</span>` : x.t ? askTag(x.t.ask) : `<span class="tag" style="--c:var(--s${x.c ? x.c.stage : AD[x.a.st].c})">${esc(x.w)}</span>`;
function taskTr(x, person, one) {
  const p = x.t ? x.t[person] : person === 'to' ? x.c?.who || '' : '', done = x.t?.done, k = x.t ? 't:' + at(x.t) : x.c ? 'c:' + at(x.c) : '', who = p ? `${person === 'by' ? 'من' : 'عند'} ${esc(nameOf(p))}` : '';
  return `<tr class="${done ? 'dn' : ''}"><td>${x.tick ? `<input type="checkbox" data-tick="${k}" ${done ? 'checked' : ''} aria-label="${done ? 'رجّع' : 'خلّصت'} ${txt(x.n)}">` : dot(brands[x.b].color)}</td><td><button class="o" ${link2(x)}>${txt(x.n)}</button><small class="mb">${[one ? '' : esc(brands[x.b].name), who].filter(Boolean).join('، ')}</small></td><td>${stateTag(x)}</td>${one ? '' : `<td class="hm"><span class="per">${dot(brands[x.b].color)}${esc(brands[x.b].name)}</span></td>`}<td class="hm">${p ? `<span class="per">${av(p, 's')}${esc(nameOf(p))}</span>` : '<span class="mut">من المراحل</span>'}</td><td class="${!done && x.d && x.d < today() ? 'bad' : 'mut'}">${done ? 'خلص ' + near(iso(new Date(x.t.doneAt))) : near(x.d)}</td></tr>`;
}
const taskTable = (rows, person, one, empty) => rows ? `<div class="tt"><table><thead><tr><th></th><th>التاسك</th><th>الحالة</th>${one ? '' : '<th>البراند</th>'}<th>${person === 'by' ? 'من مين' : 'عند مين'}</th><th>الميعاد</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="empty">${empty}</p>`;
const groups = (l, f) => { const t = today(); return [['متأخر', x => x.d && x.d < t], ['النهارده', x => x.d === t], ['السبع أيام الجاية', x => x.d > t && x.d <= plus(t, 7)], ['بعد كده', x => !x.d || x.d > plus(t, 7)]].map(([n, g]) => { const x = l.filter(g); return x.length ? `<tr class="gh"><th colspan="6" class="${n === 'متأخر' ? 'bad' : ''}">${n} <span>${x.length}</span></th></tr>${x.map(f).join('')}` : ''; }).join(''); };
const newest = l => l.sort((a, b) => b.doneAt - a.doneAt);
function tasksPage({ v }) {
  const boss = lead(), who = boss && mem(taskOf) ? taskOf : me.id, mine = who === me.id, l = tasks(who), all = everyTask(), sent = all.filter(x => x.by === who && x.to !== who), fin = newest(all.filter(x => x.done && x.to === who)); if (v === 'team' && !boss) v = '';
  const head2 = v === 'team' ? 'تاسكات التيم' : mine ? 'اللي عليك' : 'مهام ' + nameOf(who), sub = v === 'team' ? 'مين عليه إيه، بالجدول' : l.length ? count(l.length, ['حاجة واحدة', 'حاجتين', 'حاجات']) + ' مستنية لمستك' : 'الدنيا رايقة، مفيش حاجة مستنية';
  const h = head(head2, sub, (admin() && mem(who) && l.length && v !== 'team' ? remBtn(mem(who), '') : '') + (boss && v !== 'team' ? `<select class="in" id="taskOf" aria-label="مهام مين" style="width:auto">${opt([[me.id, 'مهامي'], ...mates().filter(m => m.id !== me.id).map(m => [m.id, m.name])], who)}</select>` : '') + sendBtn);
  const tabs = `<nav class="tabs" aria-label="أجزاء المهام">${[['', mine ? 'عليك' : 'عليه', l.length], ['out', mine ? 'بعتها' : 'بعته', sent.filter(x => !x.done).length], ['done', 'خلصت', 0], ...(boss ? [['team', 'كل التيم', 0]] : [])].map(([k, t, n]) => `<a href="#tasks${k && '/' + k}" ${v === k ? 'aria-current="page"' : ''}>${t}${n ? ` <span class="nn">${n}</span>` : ''}</a>`).join('')}</nav>`;
  const box = x => `<section class="box">${x}</section>`, tr = (x, p) => taskTr(x, p);
  if (v === 'out') return h + tabs + box(taskTable(groups(sent.filter(x => !x.done).map(asRow), x => tr(x, 'to')) + newest(sent.filter(x => x.done)).slice(0, 15).map(x => tr({ ...asRow(x), tick: false }, 'to')).join(''), 'to', 0, 'لسه ما بعتش حاجة لحد.'));
  if (v === 'done') return h + tabs + box(taskTable(fin.map(x => tr(asRow(x), 'by')).join(''), 'by', 0, 'أول تاسك تقفله هينوّر هنا.'));
  if (v === 'team') return h + tabs + `<div class="stack">${mates().map(m => ({ m, l: tasks(m.id), d: all.filter(x => x.done && x.to === m.id && x.doneAt > Date.now() - 6048e5).length })).sort((a, b) => b.l.length - a.l.length).map(({ m, l, d }) => { const lt = l.filter(x => x.d && x.d < today()).length; return `<section class="box"><div class="bh tm">${av(m.id)}<div class="m"><h2>${esc(m.name)}</h2><small class="mut">${txt(m.job || (m.role === 'admin' ? 'مدير' : 'عضو تيم'))}</small></div><span class="sm">${l.length ? `<b>${l.length}</b> مفتوح` : '<span class="mut">فاضي</span>'}${lt ? `، <span class="bad">${lt} متأخر</span>` : ''}${d ? `، <span class="ok">خلّص ${count(d, TASKN)} في 7 أيام</span>` : ''}</span><span class="acts">${admin() && l.length ? remBtn(m) : ''}${m.id === me.id ? '' : `<button class="b sq" data-sendto="${esc(m.id)}" aria-label="ابعت تاسك لـ ${esc(m.name)}" title="ابعت تاسك">${icon('send')}</button>`}</span></div>${l.length ? taskTable(l.slice(0, 6).map(x => tr(x, 'by')).join(''), 'by') : ''}${l.length > 6 ? `<button class="r more" data-tasks="${esc(m.id)}">شوف الباقي (${l.length - 6})</button>` : ''}</section>`; }).join('')}</div>`;
  const now = fin.filter(x => iso(new Date(x.doneAt)) === today());
  return h + tabs + box(taskTable(groups(l, x => tr(x, 'by')) + (now.length ? `<tr class="gh"><th colspan="6" class="ok">خلصت النهارده <span>${now.length}</span></th></tr>${now.map(x => tr(asRow(x), 'by')).join('')}` : ''), 'by', 0, 'كله خلصان.'));
}
const mates = () => members.filter(m => admin() || m.role === 'admin' || list().some(b => (m.brands || []).includes(b.id))).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
const sendBtn = `<button class="b p" data-act="send">${icon('send')}ابعت تاسك</button>`;
function brandTasks(b) { const l = tasksIn(b.id); return `<section class="box">${taskTable(groups(l.filter(x => !x.done).map(asRow).sort((x, y) => (x.d || '9').localeCompare(y.d || '9')), x => taskTr(x, 'to', 1)) + newest(l.filter(x => x.done)).slice(0, 20).map(x => taskTr(asRow(x), 'to', 1)).join(''), 'to', 1, 'مفيش تاسكات هنا لسه. افتتحها بـ«ابعت تاسك».')}</section>`; }

const folksBrand = e => { const l = list(), m = mem(e); return (l.find(b => Object.values(b.team || {}).includes(e)) || l.find(b => m?.role === 'admin' || (m?.brands || []).includes(b.id)) || l[0])?.id; };
/* ---------- علامة الصح ---------- */
const tp = t => `brands/${t.brand}/tasks/${t.id}`, doneOp = (t, res = '') => ({ patch: tp(t), data: { done: true, doneAt: Date.now(), res } }), openOp = t => ({ patch: tp(t), data: { done: false, doneAt: 0, res: '' } });
const finish = (t, res = '') => save([doneOp(t, res)], `${tr(t.title)}: ${RES[res][0]}`, [openOp(t)]);
/* اللي خلص وليه خطوة بعده بيتبعت على طول */
const onward = t => t.ask === 'edit' ? { kind: t.kind, to: [t.by], ask: 'review' } : t.next ? { kind: t.next } : null;
const pass = t => sendForm({ b: t.brand, title: t.title, link: t.link, g: t.g, card: t.card, from: t, ...onward(t) });
function tick(k) {
  const c = k.startsWith('c:') && find(k.slice(2)), t = !c && findT(k.slice(2));
  if (c) { if (c.stage ? !c.file : !c.text) { openCard(c); toast(c.stage ? 'فين الشغل؟ حط لينك الملف الأول، وبعدها علّم عليه.' : 'فين النص؟ اكتبه الأول، وبعدها علّم عليه.'); } else move(c, c.stage + 1); }
  else if (t) { if (t.done) save([openOp(t)], 'التاسك رجع مفتوح'); else if (t.ask === 'review') openTask(t); else if (onward(t)) pass(t); else finish(t); }
}

/* ---------- ابعت تاسك ---------- */
function sendForm(o = {}) {
  const bs = list(); if (!bs.length) return toast(admin() ? 'اعمل براند الأول.' : 'لسه مش على أي براند. قول للمدير يضيفك.');
  let b = o.b || o.pre || route().b || bs[0].id, own = !!o.title, dueOwn = false, want = o.to, askOwn = o.ask;
  const boss = () => !o.from && !o.card && (admin() || brands[b].team?.account === me.id), kd = () => KIND.find(x => x.k === $('sKind').value), team = () => brands[b].team || {};
  ask(o.from ? 'عاش! تبعته لمين بعدك؟' : 'ابعت تاسك', `<div class="g2"><label class="l">نوع الشغل<select class="in" id="sKind">${opt(KIND.map(x => [x.k, x.n]), o.kind || 'other')}</select></label><label class="l">البراند<select class="in" id="sBrand" ${o.b ? 'disabled' : ''}>${opt(bs.map(x => [x.id, x.name]), b)}</select></label>${lf('اسم التاسك', 'sTitle', `maxlength="120" required value="${esc(o.title)}"`, 'w')}<fieldset class="w" id="sTo"></fieldset><label class="l">المطلوب منه<select class="in" id="sAsk">${opt(['do', 'review', 'info'].map(k => [k, ASK[k][0]]))}</select></label>${lf('الميعاد', 'sDue', 'type="date"')}${lf('لينك الشغل (درايف)', 'sLink', `type="url" maxlength="1000" placeholder="https://" value="${esc(o.link)}"`, 'w')}<label class="l w">التفاصيل<textarea class="in" id="sNote" maxlength="3000" placeholder="كل اللي محتاج يعرفه"></textarea></label></div>`, 'ابعت', async () => {
    const title = $('sTitle').value.trim(), link = $('sLink').value.trim(), due = $('sDue').value, kind = $('sKind').value, a = $('sAsk').value, to = [...$('sTo').querySelectorAll('input:checked')].map(i => i.value), T = team(), g = o.g || o.card || uid('g'), now = Date.now();
    if (!title) return toast('التاسك من غير اسم؟ سمّيه الأول.'), false; if (!to.length) return toast('اختار هيروح لمين.'), false; if (link && !isUrl(link)) return toast('اللينك لازم يبدأ بـ https://'), false;
    const next = e => a !== 'do' ? '' : kind === 'copy' ? (e === T.design ? 'design' : e === T.video ? 'video' : 'copy') : ['ad', 'other'].includes(kind) ? '' : kind;
    return save([...to.map(e => ({ set: `brands/${b}/tasks/${uid('t')}`, data: { title, note: $('sNote').value.trim(), link, kind, ask: a, next: next(e), to: e, by: me.id, due, g, card: o.card || '', at: now, done: false, doneAt: 0, res: '' } })), ...(o.from ? [doneOp(o.from)] : [])], `اتبعت لـ ${to.map(nameOf).join(' و')}`);
  }, null, 'إلغاء', o.from ? '<button type="button" class="b" id="sOnly">خلّصته بس</button>' : '');
  const fill = () => {
    const k = kd(), roles = boss() && k.do ? [k.do] : k.to, T = team(), ppl = folks(b).sort((x, y) => (x.id === me.id) - (y.id === me.id) || x.name.localeCompare(y.name, 'ar')), auto = want || roles.flatMap(r => r === 'admin' ? members.filter(m => m.role === 'admin').map(m => m.id) : [T[r]]).filter(e => e && e !== me.id), miss = want ? [] : roles.filter(r => r !== 'admin' && !T[r]).map(r => ROLES.find(x => x[0] === r)[1]);
    $('sTo').innerHTML = `<b>لمين</b><div class="ppl">${ppl.map(m => `<label class="chk"><input type="checkbox" value="${esc(m.id)}" ${auto.includes(m.id) ? 'checked' : ''}>${av(m.id, 's')}<span>${esc(m.id === me.id ? 'أنا' : m.name)}<small>${txt(m.job || (m.role === 'admin' ? 'مدير' : ''))}</small></span></label>`).join('')}</div>${miss.length ? `<p class="mut sm">لسه مفيش ${esc(miss.join(' ولا '))} على البراند ده، اختار بنفسك.</p>` : ''}`;
    $('sAsk').value = askOwn || (boss() && k.do ? 'do' : k.ask); if (!own) $('sTitle').value = k.k === 'other' ? '' : k.n; if (!dueOwn) $('sDue').value = plus(today(), $('sAsk').value === 'do' ? 2 : 1);
  };
  fill(); $('sKind').onchange = () => { want = o.pre ? o.to : null; askOwn = null; fill(); }; $('sBrand').onchange = () => { b = $('sBrand').value; want = o.to; fill(); }; $('sTitle').oninput = () => own = !!$('sTitle').value; $('sDue').onchange = () => dueOwn = true;
  if ($('sOnly')) $('sOnly').onclick = async () => { if (await finish(o.from)) $('dlg').close(); };
}

/* ---------- التاسك من جوه ---------- */
let stopT = null;
function openTask(t) {
  const mine = t.to === me.id, b = brands[t.brand], c = t.card && cardsOf(t.brand).find(x => x.id === t.card), same = tasksIn(t.brand).filter(x => x.g === t.g && x.at === t.at && x.id !== t.id), drop = !t.done && (t.by === me.id || admin());
  const main = t.done ? (mine ? ['رجّعه مفتوح', () => save([openOp(t)], 'التاسك رجع مفتوح')] : ['تمام', () => true])
    : mine ? (t.ask === 'review' ? ['موافق', () => finish(t, 'ok')] : t.ask === 'info' ? ['شوفته', () => finish(t)] : onward(t) ? ['خلّصته، ابعته', () => { pass(t); }] : ['خلّصته', () => finish(t)])
    : drop ? ['احفظ الميعاد', () => save([{ patch: tp(t), data: { due: $('tDue').value } }], 'الميعاد اتغيّر')] : ['تمام', () => true];
  const extra = (mine && !t.done && t.ask === 'review' ? '<button type="button" class="b" id="tEdit">محتاج تعديل</button>' : '') + (mine && !t.done && t.ask === 'do' && !onward(t) ? '<button type="button" class="b" id="tPass">خلّصته وابعته لحد</button>' : '') + (drop ? '<button type="button" class="b g d" id="tDel">الغيه</button>' : '');
  ask(tr(t.title), `<div class="tinfo"><div class="acts">${stateTag({ t })}<span class="per">${dot(b.color)}${esc(b.name)}</span></div><p class="per">${av(t.by, 's')}${esc(nameOf(t.by))} <span class="mut">بعته لـ</span> ${av(t.to, 's')}${esc(nameOf(t.to))}</p>${same.length ? `<p class="mut sm">واتبعت كمان لـ ${same.map(x => `${esc(nameOf(x.to))} (${x.done ? RES[x.res || ''][0] : 'لسه'})`).join('، ')}</p>` : ''}
    ${!mine && drop ? lf('الميعاد', 'tDue', `type="date" value="${esc(t.due)}"`) : `<p class="${!t.done && t.due && t.due < today() ? 'bad' : ''}">الميعاد: ${near(t.due)}</p>`}${t.note ? `<p class="cm">${esc(t.note)}</p>` : ''}${isUrl(t.link) || c ? `<div class="acts">${isUrl(t.link) ? `<a class="b" href="${esc(t.link)}" target="_blank" rel="noopener noreferrer">${icon('link')}افتح الشغل</a>` : ''}${c ? `<button type="button" class="b" data-open="${at(c)}">${icon('board')}افتح الكارت</button>` : ''}</div>` : ''}
    <h3>الكلام على التاسك</h3><div class="cform"><textarea class="in" id="tText" maxlength="1500" aria-label="اكتب رد" placeholder="اكتب رد للتيم"></textarea><button type="button" class="b sq" id="tSend" aria-label="ابعت الرد">${icon('send')}</button></div><div class="log" id="tLog"></div></div>`, main[0], main[1], null, 'اقفل', extra);
  const say = x => ({ log: t.brand, data: { card: t.g, title: t.title, kind: 'comment', text: x } });
  stopT = db.col(`brands/${t.brand}/log`, l => { if ($('tLog')) $('tLog').innerHTML = l.filter(x => x.kind === 'comment').sort((x, y) => y.at - x.at).map(x => logRow(x)).join('') || '<p class="mut">مفيش ردود لسه. قول كلمتك.</p>'; }, fail, { where: ['card', t.g] });
  $('tSend').onclick = async () => { const x = $('tText').value.trim(); if (x && await save([say(x)]) && $('tText')) $('tText').value = ''; };
  if ($('tPass')) $('tPass').onclick = () => pass(t); if ($('tDel')) $('tDel').onclick = async () => { if (armed($('tDel'), 'متأكد؟ الغيه') && await save([{ del: tp(t) }], 'التاسك اتلغى')) $('dlg').close(); };
  if ($('tEdit')) $('tEdit').onclick = () => ask('إيه اللي يتعدل؟', `<p class="mut" style="margin-bottom:12px">هيرجع لـ ${esc(nameOf(t.by))}، ولما يخلص يتبعتلك تاني.</p><label class="l">التعديلات<textarea class="in" id="xText" maxlength="1500" required placeholder="اكتبها كلها مرة واحدة"></textarea></label>`, 'ابعت التعديلات', () => {
    const x = $('xText').value.trim(); if (!x) return toast('اكتب التعديلات.'), false;
    return save([doneOp(t, 'edit'), { set: `brands/${t.brand}/tasks/${uid('t')}`, data: { title: t.title, note: x, link: t.link || '', kind: t.kind, ask: 'edit', next: '', to: t.by, by: me.id, due: plus(today(), 1), g: t.g, card: t.card || '', at: Date.now(), done: false, doneAt: 0, res: '' } }, say(x)], `رجع لـ ${nameOf(t.by)} بالتعديلات`);
  });
}
/* براند أو شهر جديد: الكونتنت بيبدأ بالاستراتيجي والخطة */
const startTasks = (id, s, t, first) => !t?.content ? [] : [...(first ? [['strategy', 3]] : []), ['plan', 5]].map(([k, n]) => ({ set: `brands/${id}/tasks/${uid('t')}`, data: { title: KIND.find(x => x.k === k).a, note: '', link: '', kind: k, ask: 'do', next: k, to: t.content, by: me.id, due: plus(s, n), g: uid('g'), card: '', at: Date.now(), done: false, doneAt: 0, res: '' } }));
/* الدفعة كلها من النص للتنفيذ مرة واحدة */
function bulkGo() {
  const l = [...picked].map(find).filter(c => c && c.stage === 0 && can(c)), r = l.filter(c => c.text), miss = l.length - r.length; if (!r.length) return toast('اكتب نص الكروت الأول.');
  const p = r.map(c => ({ c, d: moveData(c, 1) })); save(p.flatMap(({ c, d }) => [{ patch: path(c), data: d }, logOp(c, 'move', ST[1].a, d.who || c.who)]), `${count(r.length, CARDS)} للتنفيذ${miss ? `، و${miss} لسه من غير نص` : ''}`, p.map(({ c, d }) => ({ patch: path(c), data: old(c, d) }))).then(k => { if (k) { picked.clear(); draw(); } });
}

/* ---------- الإعلانات: مكان الميديا باير ---------- */
const num = n => (+n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }), cpr = a => a.results > 0 && a.spent > 0 ? `${num(a.spent / a.results)} ${txt(a.cur)}` : '<span class="mut">لسه</span>';
const total = (l, k) => { const m = {}; l.forEach(a => { if (+a[k]) m[a.cur] = (m[a.cur] || 0) + +a[k]; }); return Object.entries(m).map(([c, n]) => `${num(n)} <small>${txt(c)}</small>`).join('، ') || '0'; };
const adPath = a => `brands/${a.brand}/ads/${a.id}`;
const adBtns = a => { const c = canAd(a.brand), x = (st, t, p) => `<button class="b ${p ? 'p' : ''}" data-adgo="${st}|${at(a)}">${t}</button>`; return !c ? '' : a.st === 0 ? x(1, 'ابعتها للاعتماد', 1) : a.st === 1 ? (admin() ? x(2, 'اعتمد', 1) + x(0, 'رجّعها') : '') : a.st === 2 ? x(3, 'اشتغلت', 1) : a.st === 3 ? x(4, 'وقفت') + x(5, 'خلصت') : a.st === 4 ? x(3, 'رجعت تشتغل') + x(5, 'خلصت') : ''; };
function adsV(l, one, b) {
  const live = l.filter(a => a.st > 1), add = b ? canAd(b) : list().some(x => canAd(x.id)); l.sort((x, y) => [3, 1, 2, 0, 4, 5].indexOf(x.st) - [3, 1, 2, 0, 4, 5].indexOf(y.st) || (y.start || '').localeCompare(x.start || ''));
  return `<div class="box kpi"><div><b>${l.filter(a => a.st === 3).length}</b><span>شغالة دلوقتي</span></div><div><b>${l.filter(a => a.st === 1).length}</b><span>مستنية الاعتماد</span></div><div><b>${total(live, 'budget')}</b><span>الميزانية المعتمدة</span></div><div><b>${total(live, 'spent')}</b><span>اتصرف</span></div></div>
  <section class="box"><div class="bh"><h2>الحملات</h2>${add ? `<button class="b p" data-act="newAd">${icon('plus')}حملة جديدة</button>` : ''}</div>${l.length ? `<div class="tt ad"><table><thead><tr><th></th><th>الحملة</th><th>الحالة</th>${one ? '' : '<th>البراند</th>'}<th>الميزانية</th><th>اتصرف</th><th>النتايج</th><th>تكلفة النتيجة</th><th>المدة</th><th></th></tr></thead><tbody>${l.map(a => `<tr><td>${dot(brands[a.brand].color)}</td><td><button class="o" data-ad="${at(a)}">${esc(a.name)}</button><small>${txt(a.platform)}، ${txt(a.goal)}</small></td><td><span class="tag" style="--c:var(--s${AD[a.st].c})">${AD[a.st].n}</span></td>${one ? '' : `<td class="hm">${esc(brands[a.brand].name)}</td>`}<td data-l="الميزانية">${num(a.budget)} ${txt(a.cur)}</td><td data-l="اتصرف" class="${+a.spent > +a.budget ? 'bad' : ''}">${num(a.spent)}${a.st > 2 && a.budget ? `<span class="sbar"><i style="width:${Math.min(100, a.spent / a.budget * 100)}%;background:var(--${+a.spent > +a.budget ? 'bad' : 'pri'})"></i></span>` : ''}</td><td data-l="النتايج">${num(a.results)}</td><td data-l="تكلفة النتيجة">${cpr(a)}</td><td data-l="المدة" class="${a.st === 3 && a.end && a.end < today() ? 'bad' : 'mut'}">${fmt(a.start) || '؟'} – ${fmt(a.end) || '؟'}</td><td class="act"><span class="acts">${adBtns(a)}</span></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">مفيش حملات لسه. الدنيا هادية.</p>'}</section><p class="mut sm" style="margin-top:12px">الحملة نفسها بتتشغّل من مدير الإعلانات. هنا الاعتماد والمتابعة، والأرقام بيكتبها الميديا باير.</p>`;
}
const adsPage = () => head('الإعلانات', 'كل الحملات قدامك في مكان واحد') + adsV(everyAd());
function adGo(a, st) {
  if (!canAd(a.brand) || (!admin() && a.st < 2 && st > 1)) return toast('الاعتماد عند المدير.'); if (st === 1 && !(+a.budget > 0 && a.start && a.end)) { editAd(a); return toast('كمّل الميزانية وتاريخ البداية والنهاية الأول.'); }
  save([{ patch: adPath(a), data: { st, at: Date.now(), ...(st === 3 ? { upd: today() } : {}) } }], `${a.name}: ${AD[st].n}`, [{ patch: adPath(a), data: { st: a.st, at: a.at || 0, upd: a.upd || '' } }]);
}
function editAd(a) {
  const mine = list().filter(b => canAd(b.id)), b = a?.brand || (canAd(route().b) ? route().b : mine[0]?.id); if (!b) return; const ok = canAd(b), lock = a && a.st > 1 && !admin(), dis = x => x ? 'disabled' : '', v = a || { cur: CUR[0], goal: ADG[0], platform: ADP[0], start: today(), end: plus(today(), 7) };
  ask(a ? (ok ? 'تعديل ' : '') + a.name : 'حملة جديدة', `<fieldset ${dis(!ok)}><div class="g2">${lf('اسم الحملة', 'aName', `maxlength="80" required value="${esc(v.name)}"`, 'w')}<label class="l">البراند<select class="in" id="aBrand" ${dis(a)}>${opt((a ? [brands[b]] : mine).map(x => [x.id, x.name]), b)}</select></label><label class="l">المنصة<select class="in" id="aPlat">${opt(ADP.map(x => [x, tr(x)]), v.platform)}</select></label><label class="l">الهدف<select class="in" id="aGoal">${opt(ADG.map(x => [x, tr(x)]), v.goal)}</select></label><label class="l">العملة<select class="in" id="aCur" ${dis(lock)}>${opt(CUR.map(x => [x, tr(x)]), v.cur)}</select></label>${lf('الميزانية كلها', 'aBud', `type="number" min="0" step="any" inputmode="decimal" value="${esc(v.budget || '')}" ${dis(lock)}`, 'w')}${lf('البداية', 'aStart', `type="date" value="${esc(v.start)}"`)}${lf('النهاية', 'aEnd', `type="date" value="${esc(v.end)}"`)}${a && a.st > 1 ? lf('اتصرف لحد دلوقتي', 'aSpent', `type="number" min="0" step="any" inputmode="decimal" value="${esc(v.spent || '')}"`) + lf('عدد النتايج', 'aRes', `type="number" min="0" step="1" inputmode="numeric" value="${esc(v.results || '')}"`) : ''}${lf('لينك التصميم أو الفيديو', 'aLink', `type="url" maxlength="1000" placeholder="https://" value="${esc(v.link)}"`, 'w')}<label class="l w">الجمهور<textarea class="in" id="aAud" maxlength="1500" placeholder="المكان والسن والاهتمامات">${esc(v.audience)}</textarea></label><label class="l w">ملاحظات<textarea class="in" id="aNote" maxlength="1500">${esc(v.notes)}</textarea></label></div></fieldset>${lock ? '<p class="note" style="margin-top:14px">الميزانية اتعتمدت، والمدير بس يغيّرها.</p>' : ''}${a && isUrl(a.link) ? `<div class="acts" style="margin-top:14px"><a class="b" href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">${icon('link')}افتح التصميم</a></div>` : ''}`, ok ? (a ? 'حفظ' : 'ضيف الحملة') : 'تمام', async () => {
    if (!ok) return true; const n = i => Math.max(0, +$(i)?.value || 0), link = $('aLink').value.trim(), start = $('aStart').value, end = $('aEnd').value, name = $('aName').value.trim(); if (!name) return toast('اكتب اسم الحملة.'), false; if (link && !isUrl(link)) return toast('اللينك لازم يبدأ بـ https://'), false; if (start && end && end < start) return toast('النهاية قبل البداية.'), false;
    const d = { name, platform: $('aPlat').value, goal: $('aGoal').value, start, end, audience: $('aAud').value.trim(), link, notes: $('aNote').value.trim(), ...(lock ? {} : { budget: n('aBud'), cur: $('aCur').value }), ...($('aSpent') ? { spent: n('aSpent'), results: Math.round(n('aRes')), upd: today() } : {}) };
    return save([a ? { patch: adPath(a), data: d } : { set: `brands/${$('aBrand').value}/ads/${uid('a')}`, data: { spent: 0, results: 0, upd: '', st: 0, by: me.id, at: Date.now(), ...d } }], a ? 'اتحفظ' : 'الحملة اتضافت');
  }, null, 'اقفل', a && ok && (admin() || a.st < 2) ? '<button type="button" class="b g d" id="aDel">امسح</button>' : '');
  if ($('aDel')) $('aDel').onclick = async () => { if (armed($('aDel'), 'متأكد؟ امسح') && await save([{ del: adPath(a) }], 'الحملة اتمسحت')) $('dlg').close(); };
}

/* ---------- الحسابات والتجديد: المدير بس ---------- */
const paid = x => (x?.pays || []).reduce((a, p) => a + (+p.n || 0), 0), owed = x => Math.max(0, Math.round(((+x?.total || 0) - paid(x)) * 100) / 100);
const renew = b => okDate(lastMonth(b)) ? plus(lastMonth(b), 30) : '', bill = (b, m) => money.find(x => x.brand === b && x.month === m);
/* نفس القاعدة موجودة في reminder/daily-email.gs */
const moneyNeed = () => [...list().filter(b => renew(b) && renew(b) <= plus(today(), 5)).map(b => ({ m: 1, b: b.id, n: 'تجديد الشهر', w: 'كلّم العميل', d: renew(b) })), ...money.filter(x => brands[x.brand] && owed(x) > 0 && okDate(x.due) && x.due <= plus(today(), 3)).map(x => ({ m: 1, b: x.brand, n: 'دفعة من العميل', w: 'تابع الدفع', d: x.due }))];
function moneyPage() {
  const t = today(), cash = money.flatMap(x => (x.pays || []).filter(p => String(p.d).slice(0, 7) === t.slice(0, 7)).map(p => ({ cur: x.cur, n: p.n }))), open = money.filter(x => brands[x.brand] && owed(x) > 0).map(x => ({ ...x, left: owed(x) })), late = open.filter(x => okDate(x.due) && x.due < t), soon = list().filter(b => renew(b) && renew(b) <= plus(t, 7));
  const row = (b, m, x, now) => `<tr><td>${dot(b.color)}</td><td><b>${esc(b.name)}</b><small>شهر ${fmt(m)}${b.archived ? '، في الأرشيف' : ''}</small></td><td data-l="المبلغ">${x ? `${num(x.total)} ${txt(x.cur)}` : '<span class="mut">لسه ما اتحددش</span>'}</td><td data-l="اتدفع">${x ? num(paid(x)) : '0'}</td><td data-l="الباقي">${!x ? '<span class="mut">؟</span>' : owed(x) ? `<b class="${okDate(x.due) && x.due < t ? 'bad' : ''}">${num(owed(x))}</b>${okDate(x.due) ? ` <span class="mut">${near(x.due)}</span>` : ''}` : '<span class="ok">خالص</span>'}</td><td data-l="التجديد">${now ? `<span class="${renew(b) < t ? 'bad' : renew(b) <= plus(t, 7) ? '' : 'mut'}">${near(renew(b))}</span>` : '<span class="mut">فات</span>'}</td><td class="act"><span class="acts"><button class="b ${x ? '' : 'p'}" data-pay="${esc(b.id)}|${esc(m)}">${x ? 'سجّل دفعة' : 'حدد المبلغ'}</button>${now ? `<button class="b sq" data-renew="${esc(b.id)}" title="انسخ رسالة التجديد" aria-label="انسخ رسالة تجديد ${esc(b.name)}">${icon('copy')}</button>` : ''}</span></td></tr>`;
  const table = r => `<div class="tt ad mon"><table><thead><tr><th></th><th>البراند</th><th>المبلغ</th><th>اتدفع</th><th>الباقي</th><th>التجديد</th><th></th></tr></thead><tbody>${r}</tbody></table></div>`;
  const cur = list().filter(b => lastMonth(b)).sort((a, b) => renew(a).localeCompare(renew(b))), past = Object.values(brands).flatMap(b => [...(b.months || [])].filter(m => b.archived || m !== lastMonth(b)).map(m => ({ b, m, x: bill(b.id, m) }))).filter(o => o.x).sort((a, b) => (owed(b.x) > 0) - (owed(a.x) > 0) || b.m.localeCompare(a.m)).slice(0, 40);
  return head('الحسابات', 'المدير بس بيشوف الصفحة دي') + `<div class="box kpi"><div><b>${total(cash, 'n')}</b><span>اتحصّل الشهر ده</span></div><div><b>${total(open, 'left')}</b><span>باقي عند العملاء</span></div><div class="${late.length ? 'bad' : ''}"><b>${late.length}</b><span>دفعات متأخرة</span></div><div><b>${soon.length}</b><span>تجديد خلال أسبوع</span></div></div><div class="stack"><section class="box"><div class="bh"><h2>الشهر الحالي لكل براند</h2></div>${cur.length ? table(cur.map(b => row(b, lastMonth(b), bill(b.id, lastMonth(b)), 1)).join('')) : '<p class="empty">أول براند تعمله هيبان هنا.</p>'}</section>${past.length ? `<section class="box"><div class="bh"><h2>شهور فاتت</h2></div>${table(past.map(o => row(o.b, o.m, o.x)).join(''))}</section>` : ''}</div>`;
}
function payForm(b, m) {
  if (!b || !admin()) return; const x = bill(b.id, m) || { total: '', cur: CUR[0], due: m, pays: [], note: '' }; const pays = [...(x.pays || [])];
  ask('حساب ' + b.name, `<p class="mut sm" style="margin:-10px 0 14px">شهر ${fmt(m)}</p><div class="g2">${lf('المبلغ المتفق عليه', 'pTotal', `type="number" min="0" step="any" inputmode="decimal" required value="${esc(x.total)}"`)}<label class="l">العملة<select class="in" id="pCur">${opt(CUR.map(c => [c, tr(c)]), x.cur)}</select></label>${lf('ميعاد باقي المبلغ', 'pDue', `type="date" value="${esc(x.due)}"`, 'w')}<div class="w" id="pList"></div>${lf('دفعة جديدة', 'pNew', 'type="number" min="0" step="any" inputmode="decimal" placeholder="المبلغ"')}${lf('وصلت يوم', 'pDay', `type="date" value="${today()}"`)}<label class="l w">ملاحظة<textarea class="in" id="pNote" maxlength="500">${esc(x.note)}</textarea></label></div><p class="note" style="margin-top:14px">سجّل المبالغ والمواعيد بس. متكتبش أرقام حسابات أو محافظ.</p>`, 'حفظ', () => {
    const n = +$('pNew').value || 0, d = $('pDay').value, tot = Math.max(0, +$('pTotal').value || 0); if (n > 0 && !okDate(d)) return toast('الدفعة وصلت يوم إيه؟'), false; const all = [...pays, ...(n > 0 ? [{ n, d }] : [])].sort((p, q) => p.d.localeCompare(q.d));
    if (all.reduce((a, p) => a + p.n, 0) > tot) return toast('المدفوع أكبر من المبلغ المتفق عليه. راجع الأرقام.'), false;
    return save([{ set: `money/${b.id}_${m}`, data: { brand: b.id, month: m, total: tot, cur: $('pCur').value, due: $('pDue').value, pays: all, note: $('pNote').value.trim() } }], 'الحساب اتحفظ');
  });
  const show = () => { $('pList').innerHTML = pays.length ? `<b class="sm">الدفعات</b>${pays.map((p, i) => `<div class="lrow pay"><span>${num(p.n)} <span class="mut">${fmt(p.d)}</span></span><button type="button" class="b g d sq" data-i="${i}" aria-label="شيل دفعة ${num(p.n)}">${icon('x')}</button></div>`).join('')}` : '<p class="mut sm">لسه مفيش دفعات.</p>'; $('pList').querySelectorAll('[data-i]').forEach(k => k.onclick = e => { e.stopPropagation(); pays.splice(+k.dataset.i, 1); show(); }); }; show();
}
/* رسالة للعميل: عربي ورسمية، والمدير بيبعتها بنفسه */
const renewMsg = b => { const x = bill(b.id, lastMonth(b)), d = s => fmt(s, { day: 'numeric', month: 'long' }, 'ar-EG-u-nu-latn'); return ar(`أهلًا بيكم، شهر ${b.name} بيكمل يوم ${d(renew(b))}.\nتحبوا نجهز خطة الشهر الجاي من دلوقتي، عشان النشر يكمل من غير توقف؟${owed(x) ? `\n\nوللتذكير، باقي من حساب الشهر الحالي ${num(owed(x))} ${x.cur}${okDate(x.due) ? `، وميعادها ${d(x.due)}` : ''}.` : ''}`); };

/* ---------- تقرير الشهر للعميل: عربي دايمًا، وبيتحفظ PDF من نافذة الطباعة ---------- */
const repOf = (b, m) => (data[b]?.reports || []).find(x => x.id === m) || {};
const repAds = b => { const a = flt.month, z = plus(a, 29); return adsIn(b.id).filter(x => x.st > 2 && okDate(x.start) && x.start <= z && (x.end || '9') >= a).sort((p, q) => p.start.localeCompare(q.start)); };
function reportV(b, cs) {
  if (!flt.month) return '<p class="empty">التقرير بيبدأ بعد أول شهر.</p>'; const months = [...(b.months || [])].sort(), done = cs.filter(c => c.stage === 5), miss = done.filter(c => !isUrl(c.post)).length, r = repOf(b.id, flt.month), tips = [cs.length > done.length ? `${count(cs.length - done.length, CARDS)} لسه ما اتنشرش، فمش هيظهر في التقرير.` : '', miss ? `${count(miss, CARDS)} ناقص لينك البوست.` : '', !r.sum ? 'لسه ناقص ملخص الشهر.' : '', !Object.keys(r.nums || {}).length ? 'لسه ناقص أرقام الصفحات.' : ''].filter(Boolean);
  return `<div class="flt">${months.length > 1 ? `<select class="in" id="f_month" aria-label="الشهر">${opt(months.map(m => [m, 'شهر ' + fmt(m)]), flt.month)}</select>` : ''}<button class="b" data-act="editRep">اكتب الملخص والأرقام</button><button class="b p" data-act="print">${icon('down')}نزّل PDF</button></div>${isIOS && inApp() ? '<p class="mut sm" style="margin-bottom:12px">لو شاشة الطباعة ما فتحتش هنا، افتح السيستم من Safari ونزّله من هناك.</p>' : ''}${tips.length ? `<div class="note" style="margin-bottom:16px"><b>قبل ما تبعته للعميل:</b><ul class="tips">${tips.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}${sheet(b, done, r)}`;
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
  const m = flt.month, r = repOf(b.id, m), prev = [...(b.months || [])].sort().filter(x => x < m).at(-1), last = prev ? repOf(b.id, prev).nums || {} : {}, v = (k, i) => r.nums?.[k]?.[i] ?? (i ? last[k]?.[0] ?? '' : ''), inp = (k, n, i) => `<input class="in" type="number" min="0" step="any" inputmode="decimal" id="r${i}_${k}" value="${esc(v(k, i))}" aria-label="${txt(n)}، ${i ? 'اللي قبله' : 'الشهر ده'}">`;
  ask('تقرير ' + b.name, `<div class="tinfo"><p class="mut sm" style="margin-top:-10px">العميل هيقرا الكلام ده، فخليه واضح ورسمي. الرقم اللي تسيبه فاضي مش هيظهر.</p><label class="l">ملخص الشهر<textarea class="in" id="rSum" maxlength="3000">${esc(r.sum)}</textarea></label><div class="rn"><b>أرقام الصفحات</b><span class="mut sm">الشهر ده</span><span class="mut sm">اللي قبله</span>${REP.map(([k, n]) => `<span>${txt(n)}</span>${inp(k, n, 0)}${inp(k, n, 1)}`).join('')}</div><label class="l">الشهر الجاي<textarea class="in" id="rNext" maxlength="3000">${esc(r.next)}</textarea></label></div>`, 'حفظ', () => {
    const nums = {}; REP.forEach(([k]) => { const a = $('r0_' + k).value, z = $('r1_' + k).value; if (a !== '') nums[k] = [+a, z === '' ? null : +z]; });
    return save([{ set: `brands/${b.id}/reports/${m}`, data: { sum: $('rSum').value.trim(), next: $('rNext').value.trim(), nums, by: me.id, at: Date.now() } }], 'التقرير اتحفظ');
  });
}
function printRep() { const t = document.title, b = brands[route().b]; document.title = ar(`تقرير ${b.name} ${flt.month}`); addEventListener('afterprint', () => { document.title = t; }, { once: true }); window.print(); }

/* ---------- تثبيت السيستم على الجهاز ---------- */
const inApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const appRow = () => inApp() ? '' : `<div class="r"><span class="m"><b>السيستم على موبايلك</b><small>${window.flowApp ? 'أيقونة على الشاشة تفتحه على طول' : isIOS ? 'من Safari دوس «مشاركة»، وبعدها «إضافة إلى الشاشة الرئيسية»' : 'من قايمة المتصفح اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»'}</small></span>${window.flowApp ? `<button class="b" data-act="install">${icon('down')}ثبّته</button>` : ''}</div>`;

/* ---------- الهيكل ---------- */
const route = () => { const [p, b, v] = location.hash.slice(1).split('/'); if (p === 'b' && brands[b] && !brands[b].archived) return { p: 'brand', b, v: ['board', 'table', 'tasks', 'cal', 'ads', 'info', ...(canRep(b) ? ['report'] : [])].includes(v) ? v : 'board' }; if (p === 'tasks') return { p, v: ['out', 'done', 'team'].includes(b) ? b : '' }; return { p: (['team', 'money'].includes(p) && !admin()) || (p === 'ads' && !seesAds()) ? 'home' : { ads: 1, brands: 1, cal: 1, team: 1, money: 1, settings: 1 }[p] ? p : 'home' }; };
function draw() {
  if (!me) return; const fresh = $('app').hidden; $('login').hidden = true; Scene.show(); $('app').hidden = false; $('demoTag').hidden = !db.demo; since ||= Date.now(); drawBell();
  const r = route(), n = tasks(me.id).length, a = document.activeElement, ds = a?.dataset || {}, key = ['tick', 'task', 'ad', 'adgo', 'open', 'go', 'back', 'lane', 'step', 'pick', 'sort'].find(k => ds[k] != null), val = key && ds[key], fid = $('page').contains(a) && a.id;
  const sc = $('board')?.scrollLeft, nav = (h, i, t, on, x = '') => `<a href="#${h}" ${on ? 'aria-current="page"' : ''}>${icon(i)}<span>${t}</span>${x}</a>`, bub = n ? `<span class="n">${n}</span>` : '';
  $('side').innerHTML = `<div class="logo"><img src="logo.webp" alt="Random" width="520" height="344" style="height:auto">فلو</div>${nav('home', 'home', 'الرئيسية', r.p === 'home')}${nav('tasks', 'tasks', 'المهام', r.p === 'tasks', bub)}${nav('cal', 'cal', 'الكاليندر', r.p === 'cal')}${nav('brands', 'brands', 'البراندات', r.p === 'brands')}${seesAds() ? nav('ads', 'ads', 'الإعلانات', r.p === 'ads') : ''}${admin() ? nav('money', 'money', 'الحسابات', r.p === 'money') + nav('team', 'team', 'التيم', r.p === 'team') : ''}${nav('settings', 'gear', 'الإعدادات', r.p === 'settings')}
  ${list().length ? '<h3>براندات</h3>' : ''}${list().map(b => { const l = monthCards(b).filter(late).length; return `<a href="#b/${esc(b.id)}" ${r.b === b.id ? 'aria-current="page"' : ''}>${dot(b.color)}<span>${esc(b.name)}</span>${l ? `<span class="n" title="متأخر">${l}</span>` : ''}</a>`; }).join('')}
  <div class="me"><button class="fb" data-act="face" aria-label="غيّر شكلك" title="غيّر شكلك">${av(me.id)}</button><div><b>${esc(me.name)}</b><small>${txt(me.job || (admin() ? 'مدير' : 'عضو تيم'))}</small></div><button class="sbtn" id="out" aria-label="خروج" title="خروج">${icon('out')}</button></div>`;
  $('bot').innerHTML = nav('home', 'home', 'الرئيسية', r.p === 'home') + nav('tasks', 'tasks', 'المهام', r.p === 'tasks', bub) + nav('brands', 'brands', 'البراندات', r.p === 'brands' || r.b) + (!admin() && list().some(b => canAd(b.id)) ? nav('ads', 'ads', 'الإعلانات', r.p === 'ads') : nav('cal', 'cal', 'الكاليندر', r.p === 'cal')) + nav('settings', 'gear', 'الإعدادات', r.p === 'settings' || r.p === 'team' || r.p === 'money');
  $('app').dataset.p = r.p; $('page').innerHTML = { home, tasks: tasksPage, brands: brandsPage, cal: calPage, ads: adsPage, money: moneyPage, team, settings, brand }[r.p](r); Scene.buttons();
  const rk = r.p + r.b + r.v; if (rk !== lastRoute || fresh) { lastRoute = rk; const p = $('page'); p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); clearTimeout(p.t); p.t = setTimeout(() => p.classList.remove('enter'), 800); }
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
  const logs = list().flatMap(b => data[b.id]?.log || []).sort((a, b) => b.at - a.at).slice(0, 7), flow = ST.slice(0, 5).map((s, i) => { const x = all.filter(c => c.stage === i); return { s, i, n: x.length, d: Math.max(0, ...x.map(stuck)) }; }), top = Math.max(1, ...flow.map(x => x.n)), load = members.map(m => ({ m, cs: tasks(m.id) })).filter(x => x.cs.length).sort((a, b) => b.cs.length - a.cs.length), max = Math.max(1, ...load.map(x => x.cs.length));
  return head(`<div class="hi"><button class="fb" data-act="face" aria-label="غيّر شكلك" title="غيّر شكلك">${av(me.id, 'l')}</button><h1>${h < 5 ? 'السهرة صباحي' : h < 12 ? 'صباح الفل' : h < 18 ? 'نهارك فل' : 'مساء الروقان'} يا ${esc(me.name)}</h1></div>`, new Date().toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }), list().length ? sendBtn + (admin() ? `<button class="b" data-act="newBrand">${icon('plus')}براند جديد</button>` : '') : admin() ? `<button class="b p" data-act="newBrand">${icon('plus')}براند جديد</button>` : '') +
  (facesIn && !faces[me.id] ? `<div class="box nudge">${['cat', 'bot', 'ghost', 'frog'].map(k => avOf('', '', k)).join('')}<span><b>لسه من غير شكل؟</b> ارفع صورتك أو اختار شخصية.</span><button class="b p" data-act="face">اختار شكلك</button></div>` : '') + `<div class="box kpi"><div><b>${mine.length}</b><span>مستنيك</span></div><div><b>${all.filter(c => c.stage === 3).length}</b><span>عند العملاء</span></div><div class="${all.some(late) ? 'bad' : ''}"><b>${all.filter(late).length}</b><span>متأخر</span></div><div><b>${all.filter(c => c.stage === 5).length}</b><span>اتنشر من ${all.length}</span></div></div>
  <div class="cols"><div class="stack"><section class="box"><div class="bh"><h2>مستنيك</h2>${mine.length > 6 ? '<a href="#tasks">شوف الكل</a>' : ''}</div>${mine.slice(0, 6).map(taskRow).join('') || '<p class="empty">عاش، قفلت كله. مفيش حاجة مستنياك.</p>'}</section>
  <section class="box"><div class="bh"><h2>الشغل معلّق فين</h2></div><div class="where">${flow.map(x => `<div class="${x.n === top ? 'hot' : ''}"><b>${x.n}</b><i style="height:${Math.max(4, x.n / top * 100)}%"></i><span>${x.s.n}${x.d > 2 ? `<small class="bad">أقدمهم من ${count(x.d, DAYS)}</small>` : ''}</span></div>`).join('')}</div></section>
  <section class="box"><div class="bh"><h2>البراندات ماشية إزاي</h2></div>${list().map(brandRow).join('') || `<p class="empty">${admin() ? 'لسه مفيش براندات. يلا، أول «براند جديد» عليك.' : 'لسه مش على أي براند. قول للمدير يضيفك.'}</p>`}</section></div>
  <div class="stack"><section class="box"><div class="bh"><h2>نازل الأسبوع ده</h2><a href="#cal">الكاليندر</a></div>${soon.slice(0, 5).map(c => `<button class="r" data-open="${at(c)}">${dot(brands[c.brand].color)}<span class="m"><b>${txt(c.title)}</b><small>${esc(brands[c.brand].name)}، ${near(c.pub)}</small></span>${tag(c.stage)}</button>`).join('') || '<p class="empty">السبع أيام الجاية فاضية من النشر.</p>'}</section>
  ${admin() && load.length ? `<section class="box"><div class="bh"><h2>مين شغال على إيه</h2><a href="#tasks/team">كل الجداول</a></div>${load.map(({ m, cs }) => `<div class="r rr"><button data-tasks="${esc(m.id)}">${av(m.id)}<span class="load"><b style="font-weight:600">${esc(m.name)}</b><span class="mut sm">${count(cs.length, TASKN)}</span><span class="sbar"><i style="width:${cs.length / max * 100}%;background:var(--pri)"></i></span></span></button>${remBtn(m)}</div>`).join('')}</section>` : ''}
  <section class="box"><div class="bh"><h2>إيه الأخبار</h2></div>${logs.length ? `<div class="log" style="padding:4px 18px 18px">${logs.map(l => logRow(l, 1)).join('')}</div>` : '<p class="empty">أول حركة على الكروت هتبان هنا.</p>'}</section></div></div>`;
}
/* ---------- رسالة العميل: التيم بيبعتها بنفسه على الجروب ---------- */
const clientMsg = b => { const l = cardsOf(b.id).filter(c => c.month === flt.month && c.stage === 3).sort((x, y) => (x.pub || '').localeCompare(y.pub || '')); copy(ar(`أهلًا بيكم، ده المحتوى الجاهز للمراجعة لـ ${b.name}:\n\n${l.map((c, i) => `${i + 1}. ${c.title}${c.product ? `، ${c.product}` : ''}، ميعاد النشر ${fmt(c.pub, undefined, 'ar-EG-u-nu-latn')}\n${c.file || '(ناقص لينك الملف)'}`).join('\n\n')}\n\nمحتاجين موافقتكم أو كل التعديلات في رسالة واحدة خلال 48 ساعة.`), l.some(c => !c.file) ? 'الرسالة اتنسخت، بس فيه كروت ناقصها لينك.' : 'الرسالة اتنسخت. ابعتها على جروب العميل.'); };
const gid = u => /^https:\/\/drive\.google\.com\//.test(u || '') && (u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/) || [])[1];
const preview = u => gid(u) ? `<iframe class="view" src="https://drive.google.com/file/d/${gid(u)}/preview" loading="lazy" title="معاينة الملف" allow="autoplay; fullscreen" referrerpolicy="no-referrer"></iframe>` : isUrl(u) && /\.(png|jpe?g|webp|gif)(\?|$)/i.test(u) ? `<img class="view" src="${esc(u)}" alt="معاينة الملف" loading="lazy" referrerpolicy="no-referrer">` : '';
const logRow = (l, full) => {
  const t = txt(l.title), b = full ? `، ${esc(brands[l.brand]?.name)}` : '', line = l.kind === 'comment' ? (full ? t + b : '') : l.kind === 'assign' ? `${full ? t + ' ' : ''}اتوزع على ${esc(nameOf(l.to))}${b}` : `${full ? t + ' بقى في' : 'نقله إلى'} «${txt(l.text)}»${b}`;
  return `<div>${av(l.by, 's')}<div style="flex:1"><small><b>${esc(nameOf(l.by))}</b>، ${ago(l.at)}</small>${l.kind === 'comment' ? `<p class="cm">${esc(l.text)}</p>` : ''}${line ? `<p class="sm">${line}</p>` : ''}</div></div>`;
};
function brandsPage() {
  const arc = admin() ? Object.values(brands).filter(b => b.archived) : [];
  return head('البراندات', count(list().length, ['براند واحد', 'براندين', 'براندات']) + ' شغالة', admin() ? `<button class="b p" data-act="newBrand">${icon('plus')}براند جديد</button>` : '') + `<div class="stack"><section class="box">${list().map(brandRow).join('') || '<p class="empty" style="border:0">لسه مفيش براندات.</p>'}</section>${arc.length ? `<section class="box"><div class="bh"><h2>الأرشيف</h2></div>${arc.map(b => `<div class="r">${dot(b.color)}<span class="m"><b>${esc(b.name)}</b></span><button class="b" data-restore="${esc(b.id)}">رجّعه</button></div>`).join('')}</section>` : ''}</div>`;
}
function team() {
  return head('التيم', 'اللي مش في القايمة دي، السيستم مش هيفتحله', `<button class="b p" data-act="newMem">${icon('plus')}ضيف عضو</button>`) + `<section class="box">${[...members].sort((a, b) => a.name.localeCompare(b.name, 'ar')).map((m, i) => `<div class="r mrow" ${i ? '' : 'style="border:0"'}>${av(m.id)}<span class="m"><b>${esc(m.name)}</b><small>${txt(m.job || (m.role === 'admin' ? 'مدير' : 'عضو تيم'))}، ${m.role === 'admin' ? 'كل البراندات' : esc((m.brands || []).map(b => brands[b]?.name).filter(Boolean).join('، ')) || 'من غير براندات'}</small><small class="ltr" style="text-align:start">${esc(m.id)}</small></span><span class="acts">${remBtn(m)}${m.id === me.id ? '' : `<button class="b sq" data-invite="${esc(m.id)}" aria-label="انسخ دعوة ${esc(m.name)}" title="انسخ رسالة الدعوة">${icon('copy')}</button>`}<button class="b" data-mem="${esc(m.id)}">تعديل</button></span></div>`).join('')}</section>`;
}
function settings() {
  let th = '', mo = ''; try { th = localStorage.getItem('flow-theme') || ''; mo = localStorage.getItem('flow-motion') || ''; } catch { }
  return head('الإعدادات', esc(db.demo ? 'نسخة تجربة' : me.id)) + `<div class="stack" style="max-width:760px"><section class="box"><div class="r" style="border:0">${av(me.id, 'l')}<span class="m"><b>شكلك</b><small>صورتك، أو شخصية كرتونية</small></span><button class="b" data-act="face">غيّره</button></div><div class="r"><span class="m"><b>اللغة</b><small>كلام السيستم بس، وشغلك بيفضل زي ما اتكتب</small></span><select class="in" id="lang" style="width:auto" aria-label="اللغة">${opt(LANGS, LANG)}</select></div><div class="r"><span class="m"><b>شكل السيستم</b><small>على الجهاز ده بس</small></span><select class="in" id="theme" style="width:auto" aria-label="شكل السيستم">${opt([['', 'غامق'], ['light', 'فاتح'], ['auto', 'زي الجهاز']], th)}</select></div><div class="r"><span class="m"><b>الحركة</b><small>الأشكال العايمة وحركة الصفحات</small></span><select class="in" id="motion" style="width:auto" aria-label="الحركة">${opt([['', 'زي الجهاز'], ['on', 'شغالة'], ['off', 'واقفة']], mo)}</select></div><div class="r"><span class="m"><b>موسيقى الافتتاح</b><small>${Scene.song() === 'mine' ? 'أول 45 ثانية من ملفك. بيتحفظ على الجهاز ده بس' : 'مرة أول ما السيستم يفتح'}</small></span>${Scene.song() === 'mine' ? `<label class="b up">اختار الملف<input type="file" id="tune" accept="audio/*"></label>` : ''}<button class="b sq" data-music></button><select class="in" id="music" style="width:auto" aria-label="موسيقى الافتتاح">${opt([['', 'لحن راندوم'], ['mine', 'من جهازك'], ['off', 'مقفولة']], Scene.song())}</select></div><div class="r pc"><span class="m"><b>شكل الماوس</b><small>يد راندوم، أو بتاع الجهاز</small></span><select class="in" id="cursor" style="width:auto" aria-label="شكل الماوس">${opt([['', 'يد راندوم'], ['off', 'بتاع الجهاز']], document.documentElement.dataset.cursor === 'off' ? 'off' : '')}</select></div>
  ${appRow()}${db.demo ? '' : `<div class="r"><span class="m"><b>الباسورد</b><small>هيوصلك لينك على الإيميل تعمل منه باسورد جديد</small></span><button class="b" data-act="reset">ابعت اللينك</button></div>`}
  ${seesAds() ? `<a class="r" href="#ads"><span class="m"><b>الإعلانات</b><small>حملات كل البراندات وميزانياتها</small></span>${icon('next')}</a>` : ''}${admin() ? `<a class="r" href="#money"><span class="m"><b>الحسابات والتجديد</b><small>مين دفع ومين باقي عليه، ومواعيد الشهر الجاي</small></span>${icon('next')}</a><a class="r" href="#team"><span class="m"><b>التيم</b><small>ضيف عضو، أو غيّر البراندات اللي يشوفها</small></span>${icon('next')}</a><div class="r"><span class="m"><b>نسخة احتياطية</b><small>ملف فيه البراندات والكروت والتيم والإعلانات والحسابات والتقارير وآخر التاسكات، من غير الكومنتات.</small></span><button class="b" data-act="backup">${icon('down')}نزّل</button></div>` : ''}
  ${db.demo ? '<div class="r"><span class="m"><b>بيانات التجربة</b><small>يرجّع الأمثلة زي الأول</small></span><button class="b" data-act="resetDemo">ابدأ من الأول</button></div>' : ''}<div class="r"><span class="m"><b>خروج</b><small>${esc(me.name)}</small></span><button class="b" data-act="out">${icon('out')}اخرج</button></div></section></div>`;
}
function brand({ b: id, v }) {
  const b = brands[id], months = [...(b.months || [])].sort();
  if (lastBrand !== id) { lastBrand = id; flt = { month: months.at(-1) || '', batch: '', type: '', who: '' }; lane = -1; picked.clear(); }
  if (!months.includes(flt.month)) flt.month = months.at(-1) || '';
  const cs = cardsOf(id).filter(c => c.month === flt.month), steps = (data[id]?.steps || []).filter(s => s.month === flt.month).sort((x, y) => x.end.localeCompare(y.end)), next = steps.find(s => !s.done);
  if (lane < 0 && cs.length) lane = Math.max(0, ST.findIndex((_, i) => cs.some(c => c.stage === i)));
  const l = cs.filter(c => (!flt.batch || c.batch == flt.batch) && (!flt.type || c.type === flt.type) && (!flt.who || c.who === flt.who)), uniq = k => [...new Set(cs.map(c => c[k]).filter(Boolean))], sel = (k, t, o) => `<select class="in" id="f_${k}" aria-label="${t}">${opt(o, flt[k])}</select>`, atClient = cs.filter(c => c.stage === 3).length;
  const h = head(`<div class="bn"><span class="bl" style="background:${C(b.color)}">${esc([...b.name][0])}</span><div><h1>${esc(b.name)}</h1><p>${next ? `الخطوة الحالية: ${txt(next.title)}، لحد ${fmt(next.end)}` : 'خطوات الشهر خلصت'}</p></div></div>`, '', `${admin() && atClient ? `<button class="b" data-act="clientMsg">${icon('copy')}رسالة العميل (${atClient})</button>` : ''}${v === 'tasks' ? sendBtn : v === 'ads' || v === 'report' ? '' : `<button class="b p" data-act="newCard">${icon('plus')}كارت جديد</button>`}`);
  const tabs = `<nav class="tabs" aria-label="أجزاء البراند">${[['board', 'board', 'المراحل'], ['table', 'table', 'الجدول'], ['tasks', 'tasks', 'التاسكات'], ['cal', 'cal', 'الكاليندر'], ['ads', 'ads', 'الإعلانات'], ['info', 'info', 'البراند والخطة'], ...(canRep(id) ? [['report', 'doc', 'التقرير']] : [])].map(([k, i, t]) => `<a href="#b/${esc(id)}/${k}" ${v === k ? 'aria-current="page"' : ''}>${icon(i)}${t}</a>`).join('')}</nav>`;
  const bar = ['info', 'tasks', 'ads', 'report'].includes(v) ? '' : `<div class="flt">${months.length > 1 ? sel('month', 'الشهر', months.map(m => [m, 'شهر ' + fmt(m)])) : ''}${sel('batch', 'الدفعة', [['', 'الدفعتين'], ['1', 'الدفعة الأولى'], ['2', 'الدفعة التانية']])}${sel('type', 'النوع', [['', 'كل الأنواع'], ...uniq('type').map(x => [x, tr(x)])])}${sel('who', 'المسؤول', [['', 'كل التيم'], ...uniq('who').map(x => [x, nameOf(x)])])}${v === 'table' ? `<button class="b sp" data-act="csv">${icon('down')}نزّل إكسيل</button>` : ''}</div>`;
  return h + tabs + bar + { board: boardV, table: tableV, tasks: () => brandTasks(b), ads: () => adsV([...adsIn(id)], 1, id), cal: x => calV(x, steps, 1), info: () => infoV(b, cs, steps, next), report: () => reportV(b, cs) }[v](l);
}
function boardV(l) {
  l.sort((a, b) => (a.pub || '9').localeCompare(b.pub || '9'));
  return `<div id="chips" role="group" aria-label="المرحلة">${ST.map((s, i) => `<button data-lane="${i}" aria-pressed="${i === lane}">${s.n} ${l.filter(c => c.stage === i).length}</button>`).join('')}</div><div id="board">${ST.map((s, i) => { const x = l.filter(c => c.stage === i); return `<section class="lane ${i === lane ? 'on' : ''}" data-drop="${i}" style="--c:var(--s${i})"><header><span class="dot"></span><b>${s.n}</b><span>${x.length}</span></header><p>${s.by}</p>${x.map(cardV).join('')}</section>`; }).join('')}</div>`;
}
const cardV = c => `<article class="card" ${can(c) ? 'draggable="true"' : ''} data-card="${at(c)}"><button class="o" data-open="${at(c)}">${txt(c.title)}<small>${esc([c.product, `دفعة ${c.batch}`].filter(Boolean).join('، '))}</small></button><ul>${flags(c)}</ul><div class="meta"><span>${c.stage < 2 ? 'تسليم ' + near(c.due) : 'نشر ' + near(c.pub)}</span>${av(c.who, 's')}</div>${btns(c) ? `<div class="go">${btns(c)}</div>` : ''}</article>`;
function tableV(l) {
  const [k, d] = sort, val = c => k === 'who' ? nameOf(c.who) : c[k] ?? ''; l.sort((a, b) => (k === 'stage' ? a.stage - b.stage : String(val(a)).localeCompare(String(val(b)), 'ar', { numeric: true })) * d);
  const ids = l.filter(can); picked = new Set([...picked].filter(x => find(x)));
  const th = (key, t) => `<th aria-sort="${k === key ? (d > 0 ? 'ascending' : 'descending') : 'none'}"><button data-sort="${key}">${t}${k === key ? (d > 0 ? ' ↑' : ' ↓') : ''}</button></th>`;
  return `${picked.size ? `<div class="flt sel"><b>${count(picked.size, CARDS)}</b><select class="in" id="bulkWho" aria-label="وزّع على">${opt([['', 'وزّع على…'], ...folks(lastBrand).map(m => [m.id, m.name])], '')}</select>${[...picked].some(x => find(x)?.stage === 0) ? '<button class="b p" data-act="bulkGo">النص خلص، ابعتهم للتنفيذ</button>' : ''}<button class="b g" data-act="unpick">سيب الاختيار</button></div>` : ''}<div class="box tw"><table><thead><tr><th><input type="checkbox" id="pickAll" aria-label="اختار الكل" ${ids.length && ids.every(c => picked.has(at(c))) ? 'checked' : ''}></th>${th('title', 'الكارت')}${th('stage', 'المرحلة')}${th('who', 'المسؤول')}${th('due', 'التسليم')}${th('pub', 'النشر')}<th>الملف</th><th>البوست</th></tr></thead><tbody>${l.map(c => `<tr><td>${can(c) ? `<input type="checkbox" data-pick="${at(c)}" aria-label="اختار ${txt(c.title)}" ${picked.has(at(c)) ? 'checked' : ''}>` : ''}</td><td><button class="o" data-open="${at(c)}">${txt(c.title)}${c.product ? `<span class="mut" style="font-weight:400">، ${esc(c.product)}</span>` : ''}</button></td><td>${tag(c.stage)}</td><td class="hm"><span class="per">${av(c.who, 's')}${esc(nameOf(c.who) || 'لسه')}</span></td><td class="hm ${c.stage < 2 && late(c) ? 'bad' : ''}">${near(c.due)}</td><td class="${c.stage < 5 && c.pub < today() ? 'bad' : 'mut'}">${near(c.pub)}</td><td class="hm">${isUrl(c.file) ? out(c.file, 'افتح') : '<span class="mut">لسه</span>'}</td><td class="hm">${isUrl(c.post) ? out(c.post, 'افتح') : '<span class="mut">لسه</span>'}</td></tr>`).join('')}</tbody></table>${l.length ? '' : '<p class="empty">مفيش كروت بالفلتر ده.</p>'}</div>`;
}
function calV(l, steps = [], one) {
  const f = day(month + '-01'), s = new Date(f), e = new Date(f.getFullYear(), f.getMonth() + 1, 0); s.setDate(1 - (s.getDay() + 1) % 7); e.setDate(e.getDate() + 6 - (e.getDay() + 1) % 7); let h = '', any = 0;
  for (const d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) { const k = iso(d), c = l.filter(x => x.pub === k), st = steps.filter(x => x.end === k), inM = k.startsWith(month); if (inM) any += c.length + st.length;
    h += `<div class="dy ${inM ? '' : 'out'} ${(c.length || st.length) && inM ? '' : 'none'} ${k === today() ? 'now' : ''}" data-day="${k}"><time datetime="${k}">${innerWidth <= 860 ? fmt(k, { weekday: 'long', day: 'numeric', month: 'long' }) : d.getDate()}</time>${c.map(x => `<button class="ev" data-open="${at(x)}" data-card="${at(x)}" ${can(x) ? 'draggable="true"' : ''} title="${esc(brands[x.brand].name)}، ${ST[x.stage].n}"><span class="dot" style="background:${one ? `var(--s${x.stage})` : C(brands[x.brand].color)}"></span><span>${txt(x.title)}${one ? '' : `، ${esc(brands[x.brand].name)}`}</span></button>`).join('')}${st.map(x => `<div class="ev st"><span>${txt(x.title)}</span></div>`).join('')}</div>`; }
  return `<section class="box"><div class="bh"><h2>${f.toLocaleDateString(LOC, { month: 'long', year: 'numeric' })}</h2><div class="acts"><button class="b sq" data-act="mPrev" aria-label="الشهر اللي فات">${icon('prev')}</button><button class="b" data-act="mNow">النهارده</button><button class="b sq" data-act="mNext" aria-label="الشهر الجاي">${icon('next')}</button></div></div><div class="cal" style="border-top:1px solid var(--line)">${['السبت', 'الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة'].map(x => `<div class="wd">${x}</div>`).join('')}${h}</div>${any ? '' : '<p class="empty">الشهر ده فاضي من النشر.</p>'}</section>`;
}
const calPage = () => head('الكاليندر', 'مواعيد نشر كل البراندات. <span class="desk">اسحب أي كارت ليوم تاني عشان تغيّر ميعاده.</span>') + calV(everyCard());
function infoV(b, cs, steps, next) {
  const k = b.links || {}, t = b.team || {}, links = [['drive', 'فولدر الدرايف'], ['brief', 'البريف'], ['facebook', 'فيسبوك'], ['instagram', 'إنستجرام']].filter(([x]) => isUrl(k[x]));
  return `<div class="cols"><section class="box"><div class="bh"><h2>خطة الشهر</h2>${admin() ? `<button class="b" data-act="newMonth">${icon('plus')}شهر جديد</button>` : ''}</div>${steps.map(s => `<label class="step ${s.done ? 'done' : ''} ${s === next ? 'nowx' : ''}"><input type="checkbox" data-step="${esc(s.id)}" ${s.done ? 'checked' : ''} ${admin() ? '' : 'disabled'}><span class="mut">${s.start === s.end ? fmt(s.end) : fmt(s.start) + ' – ' + fmt(s.end)}</span><span>${txt(s.title)}</span></label>`).join('')}</section>
  <div class="stack"><section class="box"><div class="bh"><h2>عن البراند</h2>${admin() ? '<button class="b" data-act="editBrand">تعديل</button>' : ''}</div><div style="padding:0 18px 18px;display:grid;gap:14px"><div>${sbar(cs)}<p class="mut sm" style="margin-top:6px">اتنشر ${cs.filter(c => c.stage === 5).length} من ${cs.length}</p></div>${links.length ? `<div class="acts">${links.map(([x, n]) => out(k[x], n)).join('')}</div>` : '<p class="mut">لسه مفيش لينكات للبراند.</p>'}${b.notes ? `<p style="white-space:pre-line;overflow-wrap:anywhere">${esc(b.notes)}</p>` : ''}</div></section>
  <section class="box"><div class="bh"><h2>مين ماسك إيه</h2></div>${ROLES.map(([x, n]) => `<div class="r">${av(t[x])}<span class="m"><b>${esc(nameOf(t[x]) || 'لسه')}</b><small>${n}</small></span></div>`).join('')}</section></div></div>`;
}

/* ---------- الكارت ---------- */
const folks = b => members.filter(m => m.role === 'admin' || (m.brands || []).includes(b));
const read = () => { const o = Object.fromEntries(F.map(f => [f, NUM.includes(f) ? Number($(f).value) || 0 : $(f).value.trim()])), was = cur.c?.title; if (was && o.title === tr(was)) o.title = was; return o; };
const changed = () => { const v = read(), c = cur.c || cur.blank; return Object.fromEntries(F.filter(f => v[f] !== (c[f] ?? (NUM.includes(f) ? 0 : ''))).map(f => [f, v[f]])); };
function openCard(c, b, again) {
  const id = c?.brand || b; cur = { c, b: id, blank: { type: ar('بوست'), stage: 0, batch: 1, rev: 0, who: brands[id].team?.content || '' }, stop: cur?.stop }; const v = c || cur.blank, ok = !c || can(c), ppl = folks(id);
  $('who').innerHTML = opt([['', 'لسه'], ...ppl.map(m => [m.id, m.name + (m.job ? `، ${tr(m.job)}` : '')]), ...(c?.who && !ppl.some(m => m.id === c.who) ? [[c.who, nameOf(c.who)]] : [])], v.who);
  $('type').innerHTML = opt(TYPES.map(x => [x, tr(x)])); $('stage').innerHTML = opt(ST.map((s, i) => [i, s.n]).filter(([i]) => admin() || i <= 2 || i === v.stage));
  F.forEach(f => $(f).value = v[f] ?? ''); $('title').value = tr(v.title ?? ''); $('title').disabled = !ok;[1, 2, 3, 4].forEach(i => $('dF' + i).disabled = !ok); $('dRO').hidden = ok; $('dSave').hidden = !ok; $('dSave').textContent = c ? 'حفظ' : 'ضيف الكارت'; $('dDel').hidden = !c || !admin(); $('dDel').textContent = 'امسح'; delete $('dDel').dataset.sure;
  $('dBrand').innerHTML = `${dot(brands[id].color)}<span class="mut">${esc(brands[id].name)}</span>`; $('dSteps').innerHTML = ST.map((_, i) => `<i ${i <= v.stage ? `style="background:var(--s${v.stage})"` : ''}></i>`).join('');
  $('dStage').innerHTML = tag(v.stage) + (c && late(c) ? ` <span class="bad sm">${late(c)}</span>` : ''); $('dActs').innerHTML = c ? btns(c) + (admin() && c.stage < 2 && c.who && c.who !== me.id && mem(c.who) ? `<button class="b" data-remindc="${at(c)}">${icon('chat')}ابعت تذكير</button>` : '') + `<button class="b" data-sendc="${at(c)}">${icon('send')}ابعته لحد</button>` : ''; $('dMore').open = !c; $('dCap').hidden = !v.caption;
  $('dLinks').innerHTML = [['file', 'افتح الملف'], ['post', 'افتح البوست']].filter(([k]) => isUrl(v[k])).map(([k, t]) => out(v[k], t)).join(''); $('dTalk').hidden = !c; $('dDup').hidden = !c || !ok; if (!again || $('dView').dataset.u !== (v.file || '')) { $('dView').dataset.u = v.file || ''; $('dView').innerHTML = preview(v.file) ? '<button type="button" class="b" id="dPrev">اعرض الملف هنا</button>' : ''; if ($('dPrev')) $('dPrev').onclick = () => $('dView').innerHTML = preview(v.file); }
  if (!again) { cur.stop?.(); $('cText').value = ''; $('dLog').innerHTML = ''; cur.stop = c && db.col(`brands/${id}/log`, l => $('dLog').innerHTML = l.sort((x, y) => y.at - x.at).map(x => logRow(x)).join('') || '<p class="mut">مفيش كومنتات لسه. افتتح الكلام.</p>', fail, { where: ['card', c.id] }); $('drawer').showModal(); $('drawer').querySelector('.body').scrollTop = 0; if (!c) $('title').focus(); else $('dX').focus(); }
}
function check(v) { if (!v.title) { toast('اكتب اسم الكارت.'); $('title').focus(); return false; } for (const f of ['file', 'post']) if (v[f] && !isUrl(v[f])) { toast('اللينك لازم يبدأ بـ https://'); $(f).focus(); return false; } return true; }
async function saveCard() {
  const v = read(), c = cur.c; if (!check(v)) return false; $('dSave').disabled = true; let ok = true;
  if (c) { const p = changed(); if (p.stage === 3 && !p.sent) p.sent = stamp(); if (Object.keys(p).length) { ok = await save([{ patch: path(c), data: p }, ...('stage' in p ? [logOp({ ...c, title: v.title }, 'move', ST[p.stage].a, p.stage < 2 && v.who)] : p.who && v.stage < 2 ? [logOp({ ...c, title: v.title }, 'assign', '', p.who)] : [])], 'اتحفظ'); if (ok) cur.c = { ...c, ...p }; } }
  else { if (v.stage === 3 && !v.sent) v.sent = stamp(); const k = uid('c'); ok = await save([{ set: `brands/${cur.b}/cards/${k}`, data: { ...v, month: flt.month, moved: today() } }, ...(v.who && v.stage < 2 ? [logOp({ ...v, brand: cur.b, id: k }, 'assign', '', v.who)] : [])], 'الكارت اتضاف'); }
  $('dSave').disabled = false; return ok;
}
function closeCard(force) {
  if (!force && !$('dSave').hidden && (Object.keys(changed()).length || $('cText').value.trim())) return ask('استنى! فيه تعديلات ما اتحفظتش', '<p>تحفظها قبل ما تقفل؟</p>', 'احفظ واقفل', async () => { if (!await saveCard()) return true; if ($('cText').value.trim()) await comment(); closeCard(1); return true; }, () => closeCard(1), 'اقفل من غير حفظ');
  cur?.stop?.(); cur = null; $('drawer').close();
}
async function comment() { const t = $('cText').value.trim(); if (t && await save([logOp(cur.c, 'comment', t)])) $('cText').value = ''; }

/* ---------- نافذة عامة ---------- */
function ask(title, body, ok, fn, no, noText = 'إلغاء', extra = '') {
  stopT?.(); stopT = null;
  const f = $('dlgForm'); f.innerHTML = `<h2>${esc(title)}</h2>${body}<div class="end"><button class="b p" id="dlgOk">${ok}</button><button type="button" class="b g" id="dlgNo">${noText}</button>${extra}</div>`;
  f.onsubmit = async e => { e.preventDefault(); $('dlgOk').disabled = true; const r = await fn(); if ($('dlgOk')) $('dlgOk').disabled = false; if (r !== false && r !== undefined) $('dlg').close(); };
  $('dlgNo').onclick = () => { $('dlg').close(); no?.(); }; if (!$('dlg').open) $('dlg').showModal();
}
const armed = (b, t) => b.dataset.sure ? true : (b.dataset.sure = 1, b.textContent = t, false);
const lf = (t, id, a = '', w = '') => `<label class="l ${w}">${t}<input class="in" id="${id}" ${a}></label>`;
const pid = k => 't' + k[0].toUpperCase() + k.slice(1), pick3 = (t = {}) => ROLES.map(([k, n]) => `<label class="l">${n}<select class="in" id="${pid(k)}">${opt([['', 'لسه'], ...members.map(m => [m.id, m.name + (m.job ? `، ${tr(m.job)}` : '')])], t[k])}</select></label>`).join('');
const colors = v => `<div class="l w">اللون<div class="sw" role="radiogroup" aria-label="لون البراند">${PAL.map((c, i) => `<input type="radio" name="col" value="${i}" style="--c:${c}" aria-label="لون ${i + 1}" ${i === (v | 0) ? 'checked' : ''}>`).join('')}</div></div>`;
const gen = s => `<label class="l w">الباقة<select class="in" id="bPack">${opt([['8,4', 'البداية: 8 بوستات و4 ريلز'], ['12,8', 'النمو: 12 بوست و8 ريلز'], ['16,12', 'الكاملة: 16 بوست و12 ريل'], ['', 'أرقام تانية']], '8,4')}</select></label>${lf('بوستات', 'bPosts', 'type="number" min="0" max="60" value="8" required')}${lf('ريلز', 'bReels', 'type="number" min="0" max="60" value="4" required')}${lf('يوم وصول التحويل', 'bStart', `type="date" required value="${s}"`, 'w')}`;
const wireGen = () => { const p = $('bPack'), a = $('bPosts'), r = $('bReels'); p.onchange = () => { if (p.value) [a.value, r.value] = p.value.split(','); else a.focus(); }; a.oninput = r.oninput = () => { const v = a.value + ',' + r.value; p.value = [...p.options].some(o => o.value === v) ? v : ''; }; };
const readTeam = () => Object.fromEntries(ROLES.map(([k]) => [k, $(pid(k)).value]));
/* اللي ماسك شغل في البراند لازم يشوفه */
const grant = (id, t) => [...new Set(Object.values(t))].map(mem).filter(m => m && m.role !== 'admin' && !(m.brands || []).includes(id)).map(m => ({ patch: 'members/' + m.id, data: { brands: [...(m.brands || []), id] } }));
const monthOps = (id, s, p, r, t) => { const m = makeMonth(s, p, r, t); return ['cards', 'steps'].flatMap(k => Object.entries(m[k]).map(([i, d]) => ({ set: `brands/${id}/${k}/${i}`, data: d }))); };
const monthLog = (id, s, n, t) => t?.content ? [logOp({ brand: id, id: '', title: `شهر ${fmt(s)}، ${count(n, CARDS)}` }, 'assign', '', t.content)] : [];
function newBrand() {
  ask('براند جديد', `<div class="g2">${lf('اسم البراند', 'bName', 'maxlength="60" required', 'w')}${colors(Object.keys(brands).length)}${gen(today())}${pick3()}</div><p class="note" style="margin-top:16px">هتتعمل كروت الشهر فاضية على دفعتين بمواعيدها. والكونتنت يوصله تاسك الاستراتيجي والخطة. ولما الكارت ينتقل للتنفيذ، يروح لوحده للمصمم أو المونتير.</p>`, 'اعمل البراند', async () => {
    const name = $('bName').value.trim(), p = +$('bPosts').value, r = +$('bReels').value, s = $('bStart').value, t = readTeam(), id = uid('b'); if (!name) return toast('البراند اسمه إيه؟ اكتبه الأول.'), false; if (p + r < 1) return toast('حط بوست أو ريل واحد على الأقل.'), false;
    const ok = await save([{ set: 'brands/' + id, data: { name, color: +$('dlgForm').col.value, months: [s], archived: false, team: t, links: {}, notes: '' } }, ...grant(id, t), ...monthOps(id, s, p, r, t), ...monthLog(id, s, p + r, t), ...startTasks(id, s, t, 1)], 'البراند جاهز، يلا نبدع'); if (ok) location.hash = 'b/' + id; return ok;
  }); wireGen();
}
function newMonth(b) {
  ask('شهر جديد لـ ' + b.name, `<div class="g2">${gen(lastMonth(b) ? plus(lastMonth(b), 30) : today())}</div>`, 'اعمل الشهر', async () => {
    const p = +$('bPosts').value, r = +$('bReels').value, s = $('bStart').value; if (p + r < 1) return toast('حط بوست أو ريل واحد على الأقل.'), false; if ((b.months || []).includes(s)) return toast('فيه شهر بنفس تاريخ البداية.'), false;
    const ok = await save([{ patch: 'brands/' + b.id, data: { months: [...(b.months || []), s] } }, ...monthOps(b.id, s, p, r, b.team), ...monthLog(b.id, s, p + r, b.team), ...startTasks(b.id, s, b.team)], 'الشهر الجديد جاهز، يلا بينا'); if (ok) { flt.month = s; lane = -1; draw(); } return ok;
  }); wireGen();
}
function editBrand(b) {
  const k = b.links || {}, u = 'type="url" placeholder="https://"';
  ask('تعديل ' + b.name, `<div class="g2">${lf('اسم البراند', 'bName', `maxlength="60" required value="${esc(b.name)}"`, 'w')}${colors(b.color)}${pick3(b.team)}${lf('فولدر الدرايف', 'k_drive', `${u} value="${esc(k.drive)}"`, 'w')}${lf('البريف', 'k_brief', `${u} value="${esc(k.brief)}"`, 'w')}${lf('فيسبوك', 'k_facebook', `${u} value="${esc(k.facebook)}"`)}${lf('إنستجرام', 'k_instagram', `${u} value="${esc(k.instagram)}"`)}<label class="l w">ملاحظات للتيم<textarea class="in" id="bNotes" maxlength="3000">${esc(b.notes)}</textarea></label></div>`, 'حفظ', async () => {
    const name = $('bName').value.trim(), t = readTeam(), links = Object.fromEntries(['drive', 'brief', 'facebook', 'instagram'].map(x => [x, $('k_' + x).value.trim()])); if (!name) return toast('البراند اسمه إيه؟ اكتبه الأول.'), false; if (Object.values(links).some(x => x && !isUrl(x))) return toast('اللينكات لازم تبدأ بـ https://'), false;
    return save([{ patch: 'brands/' + b.id, data: { name, color: +$('dlgForm').col.value, team: t, links, notes: $('bNotes').value.trim() } }, ...grant(b.id, t)], 'اتحفظ');
  }, null, 'إلغاء', '<button type="button" class="b g d" id="arc">أرشف البراند</button>');
  $('arc').onclick = async () => { if (armed($('arc'), 'متأكد؟ أرشف') && await save([{ patch: 'brands/' + b.id, data: { archived: true } }], 'البراند في الأرشيف')) { $('dlg').close(); location.hash = 'brands'; } };
}
const inviteText = m => `أهلًا ${m.name}، نورت التيم. ضفتك على «راندوم فلو»، السيستم اللي ماشي عليه كل شغلنا.\n1. افتح: ${location.origin + location.pathname}\n2. ادخل بحساب جوجل ${m.id}، أو دوس «أول مرة؟» واعمل باسورد لنفس الإيميل.\n3. اختار شكلك من «الإعدادات»، وشغلك هتلاقيه في «المهام».`;
function editMem(m) {
  ask(m ? 'تعديل ' + m.name : 'عضو جديد', `<div class="g2">${lf('الاسم', 'mName', `maxlength="40" required value="${esc(m?.name)}"`)}${lf('شغلته', 'mJob', `maxlength="40" placeholder="كونتنت، مصمم، ميديا باير" value="${esc(m?.job)}"`)}${lf('الإيميل', 'mMail', `type="email" maxlength="120" required placeholder="name@gmail.com" value="${esc(m?.id)}" ${m ? 'disabled' : ''}`, 'w')}${lf('رقم واتساب للتذكير، المدير بس بيشوفه', 'mTel', `type="tel" inputmode="tel" dir="ltr" maxlength="20" placeholder="010 أو كود الدولة" value="${esc(m ? phones[m.id] : '')}"`, 'w')}<label class="l w">الصلاحية<select class="in" id="mRole" ${m?.id === me.id ? 'disabled' : ''}>${opt([['team', 'عضو تيم: يكتب وينفذ لحد المراجعة'], ['admin', 'مدير: يعتمد وينشر ويشوف كل البراندات']], m?.role || 'team')}</select></label><fieldset class="w" id="mBrands"><b>البراندات اللي يشوفها</b>${list().map(b => `<label class="chk"><input type="checkbox" value="${esc(b.id)}" ${m?.brands?.includes(b.id) ? 'checked' : ''}>${dot(b.color)}${esc(b.name)}</label>`).join('') || '<p class="mut">لسه مفيش براندات.</p>'}</fieldset></div>`, m ? 'حفظ' : 'ضيف وانسخ الدعوة', async () => {
    const mail = $('mMail').value.trim().toLowerCase(), name = $('mName').value.trim(); if (!name) return toast('اكتب الاسم.'), false; if (!m && mem(mail)) return toast('العضو ده موجود بالفعل.'), false; const tel = $('mTel').value.trim(), n = phoneOf(tel); if (tel && !n) return toast('الرقم مش مظبوط. برّه مصر اكتبه بكود الدولة.'), false;
    const v = { name, role: $('mRole').value, job: $('mJob').value.trim(), brands: [...[...$('mBrands').querySelectorAll('input:checked')].map(i => i.value), ...(m?.brands || []).filter(b => brands[b]?.archived)] };
    const ok = await save([{ set: 'members/' + mail, data: v }, ...(n ? [{ set: 'phones/' + mail, data: { n } }] : phones[mail] ? [{ del: 'phones/' + mail }] : [])], 'اتحفظ'); if (ok && !m) copy(inviteText({ ...v, id: mail }), 'العضو اتضاف، ورسالة الدعوة اتنسخت. ابعتهاله.'); return ok;
  }, null, 'إلغاء', m && m.id !== me.id ? '<button type="button" class="b g d" id="mDel">شيله من التيم</button>' : '');
  const r = () => $('mBrands').hidden = $('mRole').value === 'admin'; $('mRole').onchange = r; r();
  if ($('mDel')) $('mDel').onclick = async () => { if (armed($('mDel'), 'متأكد؟ شيله') && await save([{ del: 'members/' + m.id }, ...(faces[m.id] ? [{ del: 'faces/' + m.id }] : []), ...(phones[m.id] ? [{ del: 'phones/' + m.id }] : [])], 'العضو اتشال')) $('dlg').close(); };
}
function pickFace() {
  let v = faces[me.id]?.v || '', u = faces[me.id]?.u; const L = Object.keys(FACES).filter(k => k === 'dr' ? admin() : k !== 'widow' || k === v) /* widow محجوزة: بتظهر للي متسجلة عنده بس */;
  ask('اختار شكلك', `<div class="fme"><div id="fBig"></div><div><b>${esc(me.name)}</b><p class="mut sm">ده اللي التيم هيشوفه جنب شغلك.</p><div class="acts"><label class="b up">${icon('plus')}ارفع صورتك<input type="file" id="fFile" accept="image/*"></label><button type="button" class="b g" id="fNone">الحرف كفاية</button></div></div></div><div class="fgrid" id="fGrid">${L.map(k => `<label title="${esc(FACES[k][0])}"><input type="radio" name="face" value="${k}" ${k === v ? 'checked' : ''} aria-label="${esc(FACES[k][0])}"><span style="background:${FACES[k][1]}">${faceSvg(k)}</span></label>`).join('')}</div>`, 'اعتمد الشكل ده', () => save([v ? { set: 'faces/' + me.id, data: { v } } : { del: 'faces/' + me.id }], 'شكلك اتغيّر، إيه الحلاوة دي'));
  const show = () => $('fBig').innerHTML = avOf(me.id, me.name, v, u, 'xl'), off = () => document.querySelectorAll('[name=face]:checked').forEach(x => x.checked = false); show();
  $('fGrid').onchange = e => { v = e.target.value; u = ''; show(); }; $('fNone').onclick = () => { v = u = ''; off(); show(); };
  $('fFile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { v = await shrink(f); u = ''; off(); show(); } catch (x) { console.error(x); toast('الصورة دي مش راضية تفتح. جرّب JPG أو PNG.'); } };
}
function csv() {
  const q = s => { s = String(s ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replaceAll('"', '""')}"`; }, b = brands[lastBrand];
  download(`${b.name}-${flt.month}.csv`, '\ufeff' + [['الكارت', 'النوع', 'المنتج', 'المرحلة', 'المسؤول', 'الدفعة', 'التسليم', 'النشر', 'النص', 'الكابشن', 'الملف', 'البوست', 'تعديلات'], ...cardsOf(b.id).filter(c => c.month === flt.month).sort((x, y) => (x.pub || '').localeCompare(y.pub || '')).map(c => [tr(c.title), tr(c.type), c.product, ST[c.stage].n, nameOf(c.who), c.batch, c.due, c.pub, c.text, c.caption, c.file, c.post, c.rev])].map(r => r.map(q).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
}

/* ---------- تسجيل الدخول ---------- */
const ERR = { 'invalid-credential': 'الإيميل أو الباسورد غلط. ركّز وجرّب تاني.', 'wrong-password': 'الإيميل أو الباسورد غلط. ركّز وجرّب تاني.', 'user-not-found': 'الإيميل أو الباسورد غلط. ركّز وجرّب تاني.', 'email-already-in-use': 'الإيميل ده ليه حساب بالفعل. ادخل، أو دوس «نسيت الباسورد».', 'weak-password': 'الباسورد ده سهل أوي. خليه 8 حروف أو أكتر.', 'too-many-requests': 'براحة! محاولات كتير. استنى شوية وجرّب تاني.', 'network-request-failed': 'النت فاصل عندك. شوفه وجرّب تاني.', 'popup-blocked': 'المتصفح منع نافذة جوجل. اسمح بالنوافذ المنبثقة وجرّب تاني.', 'invalid-email': 'الإيميل مكتوب غلط.', 'user-disabled': 'الحساب ده متوقف. كلّم المدير.' };
function login(mode, note = '', good) {
  document.querySelectorAll('dialog[open]').forEach(d => d.close()); $('app').hidden = true; const first = $('login').hidden; $('login').hidden = false; Scene.show(); const L = $('lform'), n = note ? `<p class="note ${good ? 'ok' : 'bad'}" role="alert">${esc(note)}</p>` : '', keepMail = $('lMail')?.value || '';
  const pw = (id, ac, t = 'الباسورد') => `<label class="l">${t}<span class="pw" style="display:block"><input class="in" id="${id}" type="password" autocomplete="${ac}" required minlength="${ac === 'new-password' ? 8 : 1}"><button type="button" id="eye" aria-label="اظهر الباسورد" aria-pressed="false">${icon('eye')}</button></span></label>`, mail = `<label class="l">الإيميل<input class="in" id="lMail" type="email" autocomplete="username" required placeholder="name@gmail.com" value="${esc(keepMail)}"></label>`, stay = '<label class="chk"><input type="checkbox" id="lKeep" checked>خليني داخل</label>';
  const go = async (b, f) => { b.disabled = true; try { await f(); } catch (e) { const k = String(e.code || '').replace('auth/', ''); if (/popup-closed|cancelled-popup/.test(k)) { b.disabled = false; return; } console.error(k || e); if (k === 'verify-not-sent') return login('verify', 'اللينك ما اتبعتش. دوس «ابعته تاني».'); login(mode, ERR[k] || 'الدخول علّق. جرّب تاني.'); } };
  if (mode === 'load') L.innerHTML = '<p role="status">ثانية، السيستم بيسخّن…</p>';
  else if (mode === 'error') L.innerHTML = `<h1>السيستم مش راضي يفتح</h1><p>${user ? 'دخولك تمام، بس بياناتك ما حمّلتش. افتح تاني، ولو فضلت كده ادخل من جديد.' : 'اتأكد من النت، وافتح الصفحة تاني.'}</p>${note ? `<p class="note ltr">${esc(note)}</p>` : ''}<div class="acts" style="margin-top:16px"><button class="b p" id="re">افتح تاني</button>${user ? '<button class="b" id="swap">ادخل من جديد</button>' : ''}</div>`;
  else if (mode === 'denied') L.innerHTML = `<h1>لسه مش على القايمة</h1><p>ابعت الإيميل ده للمدير يضيفك، والصفحة هتفتح لوحدها.</p><p class="note ltr">${esc(user.email)}</p><button class="b" id="swap" style="margin-top:16px">ادخل بحساب تاني</button>`;
  else if (mode === 'verify') L.innerHTML = `<h1>فعّل الإيميل</h1><p>بعتنا لينك على <span dir="ltr">${esc(user.email)}</span>. افتحه وارجع هنا. لو مش لاقيه، بص في الـ Spam.</p>${n}<div class="acts" style="margin-top:16px"><button class="b p" id="done">فعّلته</button><button class="b" id="again">ابعته تاني</button><button class="b g" id="swap">حساب تاني</button></div>`;
  else if (db.demo && mode === 'demo') L.innerHTML = `<h1>نورت، هتدخل بمين؟</h1><p>دي نسخة تجربة. اختار أي حد وشوف السيستم من مكانه.</p><div class="who">${db.people().sort((a, b) => (a.role > b.role) - (a.role < b.role)).map(m => `<button data-enter="${esc(m.id)}">${avOf(m.id, m.name, m.v)}<span><b>${esc(m.name)}</b><small>${txt(m.job)}</small></span></button>`).join('')}</div><p class="mut sm" style="margin-top:18px">للتيم الدخول هيبقى بإيميل وباسورد، أو بحساب جوجل.</p><button class="a" data-mode="in">شوف شكل صفحة الدخول</button>`;
  else if (mode === 'reset') L.innerHTML = `<h1>باسورد جديد</h1><p>اكتب إيميلك، ويوصلك لينك تعمل منه باسورد.</p><form id="lf">${n}${mail}<button class="b p">ابعت اللينك</button></form><button class="a" data-mode="in">ارجع للدخول</button>`;
  else { const up = mode === 'up'; L.innerHTML = `<h1>${up ? 'نورت، أول مرة ليك هنا' : 'يلا بينا ندخل'}</h1><p>${up ? 'اعمل باسورد لنفس الإيميل اللي المدير ضافه.' : 'ادخل بالإيميل اللي المدير ضافه على التيم.'}</p><form id="lf">${n}${mail}${pw('lPass', up ? 'new-password' : 'current-password', up ? 'اختار باسورد، 8 حروف أو أكتر' : 'الباسورد')}<div class="lrow">${stay}${up ? '' : '<button type="button" class="a" data-mode="reset">نسيت الباسورد</button>'}</div><button class="b p">${up ? 'اعمل الحساب' : 'ادخل'}</button></form><p class="or" style="margin-block:18px">أو</p><button class="b" id="goo" type="button">ادخل بحساب جوجل</button>${isIOS && inApp() ? '<p class="mut sm" style="margin-top:10px">لو جوجل ما فتحش هنا، ادخل بالإيميل والباسورد. معندكش باسورد؟ دوس «نسيت الباسورد».</p>' : ''}<button class="a" data-mode="${up ? 'in' : 'up'}" style="margin-top:14px">${up ? 'عندك حساب؟ ادخل' : 'أول مرة؟ اعمل باسورد'}</button>`; }
  if (first || L.dataset.m !== mode) { L.dataset.m = mode; L.classList.remove('enter'); void L.offsetWidth; L.classList.add('enter'); }
  if (db?.demo && $('lf')) { L.insertAdjacentHTML('beforeend', '<button class="a" data-mode="demo">ارجع لنسخة التجربة</button>'); L.querySelectorAll('.in').forEach(i => i.disabled = true); }
  const f = $('lf'), on = (i, h) => $(i) && ($(i).onclick = h);
  if (f) f.onsubmit = e => { e.preventDefault(); if (db.demo) return; const m = $('lMail').value.trim(), p = $('lPass')?.value, k = $('lKeep')?.checked; if (mode === 'up' && p.length < 8) return login('up', ERR['weak-password']); go(f.querySelector('.b.p'), async () => { if (mode === 'reset') { try { await db.reset(m); } catch (x) { if (!/user-not-found/.test(x.code)) throw x; } login('in', 'لو الإيميل ده ليه حساب، هيوصله لينك دلوقتي.', 1); } else await (mode === 'up' ? db.signUp(m, p, k) : db.signIn(m, p, k)); }); };
  on('goo', e => { if (db.demo) return toast('ده الشكل بس. الدخول الحقيقي بيشتغل بعد تشغيل Firebase.'); const k = $('lKeep').checked; go(e.currentTarget, () => db.google(k)); }); on('eye', () => { const s = $('lPass').type === 'password'; $('lPass').type = s ? 'text' : 'password'; $('eye').setAttribute('aria-pressed', s); });
  on('swap', () => db.signOut()); on('re', () => location.reload()); on('done', e => go(e.currentTarget, async () => { if (!await db.verified()) login('verify', 'لسه ما اتفعّلش. افتح اللينك اللي في الإيميل الأول.'); })); on('again', e => go(e.currentTarget, async () => { await db.resend(); login('verify', 'اللينك اتبعت تاني.', 1); }));
}

/* ---------- الأحداث ---------- */
const ACT = {
  face: pickFace,
  allow, send: () => sendForm(route().b ? { b: route().b } : {}), bulkGo, newAd: () => editAd(), newBrand, newMem: () => editMem(), newMonth: () => newMonth(brands[route().b]), editBrand: () => editBrand(brands[route().b]), newCard: () => openCard(null, route().b), clientMsg: () => clientMsg(brands[route().b]), csv, unpick: () => { picked.clear(); draw(); },
  mPrev: () => shift(-1), mNext: () => shift(1), mNow: () => { month = today().slice(0, 7); draw(); }, out: () => db.signOut(), reset: async () => { try { await db.reset(me.id); toast('اللينك اتبعت على إيميلك.'); } catch (e) { console.error(e); toast('الإيميل ما اتبعتش. جرّب تاني.'); } },
  backup: () => download(`random-flow-${today()}.json`, JSON.stringify({ date: new Date().toISOString(), members, phones, brands: Object.values(brands).map(b => ({ ...b, cards: cardsOf(b.id), steps: data[b.id]?.steps || [], tasks: tasksIn(b.id), ads: adsIn(b.id), reports: data[b.id]?.reports || [] })), money }, null, 1), 'application/json'),
  editRep: () => editRep(brands[route().b]), print: printRep,
  install: async () => { const p = window.flowApp; if (!p) return; p.prompt(); const r = await p.userChoice; if (r.outcome === 'accepted') window.flowApp = null; draw(); },
  resetDemo: () => ask('ترجّع الأمثلة؟', '<p>كل اللي عملته في نسخة التجربة هيتمسح.</p>', 'رجّعها', () => { localStorage.removeItem('random-flow-demo-5'); location.reload(); })
};
const shift = n => { const d = day(month + '-01'); d.setMonth(d.getMonth() + n); month = iso(d).slice(0, 7); draw(); };
async function act(c, f) { /* من جوه الكارت: احفظ اللي اتكتب الأول */
  if ($('drawer').open && cur?.c) { if (!await saveCard()) return; c = cur.c; } f(c);
}
document.addEventListener('pointerdown', e => aim = [e.clientX, e.clientY], true);
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!e.target.closest('.find')) $('hits').hidden = true; if (e.target.closest('#bell')) return bell(); if (!e.target.closest('#notes') || e.target.closest('[data-open],[data-go2],[data-task]')) bell(false); if (!b) return; const d = b.dataset; let c;
  if ((d.open || d.task) && b.closest('#dlg')) $('dlg').close(); if (d.pay) { const [i, m] = d.pay.split('|'); return payForm(brands[i], m); } if (d.renew) return copy(renewMsg(brands[d.renew]), 'الرسالة اتنسخت. ابعتها للعميل.'); if (d.task || d.ad || d.adgo || d.sendto || d.sendc) { $('hits').hidden = true; if (d.task) (c = findT(d.task)) && openTask(c); else if (d.ad) (c = findA(d.ad)) && editAd(c); else if (d.adgo) { const [st, k] = d.adgo.split('|'); (c = findA(k)) && adGo(c, +st); } else if (d.sendto) sendForm({ to: [d.sendto], pre: folksBrand(d.sendto) }); else (c = find(d.sendc)) && act(c, x => sendForm({ b: x.brand, card: x.id, title: x.title, link: x.file || '', kind: x.stage ? (x.type === ar('ريل') ? 'video' : 'design') : 'copy' })); }
  else if (d.close != null) closeCard(); else if (d.act) { $('hits').hidden = true; ACT[d.act]?.(); } else if (d.enter) db.enter(d.enter); else if (d.mode) login(d.mode);
  else if (d.open) { $('hits').hidden = true; (c = find(d.open)) && openCard(c); } else if (d.go) (c = find(d.go)) && act(c, x => move(x, Math.min(5, x.stage + 1))); else if (d.back) (c = find(d.back)) && act(c, back);
  else if (d.lane) { lane = +d.lane; draw(); } else if (d.sort) { sort = [d.sort, sort[0] === d.sort ? -sort[1] : 1]; draw(); } else if (d.tasks) { taskOf = d.tasks; $('hits').hidden = true; $('q').value = ''; location.hash === '#tasks' ? draw() : location.hash = 'tasks'; }
  else if (d.go2) { location.hash = d.go2; $('hits').hidden = true; $('q').value = ''; } else if (d.restore) save([{ patch: 'brands/' + d.restore, data: { archived: false } }], 'البراند رجع'); else if (d.mem) editMem(mem(d.mem)); else if (d.remind) remind(d.remind); else if (d.remindc) { const c = find(d.remindc); if (c) remind(c.who, c); } else if (d.invite) copy(inviteText(mem(d.invite)), 'رسالة الدعوة اتنسخت.'); else if (b.id === 'out') db.signOut();
});
document.addEventListener('change', e => {
  const t = e.target; if (t.id.startsWith('f_')) { flt[t.id.slice(2)] = t.value; if (t.id === 'f_month') lane = -1; draw(); } else if (t.id === 'taskOf') { taskOf = t.value; draw(); }
  else if (t.id === 'theme') { try { t.value ? localStorage.setItem('flow-theme', t.value) : localStorage.removeItem('flow-theme'); } catch { } setTheme(); } else if (t.id === 'lang') setLang(t.value);
  else if (t.id === 'music' || t.id === 'cursor') { try { t.value ? localStorage.setItem('flow-' + t.id, t.value) : localStorage.removeItem('flow-' + t.id); } catch { } if (t.id === 'cursor') Scene.mouse(); else { Scene.drop(); draw(); } }
  else if (t.id === 'tune') { const f = t.files[0]; t.value = ''; if (!f) return; if (f.size > 2e7) return toast('الملف كبير. اختار ملف أقل من 20 ميجا.'); Scene.setTune(f).then(ok => toast(ok ? 'الموسيقى بتاعتك اتحفظت' : 'الملف ده مش راضي يشتغل. جرّب MP3.')); }
  else if (t.id === 'motion') { try { t.value ? localStorage.setItem('flow-motion', t.value) : localStorage.removeItem('flow-motion'); } catch { } Scene.apply(); }
  else if (t.dataset.tick) { tick(t.dataset.tick); draw(); }
  else if (t.dataset.pick) { t.checked ? picked.add(t.dataset.pick) : picked.delete(t.dataset.pick); draw(); } else if (t.id === 'pickAll') { document.querySelectorAll('[data-pick]').forEach(x => t.checked ? picked.add(x.dataset.pick) : picked.delete(x.dataset.pick)); draw(); }
  else if (t.id === 'bulkWho' && t.value) { const l = [...picked].map(find).filter(c => c && can(c)), w = t.value; save(l.flatMap(c => [{ patch: path(c), data: { who: w } }, ...(c.stage < 2 && c.who !== w ? [logOp(c, 'assign', '', w)] : [])]), `${count(l.length, CARDS)} مع ${nameOf(w)}`, l.map(c => ({ patch: path(c), data: { who: c.who || '' } }))).then(k => { if (k) { picked.clear(); draw(); } }); }
  else if (t.dataset.step) save([{ patch: `brands/${route().b}/steps/${t.dataset.step}`, data: { done: t.checked } }]).then(k => k || draw());
});
$('q').oninput = () => {
  const s = $('q').value.trim().toLowerCase(), h = $('hits'); if (!s) return h.hidden = true; const m = x => String(x || '').toLowerCase().includes(s);
  const bs = list().filter(b => m(b.name)), cs = everyCard().filter(c => m(c.title) || m(tr(c.title)) || m(c.product) || m(c.text) || m(c.caption) || m(nameOf(c.who))).slice(0, 12), hit = (at, ic, t, k) => `<button ${at}>${ic}<span style="flex:1">${esc(t)}</span><span class="mut sm">${k}</span></button>`;
  const pages = [['home', 'home', 'الرئيسية'], ['tasks', 'tasks', 'المهام'], ['cal', 'cal', 'الكاليندر'], ['brands', 'brands', 'البراندات'], ...(seesAds() ? [['ads', 'ads', 'الإعلانات']] : []), ...(admin() ? [['money', 'money', 'الحسابات'], ['team', 'team', 'التيم']] : []), ['settings', 'gear', 'الإعدادات']].filter(x => m(x[2])), acts = [['send', 'ابعت تاسك'], ...(admin() ? [['newBrand', 'براند جديد'], ['newMem', 'ضيف عضو'], ['backup', 'نسخة احتياطية']] : [])].filter(x => m(x[1])), ts = everyTask().filter(x => m(x.title) || m(tr(x.title)) || m(x.note) || m(nameOf(x.to))).slice(0, 8), ds = everyAd().filter(x => m(x.name)).slice(0, 5);
  h.hidden = false; h.innerHTML = bs.map(b => hit(`data-go2="b/${esc(b.id)}"`, dot(b.color), b.name, 'براند')).join('') + pages.map(x => hit(`data-go2="${x[0]}"`, icon(x[1]), x[2], 'صفحة')).join('') + acts.map(x => hit(`data-act="${x[0]}"`, icon('plus'), x[1], 'أمر')).join('') + (admin() ? members.filter(x => m(x.name) || m(x.job)).map(x => hit(`data-tasks="${esc(x.id)}"`, av(x.id, 's'), x.name, 'مهامه')).join('') : '')
    + ts.map(x => hit(`data-task="${at(x)}"`, dot(brands[x.brand].color), tr(x.title), x.done ? 'خلص' : 'تاسك')).join('') + ds.map(x => hit(`data-ad="${at(x)}"`, icon('ads'), x.name, 'إعلان')).join('') + cs.map(c => `<button data-open="${at(c)}">${dot(brands[c.brand].color)}<span style="flex:1">${txt(c.title)}<span class="mut">، ${esc(brands[c.brand].name)}</span></span>${tag(c.stage)}</button>`).join('') || '<p class="mut">دوّرنا وملقيناش حاجة.</p>';
};
$('q').onkeydown = e => { if (e.key === 'Escape') { $('q').value = ''; $('hits').hidden = true; } else if (e.key === 'Enter') $('hits').querySelector('button')?.click(); else if (e.key === 'ArrowDown') { e.preventDefault(); $('hits').querySelector('button')?.focus(); } };
$('hits').onkeydown = e => { const n = { ArrowDown: 'nextElementSibling', ArrowUp: 'previousElementSibling' }[e.key]; if (n) { e.preventDefault(); (document.activeElement[n] || $('q')).focus(); } else if (e.key === 'Escape') { $('hits').hidden = true; $('q').focus(); } };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('notes').hidden) { bell(false); $('bell').focus(); } if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK' && me) { e.preventDefault(); $('q').focus(); } });
let held = null; const zone = e => e.target.closest?.('[data-drop],[data-day]');
document.addEventListener('dragstart', e => { const c = e.target.closest?.('[data-card]'); if (!c) return; held = c.dataset.card; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', held); c.classList.add('drag'); });
document.addEventListener('dragend', () => { held = null; document.querySelectorAll('.drag,.over').forEach(x => x.classList.remove('drag', 'over')); });
document.addEventListener('dragover', e => { const z = held && zone(e); document.querySelectorAll('.over').forEach(x => x !== z && x.classList.remove('over')); if (z) { e.preventDefault(); z.classList.add('over'); } });
document.addEventListener('drop', e => {
  const z = held && zone(e), c = z && find(held); if (!c) return; e.preventDefault(); aim = [e.clientX, e.clientY]; if (z.dataset.day) { const p = z.dataset.day; if (p !== c.pub) save([{ patch: path(c), data: { pub: p } }], `${tr(c.title)}: نشر ${fmt(p)}`, [{ patch: path(c), data: { pub: c.pub || '' } }]); }
  else { const to = +z.dataset.drop; c.stage === 3 && to === 1 ? back(c) : move(c, to); }
});
$('dlg').addEventListener('close', () => { stopT?.(); stopT = null; });
$('dSave').onclick = async () => { if (await saveCard()) closeCard(1); }; $('drawer').addEventListener('cancel', e => { e.preventDefault(); closeCard(); });
$('dDel').onclick = async () => { if (!armed($('dDel'), 'متأكد؟ امسح')) return; const { id, brand: _, ...v } = cur.c, p = path(cur.c); closeCard(1); save([{ del: p }], 'الكارت اتمسح', [{ set: p, data: v }]); };
$('dDup').onclick = async () => { if (!await saveCard()) return; const { id, brand: b, ...v } = cur.c, k = uid('c'); closeCard(1); if (await save([{ set: `brands/${b}/cards/${k}`, data: { ...v, title: (v.title + ' (نسخة)').slice(0, 80), stage: 0, rev: 0, sent: '', file: '', post: '', moved: today(), who: brands[b].team?.content || v.who || '' } }], 'الكارت اتكرر في أول مرحلة') && find(`${b}/${k}`)) openCard(find(`${b}/${k}`)); };
$('cForm').onsubmit = e => { e.preventDefault(); comment(); }; $('dCap').onclick = () => copy($('caption').value, 'الكابشن اتنسخ.'); $('dX').innerHTML = icon('x'); $('cSend').innerHTML = icon('send');
addEventListener('hashchange', () => { draw(); scrollTo(0, 0); }); let small = innerWidth <= 860; addEventListener('resize', () => { if (small !== innerWidth <= 860) { small = !small; draw(); } }); setInterval(() => $('dlg').open || draw(), 6e5);

(async () => {
  Scene.start(); login('load'); try { db = window.FLOW_CONFIG ? await firebaseStore(window.FLOW_CONFIG) : demoStore(); } catch (e) { console.error(e); return login('error', 'firebase-load'); }
  if ('serviceWorker' in navigator) { navigator.serviceWorker.addEventListener('message', e => { const g = String(e.data?.open || ''); if (g.startsWith('#')) location.hash = g; else if (me && !document.querySelector('dialog[open]')) { const t = g.startsWith('t:') && findT(g.slice(2)), c = !t && find(g); if (t) openTask(t); else if (c) openCard(c); } }); if ('Notification' in window && Notification.permission === 'granted') navigator.serviceWorker.register('sw.js').catch(e => console.error(e)); }
  db.onUser(u => { if ($('toast').matches(':popover-open')) $('toast').hidePopover(); sync({}); cur?.stop?.(); cur = null; user = u; me = null; members = []; brands = {}; data = {}; phones = {}; setFaces([]); facesIn = false; fired = null; since = 0; $('notes').hidden = true; lastRoute = ''; tried = renewed = false; lastBrand = ''; taskOf = ''; picked.clear(); if (!u) login(db.demo ? 'demo' : 'in'); else if (!u.verified) login('verify'); else { login('load'); subscribe(); } });
})();
}
