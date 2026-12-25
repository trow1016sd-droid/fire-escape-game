(() => {
  const $ = id => document.getElementById(id);
  const stage = $('stage'), sceneEl = $('scene'), panel = $('panel'), screen = $('screen'), soundBtn = $('sound');
  const tools = $('tools'), zhuyinBtn = $('zhuyin'), restartBtn = $('restart'), dialog = $('confirm');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let run = null, busy = false, lastId = 0, muted = false, audio = null, view = { x: 800, y: 450 }, token = 0;

  const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 200) : ms));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* 聲音：不用音檔，由瀏覽器合成 */
  function beep(notes) {
    if (muted) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
      notes.forEach(([f, at, len]) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
        o.frequency.value = f; o.connect(g); g.connect(audio.destination);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.linearRampToValueAtTime(0, t + len);
        o.start(t); o.stop(t + len);
      });
    } catch (e) { /* 沒有聲音也能玩 */ }
  }
  const SFX = {
    alarm: () => beep([[2100, 0, .35], [2100, .55, .35], [2100, 1.1, .35]]),
    good: () => beep([[660, 0, .14], [880, .13, .22]]),
    back: () => beep([[420, 0, .12], [340, .12, .12], [260, .24, .2]])
  };
  function paintSound() { soundBtn.textContent = muted ? '聲音：關' : '聲音：開'; soundBtn.setAttribute('aria-pressed', String(!muted)); }
  soundBtn.onclick = () => { muted = !muted; if (muted && audio) audio.suspend(); paintSound(); };

  /* 注音：關掉時只是用 CSS 藏起來，選擇記在這台裝置上 */
  let zhuyin = true;
  try { zhuyin = localStorage.getItem('zhuyin') !== 'off'; } catch (e) { /* 不能儲存時就用預設 */ }
  function paintZhuyin() {
    document.documentElement.classList.toggle('zhu', zhuyin);
    zhuyinBtn.textContent = zhuyin ? '注音：開' : '注音：關'; zhuyinBtn.setAttribute('aria-pressed', String(zhuyin));
  }
  zhuyinBtn.onclick = () => {
    zhuyin = !zhuyin; paintZhuyin();
    try { localStorage.setItem('zhuyin', zhuyin ? 'on' : 'off'); } catch (e) { /* 同上 */ }
  };

  /* 全部重來：先問一次，避免投影時誤觸 */
  $('confirm-title').innerHTML = zh('要全部重來嗎？');
  $('confirm-note').innerHTML = zh('這一局會清掉，回到開始畫面。');
  $('stay').innerHTML = zh('繼續玩');
  $('wipe').innerHTML = zh('全部重來');
  restartBtn.onclick = () => { dialog.showModal(); $('stay').focus(); };
  $('stay').onclick = () => dialog.close();
  $('wipe').onclick = () => { dialog.close(); home(); };

  /* 視角：畫面比螢幕寬時，可以拖曳轉頭看 */
  function place() {
    const W = stage.clientWidth, H = stage.clientHeight, k = Math.max(W / 1600, H / 900), w = 1600 * k, h = 900 * k;
    const clamp = (v, lo) => Math.min(0, Math.max(lo, v));
    const x = clamp(W / 2 - view.x * k, W - w), y = clamp(H / 2 - view.y * k, H - h);
    view.x = (W / 2 - x) / k; view.y = (H / 2 - y) / k;
    sceneEl.style.width = w + 'px'; sceneEl.style.height = h + 'px';
    sceneEl.style.transform = `translate(${x}px,${y}px)`;
    return k;
  }
  let drag = null, moved = false;
  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; moved = false; });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
    if (!moved) return;
    const k = Math.max(stage.clientWidth / 1600, stage.clientHeight / 900);
    view.x = drag.vx - dx / k; view.y = drag.vy - dy / k; place();
  });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { drag = null; }));
  new ResizeObserver(place).observe(stage);

  function show(name) {
    const s = drawScene(name);
    sceneEl.innerHTML = s.svg; view = { x: s.x, y: s.y }; place();
    sceneEl.classList.remove('enter'); void sceneEl.offsetWidth; sceneEl.classList.add('enter');
  }

  function start(id) {
    token++; busy = false;
    const pool = SCENARIOS.filter(s => s.id !== lastId);
    const sc = SCENARIOS.find(s => s.id === id) || pool[Math.random() * pool.length | 0];
    lastId = sc.id; run = { sc, i: 0, misses: [] };
    screen.className = ''; screen.innerHTML = ''; tools.hidden = false; restartBtn.hidden = false; $('game').inert = false;
    step(); if (sc.steps[0] === 'wake') SFX.alarm();
  }

  function step() {
    const st = STEPS[run.sc.steps[run.i]];
    run.tried = new Set(); run.order = shuffle(st.options.map((_, i) => i));
    show(st.scene); ask();
  }

  function ask() {
    const st = STEPS[run.sc.steps[run.i]];
    panel.className = '';
    panel.innerHTML = `<p class="say">${zh(st.say)}</p><div class="opts">${run.order.map((o, n) =>
      `<button type="button" class="opt" data-o="${o}" ${run.tried.has(o) ? 'disabled' : ''}><b>${n + 1}</b><span>${zh(st.options[o].t)}</span></button>`).join('')}</div>`;
    sceneEl.querySelectorAll('[data-spot]').forEach(g => {
      const o = st.options.findIndex(p => p.spot === g.dataset.spot);
      g.classList.toggle('spot', o >= 0 && !run.tried.has(o));
    });
  }
  panel.addEventListener('click', e => { const b = e.target.closest('.opt'); if (b && !b.disabled) choose(+b.dataset.o); });
  sceneEl.addEventListener('click', e => {
    const g = e.target.closest('.spot'); if (!g || moved || !run) return;
    choose(STEPS[run.sc.steps[run.i]].options.findIndex(p => p.spot === g.dataset.spot));
  });
  addEventListener('keydown', e => {
    if (e.repeat || !/^[1-3]$/.test(e.key) || screen.className || dialog.open) return;
    const b = panel.querySelectorAll('.opt')[e.key - 1]; if (b && !b.disabled) b.click();
  });

  async function choose(o) {
    if (busy || run.tried.has(o)) return;
    busy = true;
    const me = token, st = STEPS[run.sc.steps[run.i]], opt = st.options[o];
    const btn = panel.querySelector(`[data-o="${o}"]`);
    panel.classList.add('locked'); sceneEl.querySelectorAll('.spot').forEach(g => g.classList.remove('spot'));
    if (opt.ok) {
      btn.classList.add('right'); SFX.good(); run.misses.push(run.tried.size);
      await wait(850); if (me !== token) return;
      busy = false; run.i++;
      run.i < run.sc.steps.length ? step() : finish();
    } else {
      btn.classList.add('wrong'); run.tried.add(o); SFX.back(); stage.classList.add('rewinding');
      await wait(1100); if (me !== token) { stage.classList.remove('rewinding'); return; }
      stage.classList.remove('rewinding');
      panel.className = 'talk';
      panel.innerHTML = `<div class="ff">${FIGHTER}</div><div><p class="who">${zh('消防員說')}</p><p class="say">${zh(opt.no)}</p><button type="button" class="go">${zh('倒帶，再選一次')}</button></div>`;
      const go = panel.querySelector('.go'); go.focus({ preventScroll: true });
      go.onclick = () => { busy = false; ask(); };
    }
  }

  function finish() {
    const end = ENDINGS[run.sc.end];
    show(end.scene); panel.className = '';
    panel.innerHTML = `<p class="title">${zh(end.title)}</p><p class="say">${zh(end.say)}</p><button type="button" class="go">${zh('看這一局的判斷路線')}</button>`;
    panel.querySelector('.go').onclick = recap;
  }

  function openScreen(cls, html) { screen.className = cls; screen.innerHTML = html; tools.hidden = cls !== 'home'; restartBtn.hidden = true; screen.scrollTop = 0; $('game').inert = true; }

  function recap() {
    const first = run.misses.filter(m => !m).length;
    openScreen('recap', `<div class="sheet"><h1>${zh('你的判斷路線')}</h1><p class="lead">${zh(`你完成了 ${run.misses.length} 個判斷${first ? `，有 ${first} 個一次就選對` : ''}。先說說看為什麼，再點開對答案。`)}</p>
      <ol>${run.sc.steps.map(k => `<li><details><summary><span>${zh(STEPS[k].label)}</span><i>${zh('為什麼？')}</i></summary><p>${zh(STEPS[k].why)}</p></details></li>`).join('')}</ol>
      <div class="acts"><button type="button" class="go" id="next">${zh('最後一題：比一比')}</button><button type="button" class="plain" id="home">${zh('回到開始')}</button></div></div>`);
    $('next').onclick = compare; $('home').onclick = home;
  }

  function compare() {
    const p = PAIRS[run.sc.pair];
    const card = c => `<button type="button" class="card" aria-expanded="false"><span class="pic">${drawScene(c.scene).svg}</span><strong>${zh(c.t)}</strong><span class="do${c.bad ? ' bad' : ''}" hidden>${zh(c.do)}</span><span class="tip">${zh('點一下看做法')}</span></button>`;
    openScreen('compare', `<div class="sheet"><h1>${zh('比一比')}</h1><p class="lead">${zh(p.ask + '先說說看，再點圖片。')}</p><div class="pair">${card(p.a)}${card(p.b)}</div>
      <p class="key" aria-live="polite"></p><div class="acts"><button type="button" class="go" id="again">${zh('再玩一次，換個情況')}</button><button type="button" class="plain" id="home">${zh('回到開始')}</button></div></div>`);
    const cards = [...screen.querySelectorAll('.card')];
    cards.forEach(b => { b.onclick = () => {
      b.setAttribute('aria-expanded', 'true'); b.querySelector('.do').hidden = false; b.querySelector('.tip').hidden = true;
      if (cards.every(c => c.getAttribute('aria-expanded') === 'true')) screen.querySelector('.key').innerHTML = zh('不一樣的地方：' + p.key);
    }; });
    $('again').onclick = () => start(); $('home').onclick = home;
  }

  function home() {
    token++; busy = false; run = null; stage.classList.remove('rewinding');
    show('bedroom'); panel.className = ''; panel.innerHTML = '';
    openScreen('home', `<div class="sheet"><h1>${zh('失火了，怎麼辦？')}</h1><p class="lead">${zh('每一局的情況都不一樣。看清楚，再決定要怎麼做。')}</p>
      <button type="button" class="go" id="play">${zh('開始')}</button>
      <details class="coach"><summary>講師指定情境</summary><div class="nums">${SCENARIOS.map(s => `<button type="button" class="plain" data-s="${s.id}">情境 ${s.id}<small>${s.name}</small></button>`).join('')}</div>
      <label><input type="checkbox" id="names"> 顯示情境名稱（會透露答案）</label></details></div>`);
    $('play').onclick = () => start();
    screen.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => start(+b.dataset.s); });
    $('names').onchange = e => screen.classList.toggle('named', e.target.checked);
  }

  paintSound(); paintZhuyin(); home();
})();
