(() => {
  const root = document.documentElement, NS = 'http://www.w3.org/2000/svg';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, WIN = root.classList.contains('winter');   // зимой — winter.css и папка winter/
  const first = document.querySelector('.z-home .z-world img'); if (first && !WIN) first.src = 'frames/home-2x.webp';
  if (!still) root.classList.add('js');

  // ── Круг J. Иконки — из плагина (ui/rolekit_ui.js, RK_ICONS) ──
  const I = {
    wave: 'M7 12V6.5a1.5 1.5 0 0 1 3 0V11M10 10.5V4.5a1.5 1.5 0 0 1 3 0V10.5M13 10.5V5.5a1.5 1.5 0 0 1 3 0V11.5M16 11.5V8.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.5a6 6 0 0 1-5-2.7L4 14.6a1.5 1.5 0 0 1 2.4-1.7L7 14',
    steps: 'M10 6h10M10 12h10M10 18h10M4.5 5.5l1 1 2-2M4.5 11.5l1 1 2-2M5 18h1',
    talk: 'M4 5h16v11H9l-5 4zM8 9.5h8M8 12.5h5',
    cuffs: 'M7 10a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9zM17 10a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9zM8 10l2-3h4l2 3',
    mega: 'M3 10v4h3l8 5V5l-8 5zM17.5 9a4 4 0 0 1 0 6M20 6.5a7.5 7.5 0 0 1 0 11',
    folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18',
    rights: 'M12 3v18M6 21h12M5 7h14M5 7l-2.5 6a2.5 2.5 0 0 0 5 0zM19 7l-2.5 6a2.5 2.5 0 0 0 5 0z'
  };
  const ITEMS = [['wave', 'Приветствие'], ['steps', 'Арест', '8 шаг.'], ['talk', 'Доклад', 'в рацию', 1], ['cuffs', 'Наручники'],
    ['steps', 'Штраф', '4 шаг.'], ['mega', 'Погоня:', 'мегафон', 1], ['folder', 'Транспорт'], ['rights', 'Права', 'задержанного', 1]];
  const CUFFS = 3;
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
  const sec = document.querySelector('.z-ring'), svg = sec.querySelector('svg'), rim = svg.querySelector('.rim');
  if (WIN) { const f = document.createElementNS(NS, 'image'); for (const [k, v] of Object.entries({ href: 'winter/rime.webp', x: -210, y: -210, width: 420, height: 420, class: 'rime' })) f.setAttribute(k, v); svg.querySelector('.disc').after(f); }
  const hubT = svg.querySelector('.hub-t'), logs = [...sec.querySelectorAll('.z-log p')], host = svg.querySelector('.items');
  const items = ITEMS.map(([ic, a, b, name], i) => {
    const ang = (i * 45 - 90) * Math.PI / 180, x = Math.cos(ang) * 150, y = Math.sin(ang) * 150;
    const pos = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, host), g = el('g', { class: 'it' }, pos);
    const mv = el('g', { class: 'mv', style: `--dx:${(-x * .45).toFixed(1)}px;--dy:${(-y * .45).toFixed(1)}px` }, g);
    el('circle', { class: 'spot', r: 50 }, mv);
    el('path', { class: 'ic', d: I[ic], transform: `translate(-12 ${b ? -32 : -26})` }, mv);
    const t1 = el('text', { y: b ? 8 : 15 }, mv); t1.textContent = a;
    if (b) { const t2 = el('text', { y: 23, class: name ? '' : 'st' }, mv); t2.textContent = b; }
    return { g, name: name ? a + ' ' + b : a };
  });
  let scrollSel = CUFFS, hover = -1;
  function select() {
    const s = hover >= 0 ? hover : scrollSel;
    items.forEach((it, i) => it.g.classList.toggle('on', i === s));
    hubT.textContent = s < 0 ? 'RoleKit' : items[s].name.replace('Погоня: ', '').replace(/^./, c => c.toUpperCase()).replace('Права задержанного', 'Права');
  }
  // направление от центра, как в игре: попадать точно не нужно
  svg.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = svg.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) / r.width * 460;
    let h = d < 72 || d > 215 ? -1 : Math.round((Math.atan2(dy, dx) * 180 / Math.PI + 450) % 360 / 45) % 8;
    if (h >= 0 && items[h].g.classList.contains('off')) h = -1;
    if (h !== hover) { hover = h; select(); }
  });
  svg.addEventListener('pointerleave', () => { hover = -1; select(); });
  function build(p) {                       // p: 0 — пусто, 1 — собран
    rim.style.strokeDashoffset = 1 - Math.min(1, p / .5);
    items.forEach((it, i) => it.g.classList.toggle('off', p < .04 + i * .06));
    scrollSel = p >= .58 ? CUFFS : -1;
    logs.forEach((l, i) => l.classList.toggle('off', p < .7 + i * .13));
    select();
  }
  if (still) select();
  else {
    build(0);
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return;
      o.disconnect(); const t0 = performance.now();
      const run = t => { const p = Math.min(1, Math.max(0, t - t0) / 1900); build(p); if (p < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    }, { threshold: .35 }).observe(svg);
  }

  // ── Показ интерфейса: снимки настоящего RoleKit (2x/3x) на векторном фоне, курсор — SVG.
  // Координаты — в «экране» 1120×700. b — рамка камеры, m — она же для узкого экрана. ──
  const P = [530, 0, 590, 700], C = [0, 0, 720, 270], D = [320, 190, 480, 250];       // где лежит снимок
  const SHOTS = {
    f5: { end: 8.6, still: 3,
      frames: [[.5, 'f5-open', P], [2.1, 'f5-t1', P], [2.3, 'f5-t2', P], [2.5, 'f5-t3', P], [2.7, 'f5-t4', P], [4.6, 'f5-c1', C], [5.6, 'f5-c2', C], [6.6, 'f5-c3', C]],
      cur: [[0, 430, 560, 0], [1.1, 677, 170, 700], [3.6, 720, 250, 600], [4.6, 470, 190, 900]], clicks: [1.85, 4.4],
      cams: [{ t: 0, b: [538, 2, 572, 345], m: [544, 2, 385, 345] }, { t: 4.6, b: [0, 0, 725, 265], m: [0, 0, 440, 250] }] },
    codex: { end: 12.4, still: 3.4,
      frames: [[0, 'f5-open', P], [1.1, 'k-open', P], [2.6, 'k-t1', P], [2.8, 'k-t2', P], [3, 'k-t3', P], [3.2, 'k-t4', P], [5, 'k-add', P], [6.7, 'k-id0', D], [7.3, 'k-id1', D], [7.6, 'k-id2', D], [8.4, 'k-why', D], [11.6, '', D]],
      cur: [[0, 600, 420, 0], [.3, 761, 120, 600], [1.6, 677, 214, 600], [4.1, 1053, 333, 650], [5.7, 1024, 336, 500], [6.7, 850, 470, 700], [10.4, 463, 398, 700]], clicks: [.95, 2.25, 4.8, 6.5, 11.4],
      cams: [{ t: 0, b: [538, 2, 572, 480], m: [544, 50, 400, 400] }, { t: 4, b: [538, 2, 572, 480], m: [728, 130, 385, 385] }, { t: 6.7, b: [325, 192, 470, 246], m: [325, 192, 470, 246] }] }
  };
  const HOME = [0, 0, 1120, 700];
  SHOTS.home = { end: 8.4, still: 0, frames: [[0, 'home', HOME], [2.4, 'home-r', HOME], [4.8, 'home', HOME], [6.4, 'home-p', HOME]],
    cur: root.classList.contains('winter') ? [[0, 700, 560, 0], [1.3, 1041, 304, 700], [3.8, 1007, 304, 500], [5.6, 398, 285, 700]] : [[0, 700, 560, 0], [1.3, 1033, 283, 700], [3.8, 980, 283, 500], [5.6, 398, 285, 700]], clicks: [2.25, 4.65], cams: [{ t: 0, b: HOME, m: HOME }] };
  // ледяной круг Pro: сценарий раскрывается веером. Снимки лежат в winter/ и видны круглый год
  SHOTS.ice = { end: 8.4, still: 6,
    frames: [[0, '', HOME], [.6, 'i-open', HOME], [2.35, 'i-arr', HOME], [4.45, 'i-f0', HOME], [4.75, 'i-f1', HOME], [5.1, 'i-f2', HOME], [7.4, '', HOME]],
    cur: [[0, 560, 350, 0], [1.9, 647, 263, 600], [4, 575, 92, 550], [4.55, 650, 98, 300], [4.85, 738, 142, 400]], clicks: [.6, 7.4],
    cams: [{ t: 0, b: [325, 0, 582, 588], m: [325, 0, 582, 588] }] };
  // смена: запись → аресты и штрафы → журнал → отчёт
  SHOTS.shift = { end: 14.2, still: 5,
    frames: [[0, 's-0', HOME], [.7, 's-rec', HOME], [2.6, 's-arr', HOME], [4.5, 's-tic', HOME], [6.3, 's-stop', HOME], [8, 's-gal', HOME], [9.8, 's-rep', HOME], [11.9, 's-cop', HOME]],
    cur: [[0, 1112, 695, 0], [7.9, 700, 480, 0], [8.7, 791, 116, 700], [10.8, 577, 564, 700]], clicks: [9.65, 11.75],
    cams: [{ t: 0, b: [140, 28, 840, 672], m: [145, 390, 400, 310] }, { t: 3.4, b: [545, 370, 430, 330], m: [575, 390, 400, 310] }, { t: 6, b: [140, 28, 840, 672], m: [360, 160, 400, 310] },
      { t: 8, b: [235, 70, 880, 560], m: [240, 90, 560, 430] }, { t: 9.8, b: [240, 125, 480, 480], m: [245, 145, 415, 460] }, { t: 12.4, b: [235, 90, 880, 600], m: [245, 145, 415, 460] }] };
  const narrow = matchMedia('(max-width: 860px)');
  document.querySelectorAll('[data-zoom]').forEach(box => {
    const S = SHOTS[box.dataset.zoom], stage = box.querySelector('.z-stage'), world = stage.querySelector('.z-world'), cur = stage.querySelector('.z-cur');
    const steps = [...box.querySelectorAll('.z-steps button')], at = steps.map(b => +b.dataset.t), btn = box.querySelector('.z-play');
    let t = still ? S.still : 0, cam = null, shown = null, point = null, seen = false, stopped = still, raf = 0, last = 0, imgs = null, q = 0; const ready = new Set();
    steps.forEach(b => b.append(document.createElement('i')));
    const camAt = () => S.cams.filter(c => c.t <= t).pop();
    const fit = c => { const [x, y, w, h] = narrow.matches ? c.m : c.b, W = stage.clientWidth, H = stage.clientHeight; return { x, y, w, h, W, H, s: Math.max(Math.min(W / w, H / h), W / 1120, H / 700) }; };
    function aim(c, glide) {
      const { x, y, w, h, W, H, s } = fit(c), cl = (m, v, full) => Math.max(0, Math.min(full - v, m - v / 2));
      world.classList.toggle('glide', glide && !still);
      world.style.transform = `translate(${-cl(x + w / 2, W / s, 1120) * s}px,${-cl(y + h / 2, H / s, 700) * s}px) scale(${s})`;
      cam = c;
    }
    // берём 3x только когда 2x не хватит на этом экране
    function load() {
      const need = Math.max(...S.cams.map(c => fit(c).s)) * devicePixelRatio > 2.15 ? 3 : 2;
      if (q >= need) return; q = need;
      if (!imgs) imgs = S.frames.map(([, n, r]) => {
        if (!n) return null;
        const i = new Image(); i.alt = ''; i.decoding = 'async'; i.style.cssText = `left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px`;
        world.insertBefore(i, cur); return i;
      });
      imgs.forEach((i, k) => { if (!i) return; const ok = () => { ready.add(k); if (!raf) { shown = null; draw(true); } }; i.src = `${WIN || S.frames[k][1][0] === 'i' ? 'winter' : 'frames'}/${S.frames[k][1]}-${q}x.webp`; i.decode().then(ok, ok); });
    }
    function draw(jump) {
      const c = camAt(); if (c !== cam || jump) aim(c, !jump);
      const k = S.frames.filter(f => f[0] <= t).length - 1;
      if (imgs && k !== shown && (!imgs[k] || ready.has(k))) { imgs.forEach((i, n) => i && i.classList.toggle('on', n === k)); shown = k; }
      const m = S.cur.filter(p => p[0] <= t).pop();
      if (m !== point) { point = m; cur.style.transition = jump || still ? 'none' : `transform ${m[3]}ms cubic-bezier(.4,0,.2,1)`; cur.style.transform = `translate(${m[1]}px,${m[2]}px)`; }
      cur.classList.toggle('down', S.clicks.some(v => t >= v - .12 && t < v + .08));
      const n = at.filter(a => a <= t).length - 1;
      steps.forEach((b, i) => {
        b.setAttribute('aria-current', String(i === n));
        b.lastChild.style.transform = `scaleX(${i === n ? Math.min(1, (t - at[i]) / ((at[i + 1] || S.end) - at[i])) : 0})`;
      });
    }
    function tick(now) {
      const d = Math.min(.1, Math.max(0, now - last) / 1000), k = S.frames.filter(f => f[0] <= t + d).length - 1; last = now;
      if (k < 0 || !S.frames[k][1] || ready.has(k)) t += d;          // снимок ещё грузится — ждём, а не мигаем пустотой
      if (t >= S.end) { t = 0; draw(true); } else draw(false);
      raf = requestAnimationFrame(tick);
    }
    function icon() {
      btn.setAttribute('aria-label', raf ? 'Приостановить показ' : 'Продолжить показ');
      btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${raf ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4v16l13-8Z'}"/></svg>`;
    }
    const pause = () => { cancelAnimationFrame(raf); raf = 0; icon(); };
    const go = () => { if (seen && !stopped && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); icon(); } };
    btn.onclick = () => { stopped = !!raf; if (stopped) pause(); else { seen = true; go(); } };
    steps.forEach((b, i) => b.onclick = () => { t = at[i] + .01; draw(true); if (!still) { stopped = false; seen = true; go(); } });
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { load(); shown = null; draw(true); o.disconnect(); } }, { rootMargin: '1400px' }).observe(stage);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? go() : pause(); }, { threshold: .35 }).observe(stage);
    document.addEventListener('visibilitychange', () => document.hidden ? pause() : go());
    new ResizeObserver(() => { if (imgs) load(); draw(true); }).observe(stage);
    icon(); draw(true);
  });

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: .15 });
  document.querySelectorAll('.z-in').forEach(e => io.observe(e));
})();
