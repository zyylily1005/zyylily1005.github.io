/* ============================================================
   文字翻滚动效（移植自 atelier-ui-codrops-main 的 TextRoll）
   ------------------------------------------------------------
   原理：每个字做成一列，列里叠着 cycles 份相同的字，间隔 100%。
   播放时整列从 cycles*100% 位移回到 0，被 overflow 裁掉的过程中
   看起来就是一个字“滚”进原位。悬停单字触发，滚动进入视口整行触发。
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  var CYCLES = 2;
  var DURATION = 760;
  var EASE = 'cubic-bezier(0.84, 0, 0.22, 1)';

  function makeLetter(char) {
    var wrap = document.createElement('span');
    wrap.className = 'fx-roll';
    wrap.setAttribute('aria-hidden', 'true');

    for (var i = 0; i < CYCLES; i++) {
      var clone = document.createElement('span');
      clone.className = 'fx-clone';
      clone.textContent = char;
      clone.style.top = (i + 1) * -100 + '%';
      wrap.appendChild(clone);
    }

    var current = document.createElement('span');
    current.className = 'fx-cur';
    current.textContent = char;
    wrap.appendChild(current);

    return wrap;
  }

  function split(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var textNodes = [];
    var node;

    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.trim()) textNodes.push(node);
    }

    textNodes.forEach(function (textNode) {
      var fragment = document.createDocumentFragment();
      Array.from(textNode.nodeValue).forEach(function (char) {
        if (/\s/.test(char)) fragment.appendChild(document.createTextNode(char));
        else fragment.appendChild(makeLetter(char));
      });
      textNode.parentNode.replaceChild(fragment, textNode);
    });

    return Array.prototype.slice.call(root.querySelectorAll('.fx-roll'));
  }

  function playOne(el, delay, dir) {
    if (!el || !el.animate) return;

    var clones = Array.prototype.slice.call(el.querySelectorAll('.fx-clone'));
    var current = el.querySelector('.fx-cur');
    if (!current) return;

    clones.forEach(function (clone, i) {
      clone.style.top = (i + 1) * dir * -100 + '%';
      clone.style.left = '0';
    });

    var from = dir * CYCLES * 100;
    var nodes = [current].concat(clones);
    nodes.forEach(function (node) {
      node.getAnimations().forEach(function (anim) { anim.cancel(); });
      node.animate(
        [
          { transform: 'translateY(' + from + '%)' },
          { transform: 'translateY(0%)' }
        ],
        { duration: DURATION, delay: delay, easing: EASE, fill: 'both' }
      );
    });
  }

  function playAll(letters, stagger) {
    var dir = Math.random() > 0.5 ? 1 : -1;
    letters.forEach(function (el, i) {
      playOne(el, i * stagger, dir);
    });
  }

  function init(root) {
    var label = root.textContent.trim();
    var letters = split(root);
    if (!letters.length) return;

    // 无障碍：给读屏留一份完整文本，滚动用的重复字隐藏
    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = label;
    root.insertBefore(sr, root.firstChild);

    letters.forEach(function (el) {
      el.addEventListener('pointerenter', function () {
        playOne(el, 0, Math.random() > 0.5 ? 1 : -1);
      });
    });

    var played = false;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting || played) return;
            played = true;
            playAll(letters, 26);
            io.disconnect();
          });
        },
        { threshold: 0.3 }
      );
      io.observe(root);
    } else {
      playAll(letters, 26);
    }
  }

  function boot() {
    Array.prototype.slice
      .call(document.querySelectorAll('[data-roll]'))
      .forEach(init);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
