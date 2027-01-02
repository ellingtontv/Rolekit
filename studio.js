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
})();
const amount=document.querySelector('#amount'), buy=document.querySelector('.buy');
if(Date.now()>=Date.UTC(2027,0,2,21)){document.querySelector('[data-cost="300"]').dataset.cost='365';amount.textContent='365 ₽'} // «навсегда» с 3 января 2027, 00:00 МСК
document.querySelectorAll('[data-cost]').forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll('[data-cost]').forEach(x=>x.setAttribute('aria-pressed',String(btn===x)));
 amount.textContent=btn.dataset.cost+' ₽';
 buy.textContent=btn.dataset.cost==='100'?'Купить Pro на 30 дней':'Купить Pro навсегда';
});

// ссылка «Windows ругается?» — раскрыть нужный вопрос
function openHashFaq(){const d=location.hash&&document.querySelector('details'+location.hash);if(d)d.open=true}
addEventListener('hashchange',openHashFaq);openHashFaq();
