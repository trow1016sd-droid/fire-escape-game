(() => {
  const $ = id => document.getElementById(id);
  const stage = $('stage'), sceneEl = $('scene'), panel = $('panel'), screen = $('screen'), soundBtn = $('sound');
  const tools = $('tools'), menuBtn = $('menu'), zhuyinBtn = $('zhuyin'), restartBtn = $('restart'), dialog = $('confirm');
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
    zhuyinBtn.textContent = zhuyin ? '注音：開' : '注音：關'; zhuyinBtn.setAttribute('aria-pressed', String(zhuyin)); fit();
  }
  zhuyinBtn.onclick = () => {
    zhuyin = !zhuyin; paintZhuyin();
    try { localStorage.setItem('zhuyin', zhuyin ? 'on' : 'off'); } catch (e) { /* 同上 */ }
  };

  /* 選單：投影時按鈕直接排開，其他版面收在右上角 */
  function closeMenu() { tools.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.onclick = () => { const open = tools.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(open)); };
  /* 選單開著時點旁邊，只關選單，不會順便選到答案 */
  let swallow = false;
  addEventListener('pointerdown', e => { swallow = tools.classList.contains('open') && !tools.contains(e.target); if (swallow) closeMenu(); }, true);
  addEventListener('click', e => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* 全部重來：先問一次，避免投影時誤觸 */
  $('confirm-title').innerHTML = zh('要全部重來嗎？');
  $('confirm-note').innerHTML = zh('這一局會清掉，回到開始畫面。');
  $('stay').innerHTML = zh('繼續玩');
  $('wipe').innerHTML = zh('全部重來');
  restartBtn.onclick = () => { closeMenu(); dialog.showModal(); $('stay').focus(); };
  $('stay').onclick = () => dialog.close();
  $('wipe').onclick = () => { dialog.close(); home(); };

  /* 版面：phone 手機直式、side 平板橫放（場景在左）、stack 平板直放、wide 投影和電腦 */
  function layoutMode() {
    const W = innerWidth, H = innerHeight;
    if (H > W) return W < 600 ? 'phone' : 'stack';
    if (H <= 520 || (W <= 1400 && (W / H <= 1.6 || matchMedia('(pointer: coarse)').matches))) return 'side';
    return 'wide';
  }
  let mode = '', low = false, redraw = null;
  function applyMode() {
    const next = layoutMode(), root = document.documentElement;
    const flat = next === 'side' && innerHeight <= 520;
    if (next === mode && flat === low) { fit(); return; }
    low = flat; root.classList.toggle('low', low);
    mode = root.dataset.mode = next; closeMenu(); fit();
    if (redraw && !busy) redraw();
  }
  addEventListener('resize', applyMode);

  /* 一頁放得下：文字或按鈕超出畫面時，把字級一點一點縮小，直到不用捲動 */
  function fit() {
    const root = document.documentElement, boxes = [panel, screen, ...screen.querySelectorAll('.leaf')];
    for (let k = 1; k >= .6; k -= .04) {
      root.style.setProperty('--k', k.toFixed(2));
      if (!boxes.some(b => b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1)) break;
    }
  }
  /* 點開「為什麼」或講師選單以後，內容變多，要重新量一次 */
  screen.addEventListener('toggle', e => {
    if (e.target.open && e.target.closest('ol')) screen.querySelectorAll('ol details[open]').forEach(d => { if (d !== e.target) d.open = false; });
    if (e.target.className === 'coach') screen.classList.toggle('picking', e.target.open);
    fit();
  }, true);

  /* 場景：直式畫面把整個範圍放進沒有被文字擋住的地方；橫式畫面填滿，太寬時可以拖曳 */
  let scene = { name: 'home', tall: null }, near = false;
  function paint() {
    Object.assign(scene, drawScene(scene.name, scene.tall));
    sceneEl.innerHTML = scene.svg; view = { x: scene.x, y: scene.y }; paintSpots();
  }
  function place() {
    const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return;
    const tall = W / H < 1.05;
    if (tall !== scene.tall) { scene.tall = tall; stage.classList.remove('glide'); paint(); }
    let k, x, y, bottom = H;
    if (tall) {
      const cover = screen.className === 'home' ? screen.querySelector('.sheet') : mode === 'phone' ? panel : null;
      const edge = cover ? cover.getBoundingClientRect().top - stage.getBoundingClientRect().top : 0;
      if (edge > 0 && edge < H) bottom = edge;
      const logo = screen.querySelector('.logo');
      const [x0, y0, x1, y1] = near ? scene.choose : scene.look, top = logo ? logo.getBoundingClientRect().bottom - logo.clientHeight * .16 : mode === 'side' ? 8 : 52;
      k = Math.min(W / (x1 - x0), Math.max(80, bottom - top) / (y1 - y0));
      x = W / 2 - (x0 + x1) / 2 * k; y = (top + bottom) / 2 - (y0 + y1) / 2 * k;
    } else {
      const clamp = (v, lo) => Math.min(0, Math.max(lo, v));
      k = Math.max(W / 1600, H / 900);
      x = clamp(W / 2 - view.x * k, W - 1600 * k); y = clamp(H / 2 - view.y * k, H - 900 * k);
      view.x = (W / 2 - x) / k; view.y = (H / 2 - y) / k;
    }
    /* 題目旁的桃消豹：剩下的位置太小就不放 */
    const asker = panel.querySelector('.asker');
    if (asker) { asker.classList.remove('off'); asker.classList.toggle('off', asker.clientHeight < 110); }
    stage.style.setProperty('--covered', H - bottom + 'px');
    sceneEl.style.transform = `translate(${x}px,${y}px) scale(${k})`;
  }
  let drag = null, moved = false;
  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; moved = false; });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
    if (!moved || scene.tall) return;
    const k = Math.max(stage.clientWidth / 1600, stage.clientHeight / 900);
    view.x = drag.vx - dx / k; view.y = drag.vy - dy / k; place();
  });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { drag = null; }));
  const watch = new ResizeObserver(place);
  watch.observe(stage); watch.observe(panel);

  function show(name) {
    scene.name = name; near = false; stage.classList.remove('glide', 'talking');
    paint(); place();
    sceneEl.classList.remove('enter'); void sceneEl.offsetWidth; sceneEl.classList.add('enter');
  }

  /* 畫面上可以直接點的物件；手機要按「我看好了」以後才能點 */
  function paintSpots() {
    const options = run && run.choosing ? STEPS[run.sc.steps[run.i]].options : [];
    sceneEl.querySelectorAll('[data-spot]').forEach(g => {
      const o = options.findIndex(p => p.spot === g.dataset.spot);
      g.classList.toggle('spot', o >= 0 && !run.tried.has(o));
    });
  }

  function paintDots(now, total) {
    $('dots').innerHTML = (now >= 0 && now < total ? `<em>Q.0${now + 1}</em>` : '') + Array.from({ length: total }, (_, i) => `<b class="${i < now ? 'past' : i === now ? 'now' : ''}"></b>`).join('');
  }

  function start(id) {
    token++; busy = false;
    const pool = SCENARIOS.filter(s => s.id !== lastId);
    const sc = SCENARIOS.find(s => s.id === id) || pool[Math.random() * pool.length | 0];
    lastId = sc.id; run = { sc, i: 0, misses: [] };
    screen.className = ''; screen.innerHTML = ''; document.documentElement.dataset.screen = 'game'; restartBtn.hidden = false; $('game').inert = false;
    step(); if (sc.steps[0] === 'wake') SFX.alarm();
  }

  function step() {
    const st = STEPS[run.sc.steps[run.i]];
    run.tried = new Set(); run.order = shuffle(st.options.map((_, i) => i)); run.looked = false;
    show(st.scene); ask();
  }

  /* 手機分兩步：先看現場，再選做法。旁白的最後一句是問題，前面是狀況 */
  function ask() {
    const st = STEPS[run.sc.steps[run.i]], phone = mode === 'phone';
    const cut = Math.max(...['。', '！', '」'].map(c => st.say.lastIndexOf(c))) + 1;
    redraw = ask; run.choosing = !phone || run.looked; paintDots(run.i, run.sc.steps.length);
    stage.classList.remove('talking');
    if (!run.choosing) {
      panel.className = 'look';
      panel.innerHTML = `<p class="say">${zh(st.say.slice(0, cut))}</p><button type="button" class="go">${zh('我看好了')}</button>`;
      panel.querySelector('.go').onclick = () => { run.looked = true; stage.classList.add('glide'); ask(); };
    } else {
      panel.className = 'choose';
      panel.innerHTML = `<p class="say">${zh(phone ? st.say.slice(cut) : st.say)}</p><div class="opts">${run.order.map((o, n) =>
        `<button type="button" class="opt" data-o="${o}" ${run.tried.has(o) ? 'disabled' : ''}><b>${'ABC'[n]}</b><span>${zh(st.options[o].t)}</span></button>`).join('')}</div>${phone ? '' : '<img class="asker" src="img/leo-ask.svg" alt="">'}`;
    }
    near = run.choosing && phone; paintSpots(); fit(); place();
  }

  function talk(opt) {
    redraw = () => talk(opt); near = false; stage.classList.add('talking');
    panel.className = 'talk';
    panel.innerHTML = `<p class="who">${zh('桃消豹說')}</p><p class="say">${zh(opt.no)}</p><button type="button" class="go">${zh('倒帶，再選一次')}</button>`;
    const go = panel.querySelector('.go'); go.focus({ preventScroll: true });
    go.onclick = () => { run.looked = true; ask(); };
    fit(); place();
  }

  panel.addEventListener('click', e => { const b = e.target.closest('.opt'); if (b && !b.disabled) choose(+b.dataset.o); });
  sceneEl.addEventListener('click', e => {
    const g = e.target.closest('.spot'); if (!g || moved || !run) return;
    choose(STEPS[run.sc.steps[run.i]].options.findIndex(p => p.spot === g.dataset.spot));
  });
  addEventListener('keydown', e => {
    const n = '123abc'.indexOf(e.key.toLowerCase()) % 3;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.length > 1 || n < 0 || screen.className || dialog.open) return;
    const b = panel.querySelectorAll('.opt')[n]; if (b && !b.disabled) b.click();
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
      busy = false; talk(opt);
    }
  }

  function finish() {
    const end = ENDINGS[run.sc.end];
    redraw = null; run.choosing = false; show(end.scene); paintDots(run.sc.steps.length, run.sc.steps.length); panel.className = 'end';
    panel.innerHTML = `<p class="title">${zh(end.title)}</p><p class="say">${zh(end.say)}</p><button type="button" class="go">${zh('看這一局的判斷路線')}</button>`;
    panel.querySelector('.go').onclick = recap; fit(); place();
  }

  function openScreen(cls, html) { screen.className = cls; screen.innerHTML = html; document.documentElement.dataset.screen = cls; restartBtn.hidden = cls === 'home'; closeMenu(); screen.scrollTop = 0; $('game').inert = true; fit(); }

  function recap() {
    redraw = recap;
    const steps = run.sc.steps.map(k => STEPS[k]), first = run.misses.filter(m => !m).length;
    const title = zh('你的判斷路線'), lead = zh(`你完成了 ${steps.length} 個判斷${first ? `，有 ${first} 個一次就選對` : ''}。先說說看為什麼，再點開對答案。`);
    if (mode === 'phone' || low) return recapCards(steps, title, lead);
    openScreen('recap', `<div class="sheet"><h1>${title}</h1><p class="lead">${lead}</p>
      <ol>${steps.map(st => `<li><details><summary><span>${zh(st.label)}</span><i>${zh('為什麼？')}</i></summary><p>${zh(st.why)}</p></details></li>`).join('')}</ol>
      <div class="acts"><button type="button" class="go" id="next">${zh('最後一題：比一比')}</button><button type="button" class="plain" id="home">${zh('回到開始')}</button></div></div>`);
    $('next').onclick = compare; $('home').onclick = home;
  }

  /* 手機（直拿和橫拿）的判斷路線：一次看一張，用按鈕換頁，不能滑動 */
  function recapCards(steps, title, lead) {
    openScreen('recap', `<div class="track">
      <section class="leaf intro"><div class="sheet"><h1>${title}</h1><p class="lead">${lead}</p></div></section>
      ${steps.map((st, i) => `<section class="leaf"><div class="sheet"><div class="pic">${drawScene(st.scene).svg}</div><p class="say">${i + 1}. ${zh(st.label)}</p>
        <details><summary>${zh('為什麼？')}</summary><p>${zh(st.why)}</p></details></div></section>`).join('')}</div>
      <div class="acts"><button type="button" class="plain" id="prev">${zh('上一張')}</button><button type="button" class="go" id="next"></button></div>`);
    const track = screen.querySelector('.track');
    let at = -1;
    const sync = () => {
      const now = Math.round(track.scrollLeft / track.clientWidth); if (now === at) return;
      at = now; paintDots(at - 1, steps.length);
      $('prev').disabled = !at;
      $('next').innerHTML = zh(at === steps.length ? '比一比' : '下一張');
    };
    const go = n => track.scrollTo({ left: n * track.clientWidth, behavior: calm ? 'auto' : 'smooth' });
    track.onscroll = sync; sync();
    $('prev').onclick = () => go(at - 1);
    $('next').onclick = () => (at === steps.length ? compare() : go(at + 1));
  }

  function compare() {
    redraw = null;
    const p = PAIRS[run.sc.pair], phone = mode === 'phone' || low;
    const card = c => `<button type="button" class="card" aria-expanded="false"><span class="pic">${drawScene(c.scene).svg}</span><strong>${zh(c.t)}</strong><span class="do${c.bad ? ' bad' : ''}" hidden>${zh(c.do)}</span><span class="tip">${zh('點一下看做法')}</span></button>`;
    openScreen('compare', `<div class="sheet">${phone ? '' : `<h1>${zh('比一比')}</h1>`}<p class="lead">${zh(phone ? p.ask : p.ask + '先說說看，再點圖片。')}</p><div class="pair">${card(p.a)}${card(p.b)}</div>
      <p class="key" aria-live="polite"></p><div class="acts"><button type="button" class="go" id="again">${zh(phone ? '再玩一次' : '再玩一次，換個情況')}</button><button type="button" class="plain" id="home">${zh('回到開始')}</button></div></div>`);
    const cards = [...screen.querySelectorAll('.card')];
    cards.forEach(b => { b.onclick = () => {
      b.setAttribute('aria-expanded', 'true'); b.querySelector('.do').hidden = false; b.querySelector('.tip').hidden = true;
      if (cards.every(c => c.getAttribute('aria-expanded') === 'true')) {
        screen.querySelector('.key').innerHTML = zh('不一樣的地方：' + p.key); screen.classList.add('done'); fit();
      }
    }; });
    $('again').onclick = () => start(); $('home').onclick = home;
  }

  function home() {
    token++; busy = false; run = null; redraw = null; stage.classList.remove('rewinding');
    panel.className = ''; panel.innerHTML = ''; paintDots(0, 0); show('home');
    openScreen('home', `<h1 class="logo" aria-label="失火了，怎麼辦？">${TITLE}</h1><div class="sheet"><p class="lead">${zh('先看清楚，再決定要怎麼做。')}</p>
      <button type="button" class="go" id="play">${zh('開始')}</button>
      <details class="coach"><summary>講師指定情境</summary><div class="nums">${SCENARIOS.map(s => `<button type="button" class="plain" data-s="${s.id}">情境 ${s.id}<small>${s.name}</small></button>`).join('')}</div>
      <label><input type="checkbox" id="names"> 顯示情境名稱（會透露答案）</label></details>
      <p class="credit">桃消豹圖像：桃園市政府消防局，依政府資料開放授權條款第 1 版使用，已移除局徽。本遊戲不是消防局官方製作。</p></div>`);
    $('play').onclick = () => start();
    screen.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => start(+b.dataset.s); });
    near = true; place(); watch.observe(screen.querySelector('.sheet'));
    $('names').onchange = e => { screen.classList.toggle('named', e.target.checked); fit(); };
  }

  $('talker').innerHTML = '<img src="img/leo-wrong.svg" alt="">';
  ['leo-ask', 'leo-right'].forEach(n => { new Image().src = `img/${n}.svg`; }); /* 先載入，換畫面時不會閃一下 */
  paintSound(); paintZhuyin(); applyMode(); home();
})();
