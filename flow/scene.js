/* الحاجات العايمة: مشهد صفحة الدخول، خلفية النظام، والاحتفال لما كارت يتنشر */
const Scene = (() => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement;
  const saved = () => { try { return localStorage.getItem('flow-motion') || ''; } catch { return ''; } };
  const moving = () => (saved() || (mq.matches ? 'off' : 'on')) === 'on';
  /* أيقونات مجسمة: نفس الشكل متكرر تحت بعضه بيدّي سُمك، وفوقه لمعة */
  const GEM = {
    bolt: '<path d="M58 6 22 56h22l-8 38 42-54H54z"/>', play: '<path d="M30 20v60l50-30z"/>', heart: '<path d="M50 86C22 66 10 50 10 34a20 20 0 0 1 40-6 20 20 0 0 1 40 6c0 16-12 32-40 52z"/>',
    arrow: '<path class="ln" d="M12 78C26 62 36 72 50 54S72 36 84 22M62 18h26v26"/>', check: '<path class="ln" d="M18 52l22 22 42-46"/>',
    mega: '<path d="M14 40h20L78 16v68L34 62H14z"/><path d="M28 64h16l6 26H34z"/><path class="ln thin" d="M90 38q7 12 0 24"/>', star: '<path d="M50 4c5 30 16 41 46 46-30 5-41 16-46 46-5-30-16-41-46-46 30-5 41-16 46-46z"/>'
  };
  const gem = (n, d = 9) => `<svg class="gem" viewBox="-12 -10 124 134">${Array.from({ length: d }, (_, i) => `<g class="sd" transform="translate(${((d - i) * .5).toFixed(1)} ${((d - i) * 1.5).toFixed(1)})">${GEM[n]}</g>`).join('')}<g class="fc">${GEM[n]}</g><g class="hl">${GEM[n]}</g></svg>`;
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gF" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#e3d2ff"/><stop offset=".42" stop-color="#a676ff"/><stop offset="1" stop-color="#6a2fe0"/></linearGradient><linearGradient id="gFl" gradientUnits="userSpaceOnUse" x1="10" y1="10" x2="70" y2="96"><stop offset="0" stop-color="#e3d2ff"/><stop offset=".42" stop-color="#a676ff"/><stop offset="1" stop-color="#6a2fe0"/></linearGradient></defs></svg>';
  /* [الاسم، مكانه على الكمبيوتر ٪، مكانه على الموبايل ٪، العمق، الميل، الشكل] */
  const PIECES = [
    ['post gl', [13, 24], [13, 50], 1, -8, `<div class="ph">${gem('arrow')}</div><i></i><i></i>`],
    ['reel gl', [88, 50], [87, 50], 1.25, 6, `${gem('play')}<i class="prog"></i>`],
    ['day gl', [84, 17], null, .8, 5, '<b></b><strong></strong>'],
    ['say gl', [14, 87], null, 1.15, -3, 'كبّر اللوجو سيكا'],
    ['job gl', [50, 91], null, 1.35, 2, `<div><b>ريل 3</b><span></span></div><em></em><u>${gem('check', 6)}</u>`],
    ['g3', [10, 57], null, 1.1, -14, gem('bolt')], ['g3 big', [86, 83], null, .95, 9, gem('mega')], ['g3 sm', [31, 12], null, .5, 12, gem('heart', 7)],
    ['bit', [68, 8], [67, 13], .4, 0, gem('star', 0)], ['bit s', [27, 40], [8, 91], .45, 0, gem('star', 0)], ['bit s', [73, 68], [92, 90], .5, 0, gem('star', 0)]
  ];
  const STEPS = [['الفكرة والنص', 20], ['التنفيذ', 45], ['المراجعة', 65], ['موافقة العميل', 82], ['اتنشر', 100]];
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

  /* الماوس: السهم نفسه من CSS عشان ميتأخرش، ومعاه نور هادي وراه وشرارة مع كل دوسة */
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

  /* موسيقى الافتتاح: صوت بس. لحننا theme.mp3، أو ملف العضو من جهازه (بيتحفظ على الجهاز ده وما بيترفعش لأي مكان).
     المتصفح بيمنع الصوت قبل أول دوسة، فبتبدأ لوحدها لو مسموح، أو مع أول دوسة */
  const song = () => { try { return localStorage.getItem('flow-music') || ''; } catch { return ''; } }, once = k => { try { return k ? sessionStorage.setItem('flow-played', '1') : sessionStorage.getItem('flow-played'); } catch { return ''; } };
  const disk = (mode, run) => new Promise((ok, no) => { const o = indexedDB.open('flow-music', 1); o.onupgradeneeded = () => o.result.createObjectStore('f'); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction('f', mode), r = run(t.objectStore('f')); t.oncomplete = () => { o.result.close(); ok(r.result); }; t.onerror = t.onabort = () => { o.result.close(); no(t.error); }; }; });
  const mine = () => disk('readonly', s => s.get('tune')).catch(() => null);
  /* الملف لازم يشتغل فعلًا قبل ما يتحفظ */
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
  const buttons = () => document.querySelectorAll('[data-music]').forEach(b => { const on = playing(); b.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z${on ? 'M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11' : 'M16 9.500l5 5M21 9.500l-5 5'}"/></svg>`; const t = on ? 'وقّف الموسيقى' : 'شغّل الموسيقى'; b.title = t; b.setAttribute('aria-label', t); });
  function music() { addEventListener('click', e => { if (e.target.closest?.('[data-music]')) playing() ? hush() : play(); }); buttons(); if (song() !== 'off' && !once()) play(); document.addEventListener('visibilitychange', () => { if (document.hidden && playing()) hush(); }); }
  return { start() { build(); sky(); apply(); mouse(); music(); }, show() { layout(); run(); }, apply, burst, mouse, song, hush, buttons, drop, mine, setTune };
})();
