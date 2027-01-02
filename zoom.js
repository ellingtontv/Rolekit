(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, WIN = root.classList.contains('winter');   // зимой — winter.css и папка winter/
  const first = document.querySelector('.z-home .z-world img'); if (first && !WIN) first.src = 'frames/home-2x.webp';
  if (!still) root.classList.add('js');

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
  // планшет: первый кадр — та же панель F5, остальные (p-*) не зависят от времени года и лежат в frames/. Снимает Идеи/Сайт-планшет/make.py
  SHOTS.tablet = { end: 12.6, still: 5.6,
    frames: [[0, 'f5-open', P], [1.2, 'p-home', HOME], [3.3, 'p-law', HOME], [5.4, 'p-map', HOME], [8.5, 'p-s1', HOME], [8.72, 'p-s2', HOME], [8.94, 'p-s3', HOME], [9.16, 'p-s4', HOME], [9.38, 'p-s5', HOME]],
    cur: [[0, 700, 430, 0], [.2, 858, 114, 600], [1.9, 317, 541, 800], [4.1, 804, 118, 800], [7.2, 250, 125, 800], [9.7, 300, 168, 500]], clicks: [1.08, 3.18, 5.28, 8.25],
    cams: [{ t: 0, b: [538, 2, 572, 480], m: [620, 2, 400, 370] }, { t: 1.2, b: [155, 15, 810, 670], m: [165, 180, 440, 405] }, { t: 3.3, b: [155, 15, 810, 670], m: [420, 30, 535, 492] },
      { t: 7.2, b: [155, 15, 810, 670], m: [165, 25, 480, 442] }, { t: 10, b: [155, 15, 810, 670], m: [420, 30, 535, 492] }] };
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
      imgs.forEach((i, k) => { if (!i) return; const ok = () => { ready.add(k); if (!raf) { shown = null; draw(true); } }; const n = S.frames[k][1]; i.src = `${n[0] === 'i' || WIN && n[0] !== 'p' ? 'winter' : 'frames'}/${n}-${q}x.webp${/^(f5|k)-/.test(n) ? '?v=2' : ''}`; i.decode().then(ok, ok); });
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
