/* مكان الحفظ: Firebase للتيم، أو المتصفح لنسخة التجربة. الاتنين بنفس الدوال. */
async function firebaseStore(cfg) {
  const lib = async (s, n = 2) => { try { return await import(`https://www.gstatic.com/firebasejs/13.5.1/firebase-${s}.js`); } catch (e) { if (!n) throw e; await new Promise(r => setTimeout(r, 1500)); return lib(s, n - 1); } }; // نت الموبايل ممكن يقطع لحظة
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
        const n = ++turn; /* اللي فعّل من اللينك وفتح الصفحة تاني: التصريح القديم لسه مكتوب فيه إنه مش متفعّل، والقواعد بترفضه */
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
  /* نفس صلاحيات firestore.rules عشان التجربة تبقى حقيقية */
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
  /* أرقام وهمية للتجربة */
  const M = (b, total, pays, due) => { const month = all['brands/' + b].months[0]; all[`money/${b}_${month}`] = { brand: b, month, total, cur: 'جنيه', due: plus(today(), due), pays: pays.map(([n, d]) => ({ n, d: plus(today(), d) })), note: '' }; };
  M('demo1', 1000, [[1000, -13]], -13); M('demo2', 2000, [[1000, -6]], 9);
  all[`brands/demo3/reports/${all['brands/demo3'].months[0]}`] = { sum: 'ده ملخص تجريبي للشهر.\nبيتكتب فيه اللي حصل واللي اتعلمناه.', next: 'ده نص تجريبي لخطة الشهر الجاي.', nums: { fol: [1200, 1100], reach: [8000, 9000] }, by: 'account@demo', at: Date.now() };
  return all;
}
