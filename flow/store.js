/* مكان الحفظ: Firebase للتيم، أو المتصفح لنسخة التجربة. الاتنين بنفس الدوال. */
async function firebaseStore(cfg) {
  const [A, U, D] = await Promise.all(['app', 'auth', 'firestore'].map(s => import(`https://www.gstatic.com/firebasejs/13.5.1/firebase-${s}.js`)));
  const app = A.initializeApp(cfg), auth = U.getAuth(app), db = D.getFirestore(app), ref = p => D.doc(db, p);
  auth.languageCode = 'ar';
  let tell; const map = u => u && { email: (u.email || '').toLowerCase(), name: u.displayName || '', verified: u.emailVerified };
  const row = d => { const v = d.data({ serverTimestamps: 'estimate' }); if (v.at?.toMillis) v.at = v.at.toMillis(); return { ...v, id: d.id }; };
  const keep = on => U.setPersistence(auth, on ? U.browserLocalPersistence : U.browserSessionPersistence);
  return {
    demo: false,
    onUser(cb) { tell = cb; U.onAuthStateChanged(auth, u => cb(map(u))); },
    async google(on) { await keep(on); const g = new U.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' }); return U.signInWithPopup(auth, g); },
    async signIn(mail, pass, on) { await keep(on); return U.signInWithEmailAndPassword(auth, mail, pass); },
    async signUp(mail, pass, on) { await keep(on); const r = await U.createUserWithEmailAndPassword(auth, mail, pass); try { await U.sendEmailVerification(r.user); } catch (e) { console.error(e); throw Object.assign(Error('verify-not-sent'), { code: 'verify-not-sent' }); } },
    resend: () => U.sendEmailVerification(auth.currentUser),
    async verified() { await auth.currentUser.reload(); await auth.currentUser.getIdToken(true); tell(map(auth.currentUser)); return auth.currentUser.emailVerified; },
    reset: mail => U.sendPasswordResetEmail(auth, mail),
    signOut: () => U.signOut(auth),
    doc: (p, cb, er) => D.onSnapshot(ref(p), s => cb(s.exists() ? row(s) : null), er),
    col(p, cb, er, o = {}) {
      const c = []; if (o.where) c.push(D.where(o.where[0], '==', o.where[1])); if (o.latest) c.push(D.orderBy('at', 'desc'), D.limit(o.latest));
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
  const key = 'random-flow-demo-3', ses = 'random-flow-demo-user', subs = new Set(); let all, tell;
  try { all = JSON.parse(localStorage.getItem(key)); } catch { }
  if (!all) all = demoData();
  const copy = v => JSON.parse(JSON.stringify(v)), me = () => { try { return sessionStorage.getItem(ses) || ''; } catch { return ''; } };
  const user = () => { const e = me(), m = all['members/' + e]; return m ? { email: e, name: m.name, verified: true } : null; };
  const watch = g => { subs.add(g); queueMicrotask(() => subs.has(g) && g()); return () => subs.delete(g); };
  const kids = p => Object.entries(all).filter(([k]) => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/')).map(([k, v]) => ({ ...copy(v), id: k.split('/').pop() }));
  /* نفس صلاحيات firestore.rules عشان التجربة تبقى حقيقية */
  const allow = (p, v) => {
    const u = all['members/' + me()]; if (u?.role === 'admin') return;
    const m = p.match(/^brands\/([^/]+)\/(cards|log)\//), ok = m && u?.brands.includes(m[1]) && v && (m[2] === 'log' ? !all[p] : v.stage <= 2 && !(all[p]?.stage > 2));
    if (!ok) throw Error('permission-denied');
  };
  addEventListener('storage', e => { if (e.key === key && e.newValue) { all = JSON.parse(e.newValue); [...subs].forEach(s => s()); } });
  return {
    demo: true, people: () => kids('members'),
    onUser(cb) { tell = cb; cb(user()); },
    enter(e) { sessionStorage.setItem(ses, e); tell(user()); },
    async signOut() { sessionStorage.removeItem(ses); tell(null); },
    doc: (p, cb) => watch(() => cb(all[p] ? { ...copy(all[p]), id: p.split('/').pop() } : null)),
    col: (p, cb, er, o = {}) => watch(() => { let l = kids(p); if (o.where) l = l.filter(x => x[o.where[0]] === o.where[1]); if (o.latest) l = l.sort((a, b) => b.at - a.at).slice(0, o.latest); cb(l); }),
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
  const all = {}, team = { content: 'content@demo', design: 'design@demo', video: 'video@demo' }, ids = ['demo1', 'demo2', 'demo3'];
  [['manager@demo', 'مدير تجريبي', 'admin', 'مدير', []], ['content@demo', 'كونتنت تجريبي', 'team', 'كونتنت', ids], ['design@demo', 'مصمم تجريبي', 'team', 'مصمم', ids], ['video@demo', 'مونتير تجريبي', 'team', 'مونتير', ids.slice(0, 2)]]
    .forEach(([e, name, role, job, brands]) => all['members/' + e] = { name, role, job, brands });
  [['demo1', 'كافيه تجريبي', 0, -13, 8, 4, [5, 4, 3, 2, 1, 1]], ['demo2', 'عيادة تجريبية', 3, -6, 12, 8, [2, 1, 1, 0]], ['demo3', 'متجر تجريبي', 5, -21, 8, 4, [5, 5, 5, 5, 5, 4, 3, 3, 2, 1]]].forEach(([b, name, color, off, p, r, stages]) => {
    const start = plus(today(), off), m = makeMonth(start, p, r, team);
    all['brands/' + b] = { name, color, months: [start], archived: false, team, links: {}, notes: '' };
    Object.entries(m.cards).forEach(([id, c], i) => {
      c.stage = stages[i] ?? 0; const s = c.stage;
      if (s) { c.who = c.type === 'ريل' ? team.video : team.design; c.text = 'نص تجريبي للكارت'; c.caption = 'كابشن تجريبي'; }
      c.moved = plus(today(), -((i * 3 + color) % 5));
      if (s > 1) c.file = 'https://example.com/file'; if (s > 4) c.post = 'https://example.com/post';
      if (s === 3) { const d = new Date(Date.now() - (i % 2 ? 52 : 9) * 36e5); c.sent = iso(d) + `T${pad(d.getHours())}:00`; }
      all[`brands/${b}/cards/${id}`] = c;
      if (s && i < 5) all[`brands/${b}/log/l${i}`] = { card: id, title: c.title, kind: 'move', text: ST[s].n, by: s > 2 ? 'manager@demo' : c.who, at: Date.now() - (i * 7 + off * -1) * 36e5 / 2 };
    });
    Object.entries(m.steps).forEach(([id, s]) => all[`brands/${b}/steps/${id}`] = { ...s, done: s.end < today() });
  });
  return all;
}
