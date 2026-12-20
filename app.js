/* ============================================================
   IShowSpeed 粉丝站 — 交互层 v3
   弹幕 / 音效插槽 / 表情包 / 时间线视频 / 播放器 / 速度表
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };

  var GREEN = '#00e676';
  var RED = '#ff1e1e';
  var YELLOW = '#f5ff3d';
  var CREAM = '#f2efe6';

  var audio = window.SpeedAudio;

  function playSound(id) {
    if (!audio) return 'error';
    return audio.play(id);
  }

  /* ---------------- 跑马灯 ---------------- */
  var track = document.getElementById('ticker');
  if (track) track.innerHTML += track.innerHTML;

  /* ---------------- 在线人数 ---------------- */
  var viewersEl = document.getElementById('viewers');
  var viewers = 128904;
  if (viewersEl) viewersEl.textContent = viewers.toLocaleString('en-US');
  if (!reduceMotion) {
    setInterval(function () {
      viewers = Math.max(90000, viewers + Math.round(rand(-260, 420)));
      if (viewersEl) viewersEl.textContent = viewers.toLocaleString('en-US');
    }, 2400);
  }

  /* ---------------- 弹幕 ---------------- */
  var layer = document.getElementById('danmaku');
  var activeDanmaku = 0;
  var COLORS = ['dm-g', 'dm-y', 'dm-r', ''];

  function danmaku(text, opts) {
    if (!layer || reduceMotion) return;
    if (activeDanmaku > 44) return;
    opts = opts || {};
    var el = document.createElement('span');
    el.className = 'dm ' + (opts.color || pick(COLORS));
    el.textContent = text;
    el.style.top = rand(11, 46) + 'vh';
    el.style.fontSize = (opts.size || rand(0.85, 1.3)) + 'em';
    var duration = opts.duration || rand(5.5, 9);
    el.style.animationDuration = duration + 's';
    el.style.animationDelay = (opts.delay || 0) + 's';
    layer.appendChild(el);
    activeDanmaku++;

    var removed = false;
    function done() {
      if (removed) return;
      removed = true;
      activeDanmaku--;
      if (el.parentNode) el.parentNode.removeChild(el);
    }
    el.addEventListener('animationend', done, { once: true });
    setTimeout(done, (duration + (opts.delay || 0)) * 1000 + 400);
  }

  var AMBIENT = [
    'SIUUUUU', '甲亢哥！', 'WOOF WOOF', '又是名场面', 'SPEED',
    '不许笑', '哈哈哈哈', 'Ronaldo！', 'WORLD CUP', '这个人是真的',
    '绿幕素材+1', '汪！', '前方高能', 'THE WORLD IS IN PLAY'
  ];
  if (!reduceMotion) {
    setInterval(function () {
      if (document.hidden) return;
      danmaku(pick(AMBIENT) + (Math.random() > 0.6 ? ' ' + pick(['😂', '🔥', '⚽', '😭', '🐕']) : ''));
    }, 3600);
  }

  /* ---------------- 粒子 ---------------- */
  function burst(words, x, y, count) {
    if (reduceMotion) return;
    var n = count || 10;
    for (var i = 0; i < n; i++) {
      var el = document.createElement('span');
      el.className = 'particle';
      el.textContent = pick(words);
      el.style.left = (x || window.innerWidth / 2) + 'px';
      el.style.top = (y || window.innerHeight / 2) + 'px';
      el.style.setProperty('--dx', rand(-280, 280).toFixed(0) + 'px');
      el.style.setProperty('--dy', rand(-340, -70).toFixed(0) + 'px');
      el.style.setProperty('--rot', rand(-50, 50).toFixed(0) + 'deg');
      el.style.animationDelay = i * 16 + 'ms';
      el.style.color = pick([GREEN, RED, YELLOW, CREAM]);
      document.body.appendChild(el);
      (function (node) {
        setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 1500);
      })(el);
    }
  }

  var flashEl = document.getElementById('flash');
  function flash() {
    if (!flashEl || reduceMotion) return;
    flashEl.classList.remove('on');
    void flashEl.offsetWidth;
    flashEl.classList.add('on');
    setTimeout(function () { flashEl.classList.remove('on'); }, 420);
  }

  function shake() {
    if (reduceMotion) return;
    var main = document.querySelector('main');
    if (!main || !main.animate) return;
    main.animate(
      [
        { transform: 'translate(0,0)' },
        { transform: 'translate(-5px,3px)' },
        { transform: 'translate(4px,-3px)' },
        { transform: 'translate(-2px,1px)' },
        { transform: 'translate(0,0)' }
      ],
      { duration: 240, easing: 'ease-out' }
    );
  }

  /* ---------------- 提示条 ---------------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = 0;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }

  /* ---------------- 静音 ---------------- */
  var hudToggle = document.getElementById('soundToggle');
  var inlineToggle = document.getElementById('soundToggleInline');

  function paintSound() {
    var muted = audio ? audio.isMuted() : false;
    if (hudToggle) {
      hudToggle.textContent = muted ? '🔇 静音' : '🔊 声音';
      hudToggle.setAttribute('aria-pressed', muted ? 'false' : 'true');
    }
    if (inlineToggle) inlineToggle.textContent = muted ? '🔇 声音：关' : '🔊 声音：开';
  }

  function toggleSound() {
    if (audio) audio.toggle();
    paintSound();
  }

  if (hudToggle) hudToggle.addEventListener('click', toggleSound);
  if (inlineToggle) inlineToggle.addEventListener('click', toggleSound);
  paintSound();

  /* ---------------- 音效键：从插槽生成 ---------------- */
  var padsRoot = document.getElementById('pads');
  var padBySound = {};

  if (padsRoot && audio) {
    audio.slots.forEach(function (slot) {
      var pad = document.createElement('button');
      pad.type = 'button';
      pad.className = 'pad';
      pad.setAttribute('data-sound', slot.id);
      pad.setAttribute('data-key', slot.key);
      pad.innerHTML =
        '<span class="pad-key">' + slot.key + '</span>' +
        '<span class="pad-icon" aria-hidden="true">' + slot.icon + '</span>' +
        '<span class="pad-name">' + slot.label + '</span>' +
        '<span class="pad-en">' + slot.en + '</span>' +
        '<span class="pad-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' +
        '<span class="pad-state" aria-hidden="true"></span>';
      padsRoot.appendChild(pad);
      padBySound[slot.id] = pad;

      pad.addEventListener('click', function () {
        var result = playSound(slot.id);
        pad.classList.add('playing');
        setTimeout(function () { pad.classList.remove('playing'); }, 620);

        if (result === 'missing') {
          pad.classList.add('missing');
          toast('还没有放置 ' + slot.file + ' · 看下方「声音设置」');
          return;
        }
        danmaku(slot.label, { size: 1.2 });
        var r = pad.getBoundingClientRect();
        burst([slot.label], r.left + r.width / 2, r.top + r.height / 2, 5);
      });
    });
  }

  /* ---------------- 键盘 ---------------- */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    var key = (e.key || '').toLowerCase();
    if (key === 'm') { toggleSound(); return; }
    if (!audio) return;
    for (var i = 0; i < audio.slots.length; i++) {
      if (audio.slots[i].key.toLowerCase() === key) {
        var pad = padBySound[audio.slots[i].id];
        if (pad) pad.click();
        return;
      }
    }
  });

  /* ---------------- 声音设置面板 ---------------- */
  var panel = document.getElementById('soundPanel');
  var panelBody = document.getElementById('soundPanelBody');
  var panelToggle = document.getElementById('soundPanelToggle');

  function badge(state) {
    if (state === 'ready') return '<span class="sp-badge sp-ok">已就绪</span>';
    if (state === 'missing') return '<span class="sp-badge sp-missing">未找到</span>';
    return '<span class="sp-badge sp-unknown">检测中</span>';
  }

  function renderPanel(list) {
    if (!panelBody) return;
    var missing = list.filter(function (s) { return s.state === 'missing'; }).length;

    if (panelToggle) {
      panelToggle.textContent = missing === 0
        ? '⚙ 声音设置 · 全部就绪'
        : '⚙ 声音设置 · 还差 ' + missing + ' 个文件';
    }

    panelBody.innerHTML = list.map(function (slot) {
      return (
        '<div class="sp-row">' +
          '<span class="sp-icon" aria-hidden="true">' + slot.icon + '</span>' +
          '<span class="sp-name"><b>' + slot.label + '</b><em>' + slot.en + '</em></span>' +
          '<code class="sp-path">assets/sounds/' + slot.file + '</code>' +
          badge(slot.state) +
          '<button type="button" class="sp-try" data-try="' + slot.id + '">试听</button>' +
        '</div>'
      );
    }).join('');

    panelBody.querySelectorAll('[data-try]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var result = playSound(btn.getAttribute('data-try'));
        if (result === 'missing') toast('这个文件还没有放置');
      });
    });

    // 同步按键上的状态点
    list.forEach(function (slot) {
      var pad = padBySound[slot.id];
      if (!pad) return;
      pad.classList.toggle('missing', slot.state === 'missing');
    });
  }

  if (panelToggle && panel) {
    panelToggle.addEventListener('click', function () {
      var open = panel.hasAttribute('hidden');
      if (open) {
        panel.removeAttribute('hidden');
        if (audio) renderPanel(audio.probe());
      } else {
        panel.setAttribute('hidden', '');
      }
      panelToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  window.addEventListener('speed-sound-status', function (e) {
    renderPanel(e.detail);
  });

  if (audio) {
    renderPanel(audio.status());
    setTimeout(function () { renderPanel(audio.probe()); }, 400);
  }

  /* ---------------- 通用 data-sound ---------------- */
  $$('[data-sound]').forEach(function (el) {
    if (el.classList.contains('pad')) return;
    el.addEventListener('click', function () {
      var result = playSound(el.getAttribute('data-sound'));
      if (result === 'missing') toast('这个音效还没有放置');
    });
  });

  /* ---------------- SIUUU ---------------- */
  var siuuuBtn = document.getElementById('siuuuBtn');
  var siuuuCount = document.getElementById('siuuuCount');
  var siuuuTitle = document.getElementById('siuuuTitle');
  var siuuuTotal = 0;

  if (siuuuBtn) {
    siuuuBtn.addEventListener('click', function () {
      siuuuTotal++;
      if (siuuuCount) siuuuCount.textContent = String(siuuuTotal);
      playSound('siuuu');
      var r = siuuuBtn.getBoundingClientRect();
      burst(['SIUUU', 'SIUUUUU', '⚽', '🐐', 'SEWEY', '👑'], r.left + r.width / 2, r.top + r.height / 2, 16);
      danmaku('SIUUUUUU!', { color: 'dm-y', size: 1.7, duration: 4.6 });
      if (siuuuTotal % 5 === 0) flash();
      shake();
      if (siuuuTitle) {
        siuuuTitle.style.transform = 'scale(1.06) rotate(-1.6deg)';
        setTimeout(function () { siuuuTitle.style.transform = ''; }, 130);
      }
    });
  }

  /* ---------------- 右下音效板 ---------------- */
  var SETS = {
    bark: { words: ['汪！', 'WOOF', '汪汪汪', 'BARK', '🐕'], color: 'dm-y' },
    siuuu: { words: ['SIUUU', 'SIUUUUU', 'SEWEY', '⚽'], color: 'dm-g' },
    scream: { words: ['啊——', 'WHY', 'NOOO', '😤', '啊啊啊'], color: 'dm-r' },
    horn: { words: ['WORLD CUP', '🏆', '2026', 'CHAMPIONS'], color: '' }
  };

  var board = document.querySelector('.board');
  if (board) {
    board.addEventListener('click', function (event) {
      var btn = event.target.closest('button');
      if (!btn) return;
      var key = btn.getAttribute('data-sound');
      if (!key) return;
      playSound(key);
      var set = SETS[key] || SETS.bark;
      for (var i = 0; i < 4; i++) {
        danmaku(pick(set.words), { color: set.color, delay: i * 0.22, duration: rand(4.5, 6.5), size: rand(1, 1.5) });
      }
      var r = btn.getBoundingClientRect();
      burst(set.words, r.left + r.width / 2, r.top, 8);
      shake();
    });
  }

  /* ---------------- 表情包 ---------------- */
  var barkClicks = 0;
  var barkOverlay = document.getElementById('barkOverlay');
  var barkText = document.getElementById('barkText');

  function closeBark() {
    if (barkOverlay) barkOverlay.classList.remove('on');
  }
  if (barkOverlay) barkOverlay.addEventListener('click', closeBark);

  $$('.meme').forEach(function (card) {
    card.addEventListener('click', function () {
      var word = card.getAttribute('data-meme') || 'SIUUU';
      var r = card.getBoundingClientRect();
      burst(word.split(' '), r.left + r.width / 2, r.top + r.height / 2, 10);
      danmaku(word, { size: 1.3 });
      shake();

      if (word === 'BARK') {
        barkClicks++;
        if (barkClicks >= 5 && barkOverlay && barkText) {
          barkText.textContent = 'WOOF WOOF WOOF';
          barkOverlay.classList.add('on');
          var lines = ['WOOF WOOF WOOF', '汪 汪 汪 汪', 'BARK BARK BARK'];
          var idx = 0;
          var timer = setInterval(function () {
            idx = (idx + 1) % lines.length;
            barkText.textContent = lines[idx];
            playSound('bark');
          }, 420);
          setTimeout(function () {
            clearInterval(timer);
            closeBark();
            barkClicks = 0;
          }, 2600);
        }
      }
    });
  });

  /* ---------------- 播放器 ---------------- */
  var player = document.getElementById('player');
  var playerFrame = document.getElementById('playerFrame');
  var playerTitle = document.getElementById('playerTitle');
  var playerLink = document.getElementById('playerLink');
  var playerClose = document.getElementById('playerClose');

  function openPlayer(bv, title) {
    if (!player || !playerFrame || !bv) return;
    if (playerTitle) playerTitle.textContent = title || 'VIDEO';
    if (playerLink) playerLink.href = 'https://www.bilibili.com/video/' + bv + '/';
    playerFrame.innerHTML =
      '<iframe src="https://player.bilibili.com/player.html?bvid=' + bv +
      '&page=1&high_quality=1&danmaku=1&autoplay=0" allowfullscreen="true" scrolling="no" frameborder="0" title="' +
      (title || 'video') + '"></iframe>';
    player.classList.add('on');
    player.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closePlayer() {
    if (!player) return;
    player.classList.remove('on');
    player.setAttribute('aria-hidden', 'true');
    if (playerFrame) playerFrame.innerHTML = '';
    document.body.style.overflow = '';
  }

  document.addEventListener('click', function (e) {
    var card = e.target.closest ? e.target.closest('.video, .tl-video') : null;
    if (!card) return;
    openPlayer(card.getAttribute('data-bv'), card.getAttribute('data-title'));
  });

  /* ---------------- 从 content.json 渲染（编辑器保存的内容） ---------------- */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderVideos(list) {
    var host = document.getElementById('videoList') || document.querySelector('#videos .videos');
    if (!host || !Array.isArray(list)) return;
    var classes = ['a', 'b', 'c', 'd', 'e', 'f'];
    host.innerHTML = list.filter(function (v) { return v && v.bv; }).map(function (v, i) {
      return (
        '<button class="video" type="button" data-bv="' + esc(v.bv) + '" data-title="' + esc(v.title || v.short || v.bv) + '">' +
        '<span class="video-thumb video-thumb-' + classes[i % classes.length] + '"><span class="video-play" aria-hidden="true">▶</span><span class="video-badge">BILIBILI</span></span>' +
        '<span class="video-title">' + esc(v.short || v.title || v.bv) + '</span>' +
        '<span class="video-meta">' + esc(v.meta || 'B 站视频') + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderTracks(list) {
    var host = document.getElementById('trackList') || document.querySelector('#music .tracks');
    if (!host || !Array.isArray(list)) return;
    host.innerHTML = list.map(function (t) {
      if (!t || !t.name) return '';
      var action = t.bv
        ? '<button class="tl-video" type="button" data-bv="' + esc(t.bv) + '" data-title="' + esc(t.label || t.name) + '">▶ MV</button>'
        : '<a class="tl-search" href="https://search.bilibili.com/all?keyword=' + encodeURIComponent(t.search || t.name) + '" target="_blank" rel="noreferrer">搜 MV ↗</a>';
      return (
        '<li class="track">' +
        '<span class="track-bar" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
        '<span class="track-name">' + esc(t.name) + '</span>' +
        '<span class="track-meta">' + esc(t.meta || '') + '</span>' +
        '<span class="track-actions">' + action + '</span>' +
        '</li>'
      );
    }).join('');
  }

  function loadContent() {
    if (!window.fetch) return;
    fetch('/content.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        renderVideos(data.videos);
        renderTracks(data.tracks);
      })
      .catch(function () { /* 读不到就保留 HTML 里的静态内容 */ });
  }
  loadContent();

  if (playerClose) playerClose.addEventListener('click', closePlayer);
  if (player) {
    player.addEventListener('click', function (e) {
      if (e.target === player) closePlayer();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closePlayer(); closeBark(); }
  });

  /* ---------------- 数字滚动 / 进场 ---------------- */
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var decimals = String(el.getAttribute('data-count')).indexOf('.') >= 0 ? 1 : 0;
    if (reduceMotion) { el.textContent = to.toFixed(decimals) + suffix; return; }
    var start = performance.now();
    var duration = 1300;
    function step(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      el.classList.add('in');
      if (el.hasAttribute('data-count')) countUp(el);
      revealObserver.unobserve(el);
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });

  $$('.reveal').forEach(function (el) { revealObserver.observe(el); });
  $$('[data-count]').forEach(function (el) { revealObserver.observe(el); });

  /* ---------------- 倾斜 ---------------- */
  $$('[data-tilt]').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || reduceMotion) return;
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--ry', (px * 9).toFixed(2) + 'deg');
      el.style.setProperty('--rx', (-py * 9).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', function () {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });

  /* ---------------- 视差 + 速度表 ---------------- */
  var heroTitle = document.querySelector('.hero-title');
  var heroGlow = document.querySelector('.hero-glow');
  var heroGrid = document.querySelector('.hero-grid');
  var kmhEl = document.getElementById('kmh');
  var needle = document.getElementById('needle');

  var pointerX = 0, pointerY = 0, currentX = 0, currentY = 0;
  var lastScroll = window.scrollY;
  var speed = 0;

  window.addEventListener('pointermove', function (e) {
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  function frame() {
    currentX += (pointerX - currentX) * 0.06;
    currentY += (pointerY - currentY) * 0.06;

    if (!reduceMotion) {
      if (heroTitle) heroTitle.style.transform = 'translate3d(' + (currentX * 10).toFixed(2) + 'px,' + (currentY * 8).toFixed(2) + 'px,0)';
      if (heroGlow) heroGlow.style.transform = 'translate3d(' + (currentX * -34).toFixed(2) + 'px,' + (currentY * -24).toFixed(2) + 'px,0)';
      if (heroGrid) heroGrid.style.transform = 'translate3d(' + (currentX * 7).toFixed(2) + 'px,' + (currentY * 7).toFixed(2) + 'px,0)';
    }

    var y = window.scrollY;
    var delta = y - lastScroll;
    lastScroll = y;
    var target = Math.min(1, Math.abs(delta) / 55);
    speed += (target - speed) * 0.22;
    if (speed < 0.004) speed = 0;

    var kmh = Math.round(speed * 999);
    if (kmhEl && kmhEl.textContent !== String(kmh)) kmhEl.textContent = String(kmh);
    if (needle) needle.style.width = Math.min(100, speed * 100).toFixed(1) + '%';

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------------- 欢迎弹幕 ---------------- */
  if (!reduceMotion) {
    setTimeout(function () {
      danmaku('刚开播 · 大家都来了', { color: 'dm-g', size: 1.2 });
      setTimeout(function () { danmaku('甲亢哥！甲亢哥！', { color: 'dm-y', size: 1.35 }); }, 900);
    }, 1400);
  }
})();
