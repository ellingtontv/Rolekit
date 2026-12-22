(() => {
  const nav = document.querySelector('nav');
  const burger = document.querySelector('.burger');
  function menu(show) {
    nav.classList.toggle('open', show);
    burger.setAttribute('aria-expanded', String(show));
  }
  burger.onclick = () => menu(!nav.classList.contains('open'));
  document.addEventListener('click', e => { if (!burger.contains(e.target)) menu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

  const shot = document.querySelector('.scene .shot');
  const tabs = document.querySelectorAll('[data-view]');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
    const id = tab.dataset.view;
    const title = tab.querySelector('span').textContent;
    const home = id === 'evening';
    document.querySelector('#game .launcher').hidden = !home;
    document.querySelector('.scene').hidden = home;
    document.querySelector('.product').dataset.active = id;
    document.querySelector('#caption').textContent = tab.dataset.caption;
    if (home || document.querySelector('.product.has-reel')) return;
    shot.className = 'shot ' + id;
    shot.setAttribute('aria-label', 'Увеличить скриншот — ' + title);
    shot.firstElementChild.alt = title;
    shot.firstElementChild.src = 'screenshots/v2_' + id + '.png';
  }));
  // ── Живые ролики вместо скринов (сняты с настоящего интерфейса). Вкладки листаются сами,
  // под активной бежит полоска; кликнул сам — автолистание выключается, ролик крутится по кругу.
  // Грузится только видимый ролик и следующий; вне экрана и на скрытой вкладке — пауза.
  // «Уменьшить движение» в системе — без автозапуска, на месте остаются кадры-постеры.
  function makeReel(reel, tabs, key, onAuto) {
    if (!reel || !tabs.length) return;
    const host = reel.parentElement;
    const vids = [...reel.querySelectorAll('video')];
    const order = [...tabs].map(t => t.dataset[key]);
    let paused = false;
    const still = navigator.connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cur = order[0], auto = !still, inView = false, raf = 0;
    host.classList.add('has-reel');
    reel.hidden = false;
    tabs.forEach(t => { const bar = document.createElement('i'); bar.className = 'prog'; t.append(bar); });
    const vid = id => vids.find(v => v.dataset.reel === id);
    const tabOf = id => [...tabs].find(t => t.dataset[key] === id);
    const load = v => { if (v && v.preload !== 'auto') { v.preload = 'auto'; v.load(); } };
    function progress() {
      cancelAnimationFrame(raf);
      const v = vid(cur), bar = tabOf(cur)?.querySelector('.prog');
      if (bar && v && v.duration) bar.style.transform = `scaleX(${auto ? v.currentTime / v.duration : 0})`;
      if (auto && v && !v.paused) raf = requestAnimationFrame(progress);
    }
    function play() {
      const v = vid(cur);
      if (!v || still || paused || !inView || document.hidden) return;
      load(v); v.loop = !auto;
      v.play().then(progress).catch(() => {});
    }
    function show(id) {
      paused = false; cur = id;
      vids.forEach(v => { const on = v.dataset.reel === id; v.hidden = !on; if (!on) { v.pause(); v.currentTime = 0; } });
      tabs.forEach(t => { const b = t.querySelector('.prog'); if (b) b.style.transform = 'scaleX(0)'; });
      const v = vid(id);
      if (v) { v.currentTime = 0; play(); }
    }
    vids.forEach(v => v.addEventListener('ended', () => {
      if (!auto) return;
      const next = order[(order.indexOf(cur) + 1) % order.length];
      tabs.forEach(t => t.setAttribute('aria-pressed', String(t.dataset[key] === next)));
      if (onAuto) onAuto(tabOf(next));
      show(next);
    }));
    tabs.forEach(t => t.addEventListener('click', e => {
      if (e.isTrusted) { auto = false; host.classList.add('manual'); }
      show(t.dataset[key]);
    }));
    new IntersectionObserver(([en]) => {
      inView = en.intersectionRatio >= .25;
      if (inView) play(); else vids.forEach(v => v.pause());
    }, { threshold: 0.25 }).observe(reel);
    document.addEventListener('visibilitychange', () => { if (document.hidden) vids.forEach(v => v.pause()); else play(); });
    if (!still) {
      const toggle = document.createElement('button');
      toggle.className = 'playToggle';
      reel.append(toggle);
      const update = () => {
        const stopped = vid(cur).paused;
        toggle.setAttribute('aria-label',stopped ? 'Воспроизвести видео' : 'Приостановить видео');
        const path = stopped ? 'M7 4v16l13-8Z' : 'M6 4h4v16H6zM14 4h4v16h-4z';
        toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
      };
      vids.forEach(v=>['play','pause'].forEach(event=>v.addEventListener(event,update)));
      update();
    }
    reel.addEventListener('click', () => {                          // клик по ролику — пауза / продолжить
      const v = vid(cur); if (!v || still) return;
      paused = !v.paused; if (!paused) { inView = true; play(); } else { v.pause(); cancelAnimationFrame(raf); }
    });
  }
  makeReel(document.querySelector('.product .reel'), tabs, 'view', tab => {
    document.querySelector('#caption').textContent = tab.dataset.caption;
    document.querySelector('.product').dataset.active = tab.dataset.view;
  });

  const viewer = document.querySelector('#viewer');
  document.querySelectorAll('.shot').forEach(btn => btn.addEventListener('click', () => {
    const img = viewer.querySelector('img');
    img.src = btn.firstElementChild.src;
    img.alt = btn.firstElementChild.alt;
    viewer.showModal();
  }));
  document.querySelector('.expand').onclick = () => shot.click();
  viewer.onclick = () => viewer.close();

  const lines = document.querySelector('#lines');
  const chat = document.querySelector('.chat');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const anim = () => !motion.matches;

  // ── Персонаж: подставляется в отыгровки, как {nick} {rank} {faction} в RoleKit ──
  const field = id => document.getElementById(id);
  const DEF = { nick: 'Robertt_Ellington', rank: 'Подполковник', fac: 'ФСБ' };
  const me = () => ({
    nick: field('f-nick').value.trim() || DEF.nick,
    rank: field('f-rank').value.trim() || DEF.rank,
    fac: field('f-fac').value.trim() || DEF.fac
  });
  const fill = t => { const v = me(); return t.replace(/\{nick\}/g, v.nick).replace(/\{rank\}/g, v.rank).replace(/\{fac\}/g, v.fac); };

  // ситуация (серым, это не строка чата) и строки, которые RoleKit отправит
  const situations = [
    ['Удостоверение', 'Ситуация: гражданин просит показать удостоверение', [
      'Здравия желаю! {rank} {fac} — {nick}.',
      '/me достал удостоверение из кармана',
      '/do Удостоверение в руке.']],
    ['Доклад', 'Ситуация: диспетчер запрашивает обстановку', [
      '/me нажал на кнопку рации',
      '/r {rank} {nick} на связи.',
      '/r На участке всё спокойно. Продолжаю патрулирование.']],
    ['Проверка документов', 'Ситуация: гражданин передал вам паспорт', [
      '/me взял паспорт и открыл его',
      '/do На странице видна фотография.',
      '/me сверил фотографию с лицом гражданина']],
    ['Задержание', 'Ситуация: подозреваемый не подчиняется', [
      'Гражданин, вы задержаны! Не оказывайте сопротивления.',
      '/me достал наручники и защёлкнул их на запястьях',
      '/do Наручники надеты.']]
  ];
  const actions = document.querySelectorAll('[data-act]');
  let pending = [], current = 0, currentCombo = 'Alt + 1';

  // ── Гонка «руками против RoleKit» ──
  // Руками: открыть чат, набрать ~3,5 символа/с, Enter — на строку ещё ~1,5 с.
  // RoleKit: строки уходят с паузой ~0,6 с (средняя скорость отправки).
  const fmt = s => s.toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' с';
  function race(replies) {
    const chars = replies.reduce((n, t) => n + t.length, 0);
    const hand = Math.round((chars / 3.5 + replies.length * 1.5) * 10) / 10;
    const rk = Math.round(replies.length * 0.6 * 10) / 10;
    field('t-hand').textContent = '≈ ' + Math.round(hand) + ' с';
    field('t-rk').textContent = '≈ ' + fmt(rk);
    const bh = field('bar-hand'), br = field('bar-rk');
    bh.style.transition = br.style.transition = 'none';
    bh.style.width = br.style.width = '0%';
    void bh.offsetWidth;
    bh.style.transition = anim() ? 'width 2.6s linear' : 'none';
    br.style.transition = anim() ? 'width .5s ease-out' : 'none';
    bh.style.width = '100%';
    br.style.width = Math.max(3, rk / hand * 100) + '%';
  }

  function demo(index, animate = true, combo) {
    const [title, prompt, raw] = situations[index];
    const replies = raw.map(fill);
    current = index;
    currentCombo = combo || 'Alt + ' + (index + 1);
    pending.forEach(clearTimeout);
    pending = [];
    field('prompt').textContent = prompt;
    field('combo').textContent = currentCombo;
    field('move').textContent = title;
    actions.forEach((a, i) => a.setAttribute('aria-pressed', String(index === i)));
    lines.replaceChildren();
    chat.classList.toggle('playing', animate && anim());
    replies.forEach((text, i) => {
      const add = () => {
        const line = document.createElement('p');
        line.textContent = text;
        line.className = /^\/(me|do)\b/.test(text) ? 'me' : /^\/r\b/.test(text) ? 'r' : 'say';
        lines.append(line);
        if (i === replies.length - 1) chat.classList.remove('playing');
      };
      if (animate && anim()) pending.push(setTimeout(add, 180 + i * 600));
      else add();
    });
    race(replies);
    tryReset();
  }

  // правка ника/звания — сразу перерисовать без анимации
  ['f-nick', 'f-rank', 'f-fac'].forEach(id => field(id).addEventListener('input', () => demo(current, false, currentCombo)));

  // ── «Набери сам» ──
  const tryBtn = field('try-btn'), tryBox = document.querySelector('.try-box'),
        tryInput = field('try-input'), tryTime = field('try-time'), tryResult = field('try-result');
  let tryStart = 0, tryTimer = null;
  const target = () => fill(situations[current][2][0]);
  function tryReset() {
    clearInterval(tryTimer); tryStart = 0;
    tryBox.hidden = true; tryResult.hidden = true; tryBtn.hidden = false;
    tryInput.value = ''; tryInput.classList.remove('bad');
  }
  tryBtn.onclick = () => {
    tryBtn.hidden = true; tryBox.hidden = false; tryResult.hidden = true;
    tryInput.placeholder = 'Печатай тут…';
    const tt = field('try-target'); tt.textContent = 'Набери: '; const tb = document.createElement('b'); tb.textContent = target(); tt.append(tb);
    tryTime.textContent = fmt(0);
    tryInput.focus();
  };
  tryInput.addEventListener('input', () => {
    const want = target(), got = tryInput.value;
    if (!tryStart && got) {
      tryStart = performance.now();
      tryTimer = setInterval(() => tryTime.textContent = fmt((performance.now() - tryStart) / 1000), 100);
    }
    tryInput.classList.toggle('bad', !want.toLowerCase().startsWith(got.toLowerCase()));
    if (got.trim().toLowerCase() === want.toLowerCase()) {
      clearInterval(tryTimer);
      const sec = (performance.now() - tryStart) / 1000;
      tryBox.hidden = true;
      tryResult.hidden = false;
      tryResult.innerHTML = '';
      const b = document.createElement('b'); b.textContent = fmt(sec);
      tryResult.append('Ты набрал одну строку за ', b, '. RoleKit отправит все три за ' + fmt(situations[current][2].length * 0.6) + ' — и без опечаток.');
    }
  });
  tryInput.addEventListener('keydown', e => { if (e.key === 'Escape') tryReset(); });

  // ── Круговое меню: держи J, наведи, отпусти ──
  const ring = field('ring'), ringSvg = ring.querySelector('svg'), ringBtn = field('ring-btn');
  const SECT = 4, R1 = 44, R2 = 104;
  const pt = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [(r * Math.cos(a)).toFixed(2), (r * Math.sin(a)).toFixed(2)]; };
  const ns = 'http://www.w3.org/2000/svg';
  const sectors = [];
  for (let i = 0; i < SECT; i++) {
    const a0 = i * 360 / SECT - 45 + 2, a1 = (i + 1) * 360 / SECT - 45 - 2, mid = (a0 + a1) / 2;
    const [x0, y0] = pt(R2, a0), [x1, y1] = pt(R2, a1), [x2, y2] = pt(R1, a1), [x3, y3] = pt(R1, a0);
    const g = document.createElementNS(ns, 'g');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', `M${x0} ${y0}A${R2} ${R2} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${R1} ${R1} 0 0 0 ${x3} ${y3}Z`);
    const [tx, ty] = pt(74, mid);
    const text = document.createElementNS(ns, 'text');
    text.setAttribute('x', tx); text.setAttribute('y', ty);
    const words = situations[i][0].split(' ');
    words.forEach((w, k) => {
      const ts = document.createElementNS(ns, 'tspan');
      ts.setAttribute('x', tx); ts.setAttribute('dy', k ? '1.15em' : (-(words.length - 1) * 0.575 + 0.35) + 'em');
      ts.textContent = w; text.append(ts);
    });
    g.append(path, text);
    g.addEventListener('pointerenter', () => pick(i));
    g.addEventListener('click', () => { pick(i); ringFire(); });
    ringSvg.append(g); sectors.push(g);
  }
  const center = document.createElementNS(ns, 'text');
  center.setAttribute('class', 'ring-center'); center.setAttribute('y', '0.35em'); center.textContent = 'J';
  ringSvg.append(center);

  let ringOpen = false, ringSel = -1;
  function pick(i) { ringSel = i; sectors.forEach((g, k) => g.classList.toggle('on', k === i)); }
  function ringShow(byKey) {
    if (ringOpen) return;
    ring.querySelector('.ring-hint').textContent = byKey ? 'Наведи на действие и отпусти J' : 'Выбери действие';
    ringOpen = true; pick(-1);
    ring.hidden = false; ringBtn.setAttribute('aria-pressed', 'true');
    requestAnimationFrame(() => ring.classList.add('open'));
  }
  function ringHide() {
    ringOpen = false; ring.classList.remove('open'); ringBtn.setAttribute('aria-pressed', 'false');
    setTimeout(() => { if (!ringOpen) ring.hidden = true; }, 160);
  }
  function ringFire() {
    const i = ringSel; ringHide();
    if (i >= 0) demo(i, true, 'J · круг');
  }
  // выбор сектора по направлению мыши от центра — как в игре, не обязательно попадать точно
  ring.addEventListener('pointermove', e => {
    const r = ringSvg.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < r.width * 0.12) return pick(-1);
    const deg = (Math.atan2(dy, dx) * 180 / Math.PI + 90 + 45 + 360) % 360;
    pick(Math.floor(deg / (360 / SECT)));
  });
  ring.addEventListener('click', e => { if (e.target === ring) ringHide(); });
  ringBtn.onclick = () => ringOpen ? ringHide() : ringShow(false);

  // ── Клавиши, пока демо на экране ──
  let demoVisible = false;
  new IntersectionObserver(([en]) => { demoVisible = en.isIntersecting; if (!demoVisible && ringOpen) ringHide(); },
    { threshold: 0.255 }).observe(document.querySelector('#demo'));
  const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
  document.addEventListener('keydown', e => {
    if (!demoVisible || typing() || e.ctrlKey || e.metaKey) return;
    const n = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[e.code];
    if (n !== undefined) { e.preventDefault(); demo(n, true, (e.altKey ? 'Alt + ' : '') + (n + 1)); return; }
    if (e.code === 'KeyJ' && !e.altKey) { e.preventDefault(); if (!e.repeat) ringShow(true); }
    if (e.key === 'Escape' && ringOpen) ringHide();
  });
  document.addEventListener('keyup', e => { if (e.code === 'KeyJ' && ringOpen) ringFire(); });
  window.addEventListener('blur', () => ringOpen && ringHide());

  demo(0, false);
  actions.forEach((btn, i) => btn.onclick = () => demo(i));
  document.querySelectorAll('a[href="#demo"]').forEach(link => link.addEventListener('click', () => demo(0)));
  const screens = document.querySelectorAll('[data-screen]');
  const screenshot = document.querySelector('.preview img');
  screens.forEach(btn => btn.onclick = () => {
    screens.forEach(t => t.setAttribute('aria-pressed', String(t === btn)));
    screenshot.src = 'screenshots/v2_' + btn.dataset.screen + '.png';
    screenshot.alt = btn.querySelector("span").firstChild.textContent + ' — RoleKit 2.0';
  });
})();
const amount=document.querySelector('#amount'), buy=document.querySelector('.buy');
document.querySelectorAll('[data-cost]').forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll('[data-cost]').forEach(x=>x.setAttribute('aria-pressed',String(btn===x)));
 amount.textContent=btn.dataset.cost+' ₽';
 buy.textContent=btn.dataset.cost==='300'?'Купить Pro навсегда':'Купить Pro на 30 дней';
});

// ссылка «Windows ругается?» — раскрыть нужный вопрос
function openHashFaq(){const d=location.hash&&document.querySelector('details'+location.hash);if(d)d.open=true}
addEventListener('hashchange',openHashFaq);openHashFaq();
