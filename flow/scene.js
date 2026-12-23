/* الحاجات العايمة: مشهد صفحة الدخول، خلفية النظام، والاحتفال لما كارت يتنشر */
const Scene = (() => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement;
  const saved = () => { try { return localStorage.getItem('flow-motion') || ''; } catch { return ''; } };
  const moving = () => (saved() || (mq.matches ? 'off' : 'on')) === 'on';
  const arrow = '<path d="M14 74C30 60 40 70 54 52S78 34 92 20" /><path d="M74 18h20v20" />';
  /* [الاسم، مكانه على الكمبيوتر ٪، مكانه على الموبايل ٪، العمق، الميل، الشكل] */
  const PIECES = [
    ['post', [15, 21], [15, 47], 1, -8, `<div class="ph"><svg viewBox="0 0 108 92">${arrow}</svg></div><i></i><i></i>`],
    ['reel', [47, 19], [85, 48], 1.25, 6, '<span class="play"></span><i class="prog"></i>'],
    ['day', [80, 23], null, .8, 5, '<b></b><strong></strong>'],
    ['say', [18, 81], null, 1.15, -3, 'ممكن نكبّر اللوجو؟'],
    ['job', [50, 84], null, 1.35, 2, '<div><b>ريل 3</b><span></span></div><em></em>'],
    ['done', [82, 78], null, .9, 7, '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>'],
    ['bit', [33, 9], [33, 16], .4, 20, ''], ['bit ring', [93, 45], [66, 14], .5, 0, ''], ['bit', [4, 52], [30, 88], .45, -15, ''], ['bit ring', [66, 7], null, .35, 0, ''], ['bit', [68, 93], [68, 90], .5, 35, '']
  ];
  const STEPS = [['الفكرة والنص', 20], ['التنفيذ', 45], ['المراجعة', 65], ['موافقة العميل', 82], ['اتنشر', 100]];
  let box, list = [], raf = 0, last = 0, step = 0, tick = 0, held = null; const ptr = { x: 0, y: 0, on: false };

  function build() {
    box = document.getElementById('scene');
    box.innerHTML = `<svg class="grow" viewBox="0 0 800 900" preserveAspectRatio="none"><path pathLength="1" d="M-20 860C120 800 150 560 300 590S470 420 560 440 700 250 830 60"/></svg>` + PIECES.map(p => `<div class="fl ${p[0]}">${p[5]}</div>`).join('');
    const now = new Date(); box.querySelector('.day b').textContent = now.toLocaleDateString('ar-EG', { month: 'long' }); box.querySelector('.day strong').textContent = now.getDate();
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
  const SKY = ['<rect x="8" y="8" width="84" height="84" rx="14"/><path d="M24 66c14-10 18 0 28-12s14-10 24-20M62 32h16v16"/>', '<rect x="24" y="4" width="52" height="92" rx="13"/><path d="M43 38v24l20-12z"/>', '<path d="M14 18h72a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8H42L24 86V70H14a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z"/>', '<rect x="8" y="16" width="84" height="76" rx="13"/><path d="M8 40h84M30 6v18M70 6v18"/>'];
  function sky() { document.getElementById('sky').innerHTML = [0, 1, 2, 3, 0, 2].map((s, i) => `<svg viewBox="0 0 100 100" class="s${i + 1}">${SKY[s]}</svg>`).join(''); }
  return { start() { build(); sky(); apply(); }, show() { layout(); run(); }, apply, burst };
})();
