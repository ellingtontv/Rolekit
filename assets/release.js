  async function showLauncherVersion() {
    const label = document.getElementById('launcher-version');
    if (!label) return;
    try {
      const response = await fetch('assets/launcher2.json', { cache: 'no-cache' });
      if (!response.ok) return;
      const { version } = await response.json();
      if (typeof version === 'string' && /^\d+\.\d+\.\d+$/.test(version)) {
        label.textContent = 'RoleKit ' + version;
      }
    } catch {
      // При ошибке загрузки оставляем версию из HTML.
    }
  }
  showLauncherVersion();

  const DL_FALLBACK = 4800;
  // 20.12.2026 случайно удалены релизы v1.0.0–v1.0.6.1 — их скачивания GitHub больше не отдаёт.
  // Последнее известное настоящее число — 4278 (сайт 19.12), оставшиеся релизы тогда давали не больше 1323,
  // значит у удалённых было не меньше 2955. Берём нижнюю границу: счётчик может только недосчитать, не завысить.
  // 28.12.2026 удалены v1.0.7.1–v1.0.9: 99 + 264 + 135 + 123 + 198 = 819, точные числа GitHub перед удалением.
  // 28.12.2026 удалены v1.0.10, v2.0.0–v2.0.2: 768, точное число GitHub перед удалением.
  // 02.01.2027 счётчик GitHub начался заново (файлы те же): до этого было 597.
  const DL_DELETED = 2955 + 819 + 768 + 597;
  let dlShown = 0, dlReal = 0, dlAnim = null;

  function dlWord(n) {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return 'скачивание';
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return 'скачивания';
    return 'скачиваний';
  }
  function dlRender(n) {
    const txt = n.toLocaleString('ru-RU');
    document.querySelectorAll('.dl-num').forEach(e => e.textContent = txt);
    document.querySelectorAll('.dl-word').forEach(e => e.textContent = dlWord(n));
  }
  function dlAnimateTo(target, ms) {
    if (target <= dlShown) return;
    cancelAnimationFrame(dlAnim);
    const from = dlShown, t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      dlShown = Math.round(from + (target - from) * e);
      dlRender(dlShown);
      if (k < 1) dlAnim = requestAnimationFrame(step);
    };
    dlAnim = requestAnimationFrame(step);
  }
  function dlBump() {
    document.querySelectorAll('.dl-count').forEach(e => {
      e.classList.add('bump'); setTimeout(() => e.classList.remove('bump'), 1600);
    });
  }
  async function dlFetch(first) {
    try {
      const r = await fetch('https://api.github.com/repos/ellingtontv/Rolekit/releases?per_page=100');
      if (!r.ok) throw 0;
      const list = await r.json();
      const sum = DL_DELETED + list.reduce((acc, rel) => acc + (rel.assets || [])
        .filter(a => /\.exe$/i.test(a.name)).reduce((x, a) => x + (a.download_count || 0), 0), 0);
      // Своё недавнее скачивание: GitHub его ещё не посчитал — держим +1, пока не догонит
      let mine = null;
      try { mine = JSON.parse(localStorage.getItem('rk_dl') || 'null'); } catch (e) {}
      let target = sum;
      if (mine && Date.now() - mine.at < 30 * 60 * 1000 && sum <= mine.base) target = mine.base + 1;
      else localStorage.removeItem('rk_dl');
      if (target > dlReal) {
        const grew = dlReal > 0 && target > dlShown;
        dlReal = target;
        dlAnimateTo(Math.max(target, dlShown), first ? 1600 : 900);
        if (grew) dlBump();
      }
    } catch (e) {
      if (first) { dlReal = DL_FALLBACK; dlAnimateTo(dlReal, 1600); };
    }
  }
  dlRender(0);            // в HTML запасное число для браузеров без JS; с JS — набегает с нуля
  dlFetch(true);
  setInterval(() => { if (!document.hidden) dlFetch(false); }, 90000);
  // Своё скачивание засчитываем сразу, не дожидаясь GitHub
  document.querySelectorAll('a[href$="/RoleKit2-Setup.exe"]').forEach(a => a.addEventListener('click', () => {
    // запоминаем, чтобы +1 не пропал после перезагрузки, пока GitHub не обновит счётчик
    let mine = null;
    try { mine = JSON.parse(localStorage.getItem('rk_dl') || 'null'); } catch (e) {}
    const recent = mine && Date.now() - mine.at < 30 * 60 * 1000;
    if (!recent) localStorage.setItem('rk_dl', JSON.stringify({ base: dlReal || dlShown, at: Date.now() }));
    if (!recent) { dlReal = (dlReal || dlShown) + 1; dlAnimateTo(dlReal, 500); }
    dlBump();
  }));
  const PAY_ENABLED = true;
  const PAY_API = ['https://api.ellingtontv.fun', 'https://api.miniups.store'];
  const PLANS = { month: 'Pro на месяц — 100 ₽ за 30 дней', forever: `Pro навсегда — ${Date.now() < Date.UTC(2027, 0, 2, 21) ? 300 : 365} ₽ один раз` };
  const $ = id => document.getElementById(id);
  let payPlan = 'month';

  function payView(which) {
    $('pay-form').hidden = which !== 'form';
    $('pay-down').hidden = which !== 'down';
    $('pay-result').hidden = which !== 'result';
  }
  function openPay(plan) {
    payPlan = plan;
    $('pay-title').textContent = 'RoleKit Pro';
    $('pay-sum').textContent = PLANS[plan] || '';
    $('pay-err').textContent = '';
    $('pay-mid').classList.remove('bad');
    $('pay-email').classList.remove('bad');
    $('pay-mid').value = localStorage.getItem('rk_mid') || '';
    $('pay-email').value = localStorage.getItem('rk_email') || '';
    $('pay-go').disabled = false;
    $('pay-go').textContent = 'Перейти к оплате';
    payView('form');
    $('pay-modal').classList.add('open');
    setTimeout(() => $('pay-mid').focus(), 50);
  }
  function closePay() {
    if (!$('pay-modal').classList.contains('open')) return;
    $('pay-modal').classList.remove('open');
    document.querySelector('.buy').focus({preventScroll:true});
  }

  async function payApi(path, body) {
    let lastErr;
    for (const base of PAY_API) {
      try {
        const r = await fetch(base + path, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
        });
        const j = await r.json().catch(() => ({}));
        return { status: r.status, ...j };
      } catch (e) { lastErr = e; }   // сервер не ответил — пробуем запасной адрес
    }
    throw lastErr;
  }

  const PAY_ERRORS = {
    bad_machine_id: 'Это не похоже на Machine ID: нужно 32 символа (цифры и буквы a–f). Скопируй его ещё раз из лаунчера.',
    already_pro: 'На этом компьютере уже есть Pro навсегда — покупать ничего не нужно. Перезапусти RoleKit.',
    bad_email: 'Проверь e-mail: нужен адрес вида name@gmail.com — по нему свяжемся, если с оплатой что-то пойдёт не так.',
    too_many: 'Слишком много попыток подряд. Подожди 10 минут или напиши в поддержку.',
  };
  const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;

  async function startPay(e) {
    e.preventDefault();
    const mid = $('pay-mid').value.toLowerCase().replace(/[^0-9a-f]/g, '');
    const email = $('pay-email').value.trim().toLowerCase();
    $('pay-mid').classList.toggle('bad', mid.length !== 32);
    $('pay-email').classList.toggle('bad', !EMAIL_RE.test(email));
    if (mid.length !== 32) { $('pay-err').textContent = PAY_ERRORS.bad_machine_id; $('pay-mid').focus(); return; }
    if (!EMAIL_RE.test(email)) { $('pay-err').textContent = PAY_ERRORS.bad_email; $('pay-email').focus(); return; }
    $('pay-err').textContent = '';
    localStorage.setItem('rk_mid', mid);
    localStorage.setItem('rk_email', email);
    if (!PAY_ENABLED) { payView('down'); return; }   // заглушка: оплата временно недоступна
    $('pay-go').disabled = true;
    $('pay-go').textContent = 'Создаём платёж…';
    try {
      const j = await payApi('/pay/create', { machine_id: mid, email, type: payPlan });
      if (j.ok && j.pay_url) {
        localStorage.setItem('rk_mid', mid);
        localStorage.setItem('rk_order', JSON.stringify({ id: j.order_id, plan: payPlan, at: Date.now() }));
        location.href = j.pay_url;
        return;
      }
      if (PAY_ERRORS[j.error]) {
        $('pay-err').textContent = PAY_ERRORS[j.error];
      } else {
        payView('down');   // нет ключей, платёжка лежит, сервер не обновлён
      }
    } catch (err) {
      payView('down');
    }
    $('pay-go').disabled = false;
    $('pay-go').textContent = 'Перейти к оплате';
  }

  // Возврат со страницы оплаты
  async function payReturn() {
    const q = new URLSearchParams(location.search);
    const res = q.get('pay');
    if (res !== 'ok' && res !== 'fail') return;
    history.replaceState(null, '', location.pathname + '#pricing');
    let order = null;
    try { order = JSON.parse(localStorage.getItem('rk_order') || 'null'); } catch (e) {}
    $('pay-sum').textContent = order && PLANS[order.plan] ? PLANS[order.plan] : '';
    payView('result');
    $('pay-modal').classList.add('open');
    const show = (title, text, hint) => {
      $('pay-title').textContent = title;
      $('pay-result-text').textContent = text;
      $('pay-result-hint').textContent = hint || '';
    };
    const RESTART = 'Перезапусти RoleKit: при запуске он проверит лицензию и включит Pro. Если не включился — напиши в поддержку, приложи Machine ID.';
    if (res === 'fail') {
      show('Оплата не прошла', 'Платёж отменён или не завершён. Деньги не списаны — можно попробовать ещё раз.',
           'Если деньги всё-таки списались, напиши в поддержку — разберёмся.');
      return;
    }
    if (!order || !order.id) {
      show('Проверь статус Pro', 'В этом браузере нет данных заказа. Подтвердить оплату здесь не удалось.', RESTART);
      return;
    }
    show('Проверяем оплату…', 'Ждём подтверждение от платёжной системы, обычно это несколько секунд.');
    for (let i = 0; i < 30; i++) {           // до ~2 минут
      try {
        const j = await payApi('/pay/status', { order_id: order.id });
        if (j.ok && j.paid) {
          localStorage.removeItem('rk_order');
          show('Pro активирован ✓', order.plan === 'forever' ? 'RoleKit Pro навсегда на этом компьютере.' : 'RoleKit Pro на 30 дней.', RESTART);
          return;
        }
        if (j.ok && /CANCEL|FAIL|EXPIRED/.test(j.status || '')) {
          localStorage.removeItem('rk_order');
          show('Оплата не прошла', 'Платёж отменён или истёк. Деньги не списаны — можно попробовать ещё раз.');
          return;
        }
      } catch (e) {}
      await new Promise(r => setTimeout(r, 4000));
    }
    show('Оплата ещё обрабатывается', 'Банк пока не прислал подтверждение. Pro включится сам, как только оно придёт — обычно в течение нескольких минут, иногда до 24 часов.', RESTART);
  }
  // Переход из программы: ?mid=<Machine ID> — запоминаем для окна оплаты и убираем из адреса
  (function () {
    const q = new URLSearchParams(location.search);
    const m = (q.get('mid') || '').toLowerCase().replace(/[^0-9a-f]/g, '');
    if (!q.has('mid')) return;
    if (m.length === 32) localStorage.setItem('rk_mid', m);
    q.delete('mid');
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
  })();
  payReturn();
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePay(); });
  document.querySelector('.buy').addEventListener('click', () => {
    const cost = document.querySelector('[data-cost][aria-pressed="true"]').dataset.cost;
    openPay(cost === '100' ? 'month' : 'forever');
  });
