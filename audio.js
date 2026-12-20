/* ============================================================
   音效插槽引擎
   ------------------------------------------------------------
   这里不再合成任何声音。你只需要把音频文件按下面的 file 名字
   放进 assets/sounds/ 目录，页面上对应的键就会出声。
   没有放文件时，按键不会报错，只会提示“还没有放置 xxx.mp3”。
   ============================================================ */
(function () {
  'use strict';

  // 想加音效：照着格式加一条，HTML 会自动生成对应的键。
  var SLOTS = [
    { id: 'bark',    label: '狗叫',     en: 'BARK',      key: 'Q', icon: '🐕', file: 'bark.mp3',    hint: '直播里的经典反应' },
    { id: 'siuuu',   label: 'SIUUU',    en: 'SIGNATURE', key: 'W', icon: '⚽', file: 'siuuu.mp3',   hint: '进球 / C 罗' },
    { id: 'scream',  label: '尖叫',     en: 'SCREAM',    key: 'E', icon: '😱', file: 'scream.mp3',  hint: '破音那种' },
    { id: 'crowd',   label: '围观人群', en: 'CROWD',     key: 'R', icon: '👥', file: 'crowd.mp3',   hint: '街上被围住' },
    { id: 'whistle', label: '开场哨',   en: 'WHISTLE',   key: 'A', icon: '📣', file: 'whistle.mp3', hint: '比赛开始' },
    { id: 'horn',    label: '进球汽笛', en: 'GOAL HORN', key: 'S', icon: '🏆', file: 'horn.mp3',    hint: '进球时刻' },
    { id: 'boom',    label: '破防爆炸', en: 'RAGE',      key: 'D', icon: '💥', file: 'boom.mp3',    hint: '游戏输了' },
    { id: 'coin',    label: '打赏提示', en: 'ALERT',     key: 'F', icon: '🔔', file: 'coin.mp3',    hint: '礼物 / 订阅' }
  ];

  var BASE = '/assets/sounds/';
  var VOLUME = 0.85;
  var cache = {};
  var muted = false;

  function byId(id) {
    for (var i = 0; i < SLOTS.length; i++) if (SLOTS[i].id === id) return SLOTS[i];
    return null;
  }

  function urlFor(slot) {
    return BASE + slot.file;
  }

  function records() {
    return SLOTS.map(function (slot) {
      var rec = cache[slot.id];
      return Object.assign({}, slot, {
        src: urlFor(slot),
        state: rec ? rec.state : 'unknown'
      });
    });
  }

  function notify() {
    window.dispatchEvent(new CustomEvent('speed-sound-status', { detail: records() }));
  }

  function ensure(slot) {
    if (cache[slot.id]) return cache[slot.id];

    var audio = new Audio();
    audio.preload = 'auto';
    audio.volume = muted ? 0 : VOLUME;
    audio.src = urlFor(slot);

    var rec = { audio: audio, state: 'unknown' };
    cache[slot.id] = rec;

    audio.addEventListener('canplaythrough', function () {
      if (rec.state !== 'ready') {
        rec.state = 'ready';
        notify();
      }
    });
    audio.addEventListener('loadeddata', function () {
      if (rec.state !== 'ready') {
        rec.state = 'ready';
        notify();
      }
    });
    audio.addEventListener('error', function () {
      rec.state = 'missing';
      notify();
    });

    try {
      audio.load();
    } catch (e) {
      /* 忽略 */
    }
    return rec;
  }

  /**
   * 播放一个音效
   * @returns {'playing'|'missing'|'muted'|'error'}
   */
  function play(id) {
    var slot = byId(id);
    if (!slot) return 'error';
    if (muted) return 'muted';

    var rec = ensure(slot);
    if (rec.state === 'missing') return 'missing';

    try {
      rec.audio.currentTime = 0;
      var promise = rec.audio.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(function () {
          if (rec.state !== 'missing') {
            rec.state = 'missing';
            notify();
          }
        });
      }
      return 'playing';
    } catch (e) {
      return 'error';
    }
  }

  function probe() {
    SLOTS.forEach(ensure);
    return records();
  }

  function setMuted(value) {
    muted = !!value;
    SLOTS.forEach(function (slot) {
      var rec = cache[slot.id];
      if (rec) rec.audio.volume = muted ? 0 : VOLUME;
    });
    return muted;
  }

  function toggle() {
    return setMuted(!muted);
  }

  window.SpeedAudio = {
    slots: SLOTS,
    play: play,
    probe: probe,
    status: records,
    setMuted: setMuted,
    toggle: toggle,
    isMuted: function () { return muted; },
    urlFor: urlFor
  };
})();
