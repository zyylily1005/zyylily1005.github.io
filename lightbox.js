/* ============================================================
   图片灯箱：任何一张站内照片/梗图点开都能放大看
   - 点图片打开，点遮罩 / 按 Esc / 点关闭按钮关闭
   - 同一组内可用左右键或两侧按钮切换
   ============================================================ */
(function () {
  'use strict';

  var SELECTOR = '.photo-band img, .photo-img, .meme-photo';

  var groups = {
    photos: Array.prototype.slice.call(document.querySelectorAll('.photo-band img')),
    memes: Array.prototype.slice.call(document.querySelectorAll('.meme-photo'))
  };

  var overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '图片查看');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML =
    '<div class="lb-top">' +
      '<span class="lb-count" id="lbCount"></span>' +
      '<button type="button" class="lb-close" id="lbClose" aria-label="关闭">×</button>' +
    '</div>' +
    '<button type="button" class="lb-nav lb-prev" id="lbPrev" aria-label="上一张">‹</button>' +
    '<figure class="lb-figure">' +
      '<img class="lb-img" id="lbImg" alt="" />' +
      '<figcaption class="lb-caption" id="lbCaption"></figcaption>' +
    '</figure>' +
    '<button type="button" class="lb-nav lb-next" id="lbNext" aria-label="下一张">›</button>';
  document.body.appendChild(overlay);

  var imgEl = overlay.querySelector('#lbImg');
  var capEl = overlay.querySelector('#lbCaption');
  var countEl = overlay.querySelector('#lbCount');
  var prevBtn = overlay.querySelector('#lbPrev');
  var nextBtn = overlay.querySelector('#lbNext');
  var closeBtn = overlay.querySelector('#lbClose');

  var current = [];
  var index = 0;
  var sourceEl = null;

  function open(list, i, trigger) {
    current = list;
    index = i;
    sourceEl = trigger || null;
    render();
    overlay.classList.add('on');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function render() {
    var el = current[index];
    if (!el) return;
    imgEl.src = el.currentSrc || el.src;
    imgEl.alt = el.alt || '';
    var caption = el.getAttribute('data-caption') || el.alt || '';
    capEl.textContent = caption;
    capEl.style.display = caption ? '' : 'none';
    countEl.textContent = current.length > 1 ? index + 1 + ' / ' + current.length : '';
    prevBtn.hidden = current.length <= 1;
    nextBtn.hidden = current.length <= 1;
  }

  function close() {
    overlay.classList.remove('on');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (sourceEl && sourceEl.focus) sourceEl.focus();
    current = [];
    index = 0;
    sourceEl = null;
  }

  function step(delta) {
    if (current.length <= 1) return;
    index = (index + delta + current.length) % current.length;
    render();
  }

  function attach(el, list) {
    if (el.tagName !== 'IMG') return;
    el.classList.add('zoomable');
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', (el.alt || '图片') + ' · 点击放大');

    function trigger(event) {
      event.preventDefault();
      event.stopPropagation();
      var i = list.indexOf(el);
      if (i < 0) i = 0;
      open(list, i, el);
    }

    el.addEventListener('click', trigger);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') trigger(e);
    });
  }

  Object.keys(groups).forEach(function (key) {
    groups[key].forEach(function (el) { attach(el, groups[key]); });
  });

  // 单张照片墙（.photo-img）也归入 photos 组
  Array.prototype.forEach.call(document.querySelectorAll('.photo-img'), function (el) {
    if (!groups.photos.includes(el)) {
      groups.photos.push(el);
      attach(el, groups.photos);
    }
  });

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) close();
  });
  prevBtn.addEventListener('click', function () { step(-1); });
  nextBtn.addEventListener('click', function () { step(1); });

  document.addEventListener('keydown', function (e) {
    if (!overlay.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });
})();
