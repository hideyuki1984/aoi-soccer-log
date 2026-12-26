(() => {
  'use strict';

  const STORAGE_KEY = 'aoi_soccer_practice_log_v2';
  const LEGACY_STORAGE_KEY = 'aoi_soccer_practice_log_v1';
  const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

  const CONDITION_META = {
    genki: { label: '元気', emoji: '😄' },
    normal: { label: 'ふつう', emoji: '🙂' },
    tired: { label: '疲れ気味', emoji: '😮‍💨' }
  };

  const WEATHER_META = {
    sunny: { label: '晴れ', emoji: '☀️' },
    cloudy: { label: 'くもり', emoji: '☁️' },
    indoor: { label: '雨・室内', emoji: '🏠' },
    cold: { label: '寒い', emoji: '❄️' }
  };

  const DEFAULT_COURSES = {
    '60': {
      id: '60',
      name: '60分コース',
      subtitle: 'しっかり自主練',
      items: [
        { key: '①アップ', label: 'ウォーミングアップ', minutes: 10 },
        { key: '②リフティング', label: 'リフティング', minutes: 15 },
        { key: '③ボールC', label: 'ボールコントロール', minutes: 20 },
        { key: '④テニス', label: 'テニスボール', minutes: 5 },
        { key: '⑤リフ2回目', label: 'リフティング2回目', minutes: 5 },
        { key: '⑥仕上げ', label: '仕上げトレーニング', minutes: 5 }
      ]
    },
    '30': {
      id: '30',
      name: '30分コース',
      subtitle: '基本の自主練',
      items: [
        { key: '①アップ', label: 'ウォーミングアップ', minutes: 3 },
        { key: '②リフティング', label: 'リフティング', minutes: 10 },
        { key: '③アジリティ', label: 'アジリティ', minutes: 5 },
        { key: '④ボールC', label: 'ボールコントロール', minutes: 9 },
        { key: '⑤テニス', label: 'テニスボール', minutes: 3 }
      ]
    }
  };

  const DEFAULT_SETTINGS = {
    soundPreset: 'whistle', // whistle | chime | beep | silent
    countdownBeep: true,
    confetti: true,
    theme: 'system' // system | light | dark
  };

  const INITIAL_DATA = {
    goals: {
      '2026-11': '29回安定',
      '2026-12': '29回安定'
    },
    records: {
      '2026-11-26': { course: '60', lifting: 23, done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-11-27': { course: '60', lifting: 7,  done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目'] },
      '2026-11-28': { course: '60', lifting: 12, done: ['②リフティング', '③ボールC', '④テニス', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-11-29': { course: '60', lifting: 12, done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-12-02': { course: '60', lifting: 11, done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-12-03': { course: '60', lifting: null, done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目'] },
      '2026-12-07': { course: '60', lifting: 10, done: ['②リフティング', '③ボールC', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-12-08': { course: '60', lifting: 12, done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-12-09': { course: '60', lifting: 10, done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-12-10': { course: '60', lifting: 11, done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-12-11': { course: '60', lifting: 9,  done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-12-15': { course: '60', lifting: 12, done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-12-16': { course: '60', lifting: 10, done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-12-17': { course: '60', lifting: 12, done: ['①アップ', '②リフティング', '③ボールC', '④テニス', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-12-20': { course: '60', lifting: 10, done: ['②リフティング', '③ボールC', '⑤リフ2回目', '⑥仕上げ'] },
      '2026-12-21': { course: '60', lifting: 20, done: ['①アップ', '②リフティング', '③ボールC'] },
      '2026-12-22': { course: '60', lifting: 11, done: ['②リフティング', '③ボールC'] }
    }
  };

  // ==================== HELPERS ====================
  const clone = obj => JSON.parse(JSON.stringify(obj));
  const pad2 = n => String(n).padStart(2, '0');

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function parseDateStr(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatDateWeekday(str) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    const dt = parseDateStr(str);
    return `${str}（${WEEKDAYS[dt.getDay()]}）`;
  }

  function shiftDate(str, delta) {
    const dt = parseDateStr(str);
    dt.setDate(dt.getDate() + delta);
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
  }

  function getMonthKey(str) {
    return str.slice(0, 7);
  }

  function shiftMonth(mk, delta) {
    const [y, m] = mk.split('-').map(Number);
    const dt = new Date(y, m - 1 + delta, 1);
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}`;
  }

  function formatMonthLabel(mk) {
    const [y, m] = mk.split('-').map(Number);
    return `${y}年${m}月`;
  }

  function extractGoalNumber(goalText) {
    if (!goalText) return 29;
    const m = String(goalText).match(/(\d+)\s*回/) || String(goalText).match(/(\d+)/);
    return m ? Number(m[1]) : 29;
  }

  function normalizeCourses(rawCourses) {
    const out = {};
    if (rawCourses && typeof rawCourses === 'object') {
      Object.keys(rawCourses).forEach(id => {
        const c = rawCourses[id];
        if (!c || typeof c !== 'object' || !Array.isArray(c.items) || !c.items.length) return;
        out[id] = {
          id,
          name: typeof c.name === 'string' && c.name.trim() ? c.name.trim() : `${id}コース`,
          subtitle: typeof c.subtitle === 'string' ? c.subtitle.trim() : '',
          items: c.items
            .filter(it => it && typeof it.key === 'string' && it.key.trim())
            .map(it => ({
              key: it.key.trim(),
              label: typeof it.label === 'string' ? it.label.trim() : it.key.trim(),
              minutes: Math.max(1, Math.min(180, Math.floor(Number(it.minutes) || 5)))
            }))
        };
      });
    }
    if (!Object.keys(out).length) return clone(DEFAULT_COURSES);
    return out;
  }

  function normalizeStore(raw) {
    const clean = {
      goals: {},
      records: {},
      courses: clone(DEFAULT_COURSES),
      settings: { ...DEFAULT_SETTINGS }
    };
    if (!raw || typeof raw !== 'object') return clean;

    if (raw.courses && typeof raw.courses === 'object') {
      clean.courses = normalizeCourses(raw.courses);
    }
    if (raw.settings && typeof raw.settings === 'object') {
      clean.settings = {
        soundPreset: ['whistle', 'chime', 'beep', 'silent'].includes(raw.settings.soundPreset)
          ? raw.settings.soundPreset : DEFAULT_SETTINGS.soundPreset,
        countdownBeep: typeof raw.settings.countdownBeep === 'boolean'
          ? raw.settings.countdownBeep : DEFAULT_SETTINGS.countdownBeep,
        confetti: typeof raw.settings.confetti === 'boolean'
          ? raw.settings.confetti : DEFAULT_SETTINGS.confetti,
        theme: ['system', 'light', 'dark'].includes(raw.settings.theme)
          ? raw.settings.theme : DEFAULT_SETTINGS.theme
      };
    }
    if (raw.goals && typeof raw.goals === 'object') {
      Object.keys(raw.goals).sort().forEach(k => {
        if (/^\d{4}-\d{2}$/.test(k) && typeof raw.goals[k] === 'string') {
          clean.goals[k] = raw.goals[k];
        }
      });
    }
    if (raw.records && typeof raw.records === 'object') {
      Object.keys(raw.records).sort().forEach(k => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
        const r = raw.records[k];
        if (!r || typeof r !== 'object') return;
        const course = typeof r.course === 'string' && r.course.trim() ? r.course.trim() : '60';
        let lifting = null;
        if (r.lifting !== null && r.lifting !== undefined && r.lifting !== '') {
          const n = Number(r.lifting);
          if (!Number.isNaN(n) && n >= 0) lifting = Math.floor(n);
        }
        const done = Array.isArray(r.done)
          ? Array.from(new Set(r.done.filter(x => typeof x === 'string')))
          : [];
        const rec = { course, lifting, done };
        if (r.condition && CONDITION_META[r.condition]) rec.condition = r.condition;
        if (r.weather && WEATHER_META[r.weather]) rec.weather = r.weather;
        if (typeof r.note === 'string' && r.note.trim()) rec.note = r.note.trim();
        clean.records[k] = rec;
      });
    }
    return clean;
  }

  function loadStore() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (saved) return normalizeStore(JSON.parse(saved));
    } catch (e) {
      // Ignore storage errors
    }
    return normalizeStore(INITIAL_DATA);
  }

  function persistStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.store));
    } catch (e) {
      // Ignore quota errors
    }
  }

  // ==================== STATE ====================
  const loadedStore = loadStore();
  const todayStr = getTodayStr();
  const initialLatestDate = Object.keys(loadedStore.records).sort().slice(-1)[0];

  const state = {
    store: loadedStore,
    activeTab: 'record',
    // Record draft
    draftDate: todayStr,
    draftCourse: '60',
    draftLifting: null,
    draftDone: [],
    draftCondition: '',
    draftWeather: '',
    draftNote: '',
    // Calendar
    calMonth: initialLatestDate ? getMonthKey(initialLatestDate) : getMonthKey(todayStr),
    calSelectedDate: initialLatestDate || todayStr,
    historyScope: 'month',
    // Analytics
    chartRange: 'all',
    selectedChartDate: null,
    // Data tab
    exportMode: 'compat', // compat | full
    // Course editor
    editingCourseId: Object.keys(loadedStore.courses)[0] || '60',
    // Accurate timestamp-based Timer
    timer: {
      itemKey: null,
      itemLabel: '',
      endTimeMs: 0,
      remainingSec: 0,
      running: false,
      lastCountdownSec: -1,
      intervalId: null
    },
    deferredPwaPrompt: null
  };

  function getCourseDef(courseId) {
    return state.store.courses[courseId]
      || DEFAULT_COURSES[courseId]
      || Object.values(state.store.courses)[0]
      || DEFAULT_COURSES['60'];
  }

  function getCourseMinutes(cDef) {
    return cDef.items.reduce((s, it) => s + (Number(it.minutes) || 0), 0);
  }

  function getSortedDates() {
    return Object.keys(state.store.records).sort();
  }

  function getGoalForMonth(mk) {
    if (state.store.goals[mk]) return state.store.goals[mk];
    const keys = Object.keys(state.store.goals).sort();
    return keys.length ? state.store.goals[keys[keys.length - 1]] : '29回安定';
  }

  function loadDraft(dateStr) {
    state.draftDate = dateStr;
    const rec = state.store.records[dateStr];
    if (rec) {
      state.draftCourse = state.store.courses[rec.course] ? rec.course : Object.keys(state.store.courses)[0];
      state.draftLifting = rec.lifting;
      state.draftDone = [...rec.done];
      state.draftCondition = rec.condition || '';
      state.draftWeather = rec.weather || '';
      state.draftNote = rec.note || '';
    } else {
      const dates = getSortedDates();
      const last = dates.length ? state.store.records[dates[dates.length - 1]] : null;
      const defaultC = last && state.store.courses[last.course] ? last.course : Object.keys(state.store.courses)[0];
      state.draftCourse = defaultC || '60';
      state.draftLifting = null;
      state.draftDone = [];
      state.draftCondition = '';
      state.draftWeather = '';
      state.draftNote = '';
    }
  }

  // ==================== STATS & BADGES ENGINE ====================
  function computeStats() {
    const dates = getSortedDates();
    const totalDays = dates.length;
    let best = null;
    let bestDate = null;
    const liftList = [];
    let fullCompleteDays = 0;
    let full60Days = 0;
    const usedCourses = new Set();

    dates.forEach(d => {
      const r = state.store.records[d];
      usedCourses.add(r.course);
      const cDef = getCourseDef(r.course);
      const doneCnt = cDef.items.filter(i => r.done.includes(i.key)).length;
      if (doneCnt === cDef.items.length) {
        fullCompleteDays++;
        if (r.course === '60') full60Days++;
      }
      if (typeof r.lifting === 'number') {
        liftList.push({ date: d, value: r.lifting, rec: r });
        if (best === null || r.lifting > best) {
          best = r.lifting;
          bestDate = d;
        }
      }
    });

    const avg = liftList.length ? liftList.reduce((s, x) => s + x.value, 0) / liftList.length : null;
    const sorted = liftList.map(x => x.value).sort((a, b) => a - b);
    const median = sorted.length
      ? (sorted.length % 2 === 0 ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2 : sorted[Math.floor(sorted.length / 2)])
      : null;
    const recent5 = liftList.slice(-5);
    const recent5Avg = recent5.length ? recent5.reduce((s, x) => s + x.value, 0) / recent5.length : null;

    let maxStreak = 0;
    let curStreak = 0;
    let prev = null;
    dates.forEach(d => {
      curStreak = (prev && shiftDate(prev, 1) === d) ? curStreak + 1 : 1;
      if (curStreak > maxStreak) maxStreak = curStreak;
      prev = d;
    });

    const over10Days = liftList.filter(x => x.value >= 10).length;
    const over20Days = liftList.filter(x => x.value >= 20).length;

    return {
      totalDays, best, bestDate, liftList, avg, median, recent5Avg,
      fullCompleteDays, full60Days, maxStreak, over10Days, over20Days,
      usedCoursesCount: usedCourses.size
    };
  }

  function computeBadges(stats, goalNum) {
    return [
      { id: 'first', icon: '⚽', name: '自主練スタート', desc: 'はじめて記録をつけた', unlocked: stats.totalDays >= 1 },
      { id: 'days15', icon: '🔥', name: 'コツコツ15日', desc: '累計15日以上練習した', unlocked: stats.totalDays >= 15 },
      { id: 'days30', icon: '🗓️', name: '30日マスター', desc: '累計30日以上練習した', unlocked: stats.totalDays >= 30 },
      { id: 'streak4', icon: '🏃', name: '4日連続チャレンジ', desc: '4日連続で自主練した', unlocked: stats.maxStreak >= 4 },
      { id: 'stable10', icon: '🌟', name: '10回安定ゾーン', desc: '10回以上を10日以上記録', unlocked: stats.over10Days >= 10 },
      { id: 'wall20', icon: '🚀', name: '20回の壁突破', desc: 'リフティング20回以上を達成', unlocked: stats.over20Days >= 1 },
      { id: 'perfect10', icon: '💯', name: 'パーフェクト10回', desc: '全項目完了を10回以上達成', unlocked: stats.fullCompleteDays >= 10 },
      { id: 'goal', icon: '🏆', name: `目標 ${goalNum}回クリア`, desc: `リフティング${goalNum}回以上に到達`, unlocked: stats.best !== null && stats.best >= goalNum }
    ];
  }

  // ==================== AUDIO SYNTHESIZER ====================
  let sharedAudioCtx = null;
  function getAudioCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();
    return sharedAudioCtx;
  }

  function playCountdownTick() {
    if (!state.store.settings.countdownBeep || state.store.settings.soundPreset === 'silent') return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 540;
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {}
  }

  function playTimerSound(preset = state.store.settings.soundPreset) {
    if (preset === 'silent') return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (preset === 'whistle') {
        // Soccer referee pea-whistle vibe (FM vibrato around 2650Hz)
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(2550, now);
        osc.frequency.linearRampToValueAtTime(2720, now + 0.08);
        osc.frequency.setValueAtTime(2650, now + 0.55);

        lfo.frequency.value = 38;
        lfoGain.gain.value = 95;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.04);
        gain.gain.setValueAtTime(0.10, now + 0.52);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        lfo.start(now);
        osc.stop(now + 0.74);
        lfo.stop(now + 0.74);
      } else if (preset === 'chime') {
        // Cheerful C5 - E5 - G5 - C6 arpeggio
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          const t = now + i * 0.13;
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.13, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.36);
        });
      } else {
        // Classic sports digital beep-beep-beep
        [0, 0.18, 0.36].forEach((offset, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.value = i === 2 ? 1100 : 880;
          const t = now + offset;
          gain.gain.setValueAtTime(0.06, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.14);
        });
      }
    } catch (e) {}
  }

  // ==================== CONFETTI CELEBRATION ====================
  function triggerConfetti() {
    if (!state.store.settings.confetti) return;
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.classList.remove('hidden');

    const colors = ['#15803d', '#22c55e', '#f59e0b', '#0284c7', '#ef4444'];
    const pieces = Array.from({ length: 75 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 120,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      vx: (Math.random() - 0.5) * 3.5,
      vy: 2.8 + Math.random() * 3.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.18,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frame++;
      if (frame < 130) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.classList.add('hidden');
      }
    }
    requestAnimationFrame(step);
  }

  // ==================== TIMER (TIMESTAMP-ACCURATE) ====================
  function formatMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
  }

  function stopTimer(silent = false) {
    if (state.timer.intervalId) clearInterval(state.timer.intervalId);
    state.timer = {
      itemKey: null, itemLabel: '', endTimeMs: 0, remainingSec: 0,
      running: false, lastCountdownSec: -1, intervalId: null
    };
    renderTimerBanner();
    if (!silent) renderChecklist();
  }

  function finishTimerItem() {
    const key = state.timer.itemKey;
    const label = state.timer.itemLabel;
    if (key && !state.draftDone.includes(key)) {
      state.draftDone.push(key);
    }
    playTimerSound();
    stopTimer(true);
    renderChecklist();
    showToast(`${label} 完了！ナイスファイト！`);
  }

  function startItemTimer(itemKey, label, minutes) {
    // Unlock audio context on user tap (important for iOS Safari)
    getAudioCtx();
    if (state.timer.itemKey === itemKey) {
      toggleTimerPause();
      return;
    }
    if (state.timer.intervalId) clearInterval(state.timer.intervalId);
    const totalSec = minutes * 60;
    state.timer = {
      itemKey,
      itemLabel: `${itemKey} ${label}`,
      endTimeMs: Date.now() + totalSec * 1000,
      remainingSec: totalSec,
      running: true,
      lastCountdownSec: -1,
      intervalId: setInterval(tickTimer, 250)
    };
    renderTimerBanner();
    renderChecklist();
  }

  function toggleTimerPause() {
    if (!state.timer.itemKey) return;
    if (state.timer.running) {
      state.timer.remainingSec = Math.max(0, Math.ceil((state.timer.endTimeMs - Date.now()) / 1000));
      state.timer.running = false;
      clearInterval(state.timer.intervalId);
      state.timer.intervalId = null;
    } else {
      state.timer.endTimeMs = Date.now() + state.timer.remainingSec * 1000;
      state.timer.running = true;
      state.timer.intervalId = setInterval(tickTimer, 250);
    }
    renderTimerBanner();
    renderChecklist();
  }

  function extendTimerOneMin() {
    if (!state.timer.itemKey) return;
    if (state.timer.running) {
      state.timer.endTimeMs += 60000;
      state.timer.remainingSec = Math.ceil((state.timer.endTimeMs - Date.now()) / 1000);
    } else {
      state.timer.remainingSec += 60;
    }
    renderTimerBanner();
    renderChecklist();
  }

  function tickTimer() {
    if (!state.timer.running) return;
    const rem = Math.max(0, Math.ceil((state.timer.endTimeMs - Date.now()) / 1000));
    state.timer.remainingSec = rem;
    if (rem <= 3 && rem >= 1 && rem !== state.timer.lastCountdownSec) {
      state.timer.lastCountdownSec = rem;
      playCountdownTick();
    }
    if (rem <= 0) {
      finishTimerItem();
      return;
    }
    renderTimerBanner();
    const readout = document.querySelector(`[data-timer-readout="${CSS.escape(state.timer.itemKey)}"]`);
    if (readout) readout.textContent = formatMMSS(rem);
  }

  function renderTimerBanner() {
    const bar = document.getElementById('global-timer-bar');
    if (!state.timer.itemKey) {
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    document.getElementById('global-timer-label').textContent = state.timer.itemLabel;
    document.getElementById('global-timer-time').textContent = formatMMSS(state.timer.remainingSec);
    document.getElementById('global-timer-toggle').textContent = state.timer.running ? '一時停止' : '再開';
    document.getElementById('global-timer-dot').classList.toggle('paused', !state.timer.running);
  }

  // ==================== THEME ====================
  function applyTheme() {
    const pref = state.store.settings.theme;
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = pref === 'dark' || (pref === 'system' && prefersDark);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    document.getElementById('theme-icon-sun').classList.toggle('hidden', !isDark);
    document.getElementById('theme-icon-moon').classList.toggle('hidden', isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0c1410' : '#15803d');

    document.querySelectorAll('.theme-pref-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.themePref === pref);
    });
  }

  // ==================== TOAST & MODAL ====================
  function showToast(msg, tone = 'success') {
    const stack = document.getElementById('toast-stack');
    const el = document.createElement('div');
    el.className = `toast ${tone === 'error' ? 'error' : tone === 'warning' ? 'warning' : ''}`;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2500);
  }

  let confirmResolver = null;
  function askConfirm(title, message, okText = '実行する') {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    document.getElementById('confirm-ok-btn').textContent = okText;
    document.getElementById('confirm-modal').classList.remove('hidden');
    return new Promise(res => { confirmResolver = res; });
  }

  function resolveConfirm(val) {
    document.getElementById('confirm-modal').classList.add('hidden');
    if (confirmResolver) {
      const fn = confirmResolver;
      confirmResolver = null;
      fn(val);
    }
  }

  // ==================== RENDER HEADER & CHEER ====================
  function renderHeaderAndCheer() {
    const stats = computeStats();
    const goalText = getGoalForMonth(getMonthKey(state.draftDate));
    const goalNum = extractGoalNumber(goalText);

    document.getElementById('header-meta').innerHTML = `
      <span>目標 <strong>${escapeHtml(goalText)}</strong></span>
      <span>累計 <strong class="tabular-nums">${stats.totalDays}日</strong></span>
      ${stats.avg !== null ? `<span>平均 <strong class="tabular-nums">${stats.avg.toFixed(1)}回</strong></span>` : ''}
    `;

    document.getElementById('header-best').innerHTML = stats.best !== null
      ? `<span>ベスト</span><strong>${stats.best}回</strong>`
      : `<span>ベスト 未記録</span>`;

    // Dynamic encouragement message for Aoi-kun
    let cheerTitle = 'あおいくんへの応援メッセージ';
    let cheerMsg = '今日も楽しくボールにさわろう！1回ずつていねいに蹴るのが上達の近道だよ。';

    if (stats.best !== null && stats.best >= goalNum) {
      cheerTitle = `目標 ${goalNum}回クリア達成中！`;
      cheerMsg = `自己ベスト ${stats.best}回すごい！次は「毎回コンスタントに${goalNum}回」を目指してリズムを固めていこう！`;
    } else if (stats.best !== null) {
      const gap = goalNum - stats.best;
      const latestLift = stats.liftList.slice(-1)[0];
      if (latestLift && latestLift.value >= 20) {
        cheerTitle = '絶好調モード！';
        cheerMsg = `${latestLift.date}に ${latestLift.value}回を記録！目標の${goalNum}回まであと${gap}回。力を抜いてひざを柔らかく使えば一気に記録更新できるよ！`;
      } else if (stats.over10Days >= 10) {
        cheerTitle = `10回以上を ${stats.over10Days}日達成！`;
        cheerMsg = `ベースがしっかり安定してきたね！目標の${goalNum}回までベストからあと${gap}回。まずは「15回連続」を落ち着いて狙ってみよう！`;
      } else {
        cheerMsg = `これまでに${stats.totalDays}日も自主練を続けているのが一番の強み！今日もリズムよくリフティングに挑戦しよう！`;
      }
    }

    document.getElementById('cheer-title').textContent = cheerTitle;
    document.getElementById('cheer-text').textContent = cheerMsg;
  }

  // ==================== RENDER TAB 1: RECORD ====================
  function renderRecordTab() {
    document.getElementById('record-date-input').value = state.draftDate;
    document.getElementById('record-date-label').textContent = `${formatDateWeekday(state.draftDate)} の自主練`;

    const exists = Boolean(state.store.records[state.draftDate]);
    const pill = document.getElementById('record-status-pill');
    const delBtn = document.getElementById('delete-record-btn');
    if (exists) {
      pill.textContent = '記録済み（編集中）';
      pill.className = 'pill pill-green';
      delBtn.classList.remove('hidden');
    } else {
      pill.textContent = '新規記録';
      pill.className = 'pill pill-muted';
      delBtn.classList.add('hidden');
    }

    // Course selector grid
    const cGrid = document.getElementById('course-selector-grid');
    cGrid.innerHTML = Object.values(state.store.courses).map(c => {
      const active = c.id === state.draftCourse;
      const mins = getCourseMinutes(c);
      return `
        <button type="button" data-select-course="${escapeHtml(c.id)}" class="course-card-btn ${active ? 'is-active' : ''}">
          <div class="course-card-top">
            <span>${escapeHtml(c.name)}</span>
            <span class="muted tabular-nums">${c.items.length}項目</span>
          </div>
          <div class="course-card-sub">${escapeHtml(c.subtitle || `合計約${mins}分`)}</div>
        </button>
      `;
    }).join('');

    // Lifting input
    document.getElementById('lifting-input').value = state.draftLifting === null ? '' : String(state.draftLifting);
    renderLiftingProgress();

    // Condition / Weather / Note
    document.querySelectorAll('#condition-chips [data-condition]').forEach(btn => {
      btn.classList.toggle('is-selected', btn.dataset.condition === state.draftCondition);
    });
    document.querySelectorAll('#weather-chips [data-weather]').forEach(btn => {
      btn.classList.toggle('is-selected', btn.dataset.weather === state.draftWeather);
    });
    document.getElementById('record-note-input').value = state.draftNote;

    renderChecklist();
  }

  function renderLiftingProgress() {
    const box = document.getElementById('lifting-progress-box');
    const goalText = getGoalForMonth(getMonthKey(state.draftDate));
    const goalNum = extractGoalNumber(goalText);
    const val = state.draftLifting;

    let otherBest = null;
    getSortedDates().forEach(d => {
      if (d === state.draftDate) return;
      const l = state.store.records[d].lifting;
      if (typeof l === 'number' && (otherBest === null || l > otherBest)) otherBest = l;
    });

    if (val === null) {
      box.innerHTML = `<div class="row-between"><span class="muted">目標：${escapeHtml(goalText)}</span><span class="muted">未記入でも保存OK</span></div>`;
      return;
    }

    const pct = Math.min(100, Math.round((val / goalNum) * 100));
    let label = `目標 ${goalNum}回まで あと <strong class="tabular-nums">${Math.max(0, goalNum - val)}回</strong>`;
    if (val >= goalNum) {
      label = `<strong style="color:var(--primary);">🏆 目標 ${goalNum}回クリア！最高！！</strong>`;
    } else if (otherBest !== null && val > otherBest) {
      label = `<strong style="color:var(--primary);">🎉 自己ベスト更新！（これまで ${otherBest}回）</strong>`;
    } else if (otherBest !== null && val === otherBest) {
      label = `<strong style="color:var(--primary);">✨ 自己ベストタイ記録！</strong>`;
    }

    box.innerHTML = `
      <div class="row-between"><span>${label}</span><strong class="tabular-nums">${pct}%</strong></div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    `;
  }

  function renderChecklist() {
    const cDef = getCourseDef(state.draftCourse);
    const totalMin = getCourseMinutes(cDef);
    const doneItems = cDef.items.filter(i => state.draftDone.includes(i.key));
    const doneMin = doneItems.reduce((s, i) => s + i.minutes, 0);
    const pct = cDef.items.length ? Math.round((doneItems.length / cDef.items.length) * 100) : 0;

    document.getElementById('checklist-title').textContent = `${cDef.name}（${cDef.subtitle || `約${totalMin}分`}）`;
    document.getElementById('checklist-count-label').textContent = `${doneItems.length} / ${cDef.items.length} 完了${doneItems.length === cDef.items.length ? ' 🎉' : ''}`;
    document.getElementById('checklist-min-label').textContent = `目安 ${doneMin}分 / ${totalMin}分`;
    document.getElementById('checklist-bar').style.width = `${pct}%`;

    const listEl = document.getElementById('menu-checklist');
    listEl.innerHTML = cDef.items.map(it => {
      const done = state.draftDone.includes(it.key);
      const timerActive = state.timer.itemKey === it.key;
      const timerText = timerActive ? formatMMSS(state.timer.remainingSec) : `${it.minutes}分`;
      return `
        <div class="menu-row ${done ? 'is-done' : ''}">
          <button type="button" class="menu-toggle-btn" data-toggle-item="${escapeHtml(it.key)}">
            <span class="check-circle">
              ${done ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
            </span>
            <div style="min-width:0;">
              <div class="menu-title">${escapeHtml(it.key)}</div>
              <div class="menu-desc">${escapeHtml(it.label)}</div>
            </div>
          </button>
          <button type="button"
            class="btn ${timerActive ? 'btn-primary' : 'btn-secondary'} btn-sm tabular-nums"
            data-timer-item="${escapeHtml(it.key)}"
            data-timer-label="${escapeHtml(it.label)}"
            data-timer-min="${it.minutes}">
            ⏱ <span data-timer-readout="${escapeHtml(it.key)}">${timerText}</span>
          </button>
        </div>
      `;
    }).join('');

    const stdKeys = new Set(cDef.items.map(i => i.key));
    const extras = state.draftDone.filter(k => !stdKeys.has(k));
    const extraBox = document.getElementById('extra-done-box');
    if (extras.length) {
      extraBox.classList.remove('hidden');
      document.getElementById('extra-done-chips').innerHTML = extras.map(k => `
        <span class="pill pill-muted">
          ${escapeHtml(k)}
          <button type="button" data-remove-extra="${escapeHtml(k)}" style="font-weight:700;margin-left:2px;">×</button>
        </span>
      `).join('');
    } else {
      extraBox.classList.add('hidden');
    }
  }

  function saveDraft() {
    const cDef = getCourseDef(state.draftCourse);
    const orderedDone = [
      ...cDef.items.map(i => i.key).filter(k => state.draftDone.includes(k)),
      ...state.draftDone.filter(k => !cDef.items.some(i => i.key === k))
    ];

    // Check previous best before saving to trigger celebration
    const prevStats = computeStats();
    const goalNum = extractGoalNumber(getGoalForMonth(getMonthKey(state.draftDate)));
    const isNewBest = typeof state.draftLifting === 'number'
      && (prevStats.best === null || state.draftLifting > prevStats.best);
    const isGoalHit = typeof state.draftLifting === 'number' && state.draftLifting >= goalNum;
    const isFullDone = cDef.items.length > 0 && cDef.items.every(i => orderedDone.includes(i.key));

    const rec = {
      course: state.draftCourse,
      lifting: state.draftLifting,
      done: orderedDone
    };
    if (state.draftCondition) rec.condition = state.draftCondition;
    if (state.draftWeather) rec.weather = state.draftWeather;
    if (state.draftNote.trim()) rec.note = state.draftNote.trim();

    state.store.records[state.draftDate] = rec;
    persistStore();
    state.calMonth = getMonthKey(state.draftDate);
    state.calSelectedDate = state.draftDate;
    renderAll();

    if (isGoalHit || isNewBest) {
      triggerConfetti();
      playTimerSound('chime');
      showToast(isGoalHit
        ? `🏆 目標 ${goalNum}回クリア！記録を保存しました！`
        : `🎉 自己ベスト ${state.draftLifting}回更新！記録を保存しました！`);
    } else if (isFullDone) {
      triggerConfetti();
      showToast(`💯 ${state.draftDate} 全メニュー完了で保存しました！`);
    } else {
      showToast(`${state.draftDate} の記録を保存しました`);
    }
  }

  // ==================== RENDER TAB 2: CALENDAR ====================
  function renderCalendarTab() {
    const mk = state.calMonth;
    document.getElementById('cal-month-title').textContent = formatMonthLabel(mk);
    document.getElementById('month-goal-input').value = state.store.goals[mk] || '';

    const monthDates = getSortedDates().filter(d => getMonthKey(d) === mk);
    const liftNums = monthDates.map(d => state.store.records[d].lifting).filter(v => typeof v === 'number');
    const mBest = liftNums.length ? Math.max(...liftNums) : null;
    const mAvg = liftNums.length ? (liftNums.reduce((a, b) => a + b, 0) / liftNums.length).toFixed(1) : null;
    const mFull = monthDates.filter(d => {
      const r = state.store.records[d];
      const cDef = getCourseDef(r.course);
      return cDef.items.every(i => r.done.includes(i.key));
    }).length;

    document.getElementById('month-kpi-grid').innerHTML = `
      <div class="kpi-card"><div class="kpi-label">練習日数</div><div class="kpi-value tabular-nums">${monthDates.length}日</div></div>
      <div class="kpi-card"><div class="kpi-label">月間ベスト</div><div class="kpi-value accent-green tabular-nums">${mBest !== null ? `${mBest}回` : '—'}</div></div>
      <div class="kpi-card"><div class="kpi-label">月間平均</div><div class="kpi-value tabular-nums">${mAvg !== null ? `${mAvg}回` : '—'}</div></div>
      <div class="kpi-card"><div class="kpi-label">全項目完了</div><div class="kpi-value tabular-nums">${mFull}/${monthDates.length}日</div></div>
    `;

    const [y, m] = mk.split('-').map(Number);
    const firstDow = new Date(y, m - 1, 1).getDay();
    const daysInMonth = new Date(y, m, 0).getDate();

    let html = '';
    for (let i = 0; i < firstDow; i++) html += '<div></div>';
    for (let day = 1; day <= daysInMonth; day++) {
      const dStr = `${y}-${pad2(m)}-${pad2(day)}`;
      const rec = state.store.records[dStr];
      const selected = state.calSelectedDate === dStr;
      let cls = '';
      let content = '';
      if (rec) {
        const cDef = getCourseDef(rec.course);
        const doneCnt = cDef.items.filter(i => rec.done.includes(i.key)).length;
        const full = doneCnt === cDef.items.length;
        cls = full ? 'is-complete' : 'is-partial';
        const liftStr = typeof rec.lifting === 'number' ? `${rec.lifting}回` : '未';
        content = `
          <div class="cal-lift tabular-nums" style="${typeof rec.lifting === 'number' && rec.lifting >= 20 ? 'color:var(--primary);' : ''}">${liftStr}</div>
          <div class="cal-dots">
            <span class="dot-mini" style="background:${full ? 'var(--primary)' : 'var(--accent)'};"></span>
            <span class="tabular-nums">${doneCnt}/${cDef.items.length}</span>
          </div>
        `;
      }
      html += `
        <button type="button" data-cal-date="${dStr}" class="cal-cell ${cls} ${selected ? 'is-selected' : ''}">
          <span class="cal-day-num tabular-nums ${dStr === todayStr ? 'is-today' : ''}">${day}</span>
          <div style="text-align:center;">${content}</div>
        </button>
      `;
    }
    document.getElementById('calendar-grid').innerHTML = html;

    renderCalendarDetail();
    renderHistoryList();
  }

  function renderCalendarDetail() {
    const d = state.calSelectedDate;
    const rec = state.store.records[d];
    document.getElementById('cal-detail-title').textContent = formatDateWeekday(d);
    const body = document.getElementById('cal-detail-body');

    if (!rec) {
      body.innerHTML = `<p class="muted">この日の記録はありません。「記録・編集」から新しく追加できます。</p>`;
      return;
    }

    const cDef = getCourseDef(rec.course);
    const doneItems = cDef.items.filter(i => rec.done.includes(i.key));
    const missedItems = cDef.items.filter(i => !rec.done.includes(i.key));
    const full = missedItems.length === 0;

    const metaPills = [];
    if (rec.condition && CONDITION_META[rec.condition]) {
      const c = CONDITION_META[rec.condition];
      metaPills.push(`<span class="pill pill-muted">${c.emoji} ${c.label}</span>`);
    }
    if (rec.weather && WEATHER_META[rec.weather]) {
      const w = WEATHER_META[rec.weather];
      metaPills.push(`<span class="pill pill-muted">${w.emoji} ${w.label}</span>`);
    }

    body.innerHTML = `
      <div class="row-gap">
        <span class="pill pill-info">${escapeHtml(cDef.name)}</span>
        <span class="pill ${full ? 'pill-green' : 'pill-amber'} tabular-nums">${doneItems.length}/${cDef.items.length} ${full ? '完了' : '実施'}</span>
        <span class="pill pill-muted tabular-nums">リフ ${typeof rec.lifting === 'number' ? `${rec.lifting}回` : '未記入'}</span>
        ${metaPills.join('')}
      </div>
      ${rec.note ? `<div class="progress-box" style="margin-top:0;"><strong>メモ:</strong> ${escapeHtml(rec.note)}</div>` : ''}
      <div>
        <div class="muted" style="margin-bottom:4px;">実施メニュー</div>
        <div class="row-gap">${doneItems.length ? doneItems.map(i => `<span class="pill pill-green">${escapeHtml(i.key)}</span>`).join('') : '<span class="muted">なし</span>'}</div>
      </div>
      ${missedItems.length ? `
        <div>
          <div class="muted" style="margin-bottom:4px;">未実施メニュー</div>
          <div class="row-gap">${missedItems.map(i => `<span class="pill pill-muted">${escapeHtml(i.key)}</span>`).join('')}</div>
        </div>
      ` : ''}
    `;
  }

  function renderHistoryList() {
    document.getElementById('history-month-btn').classList.toggle('is-active', state.historyScope === 'month');
    document.getElementById('history-all-btn').classList.toggle('is-active', state.historyScope === 'all');

    let dates = getSortedDates().reverse();
    if (state.historyScope === 'month') dates = dates.filter(d => getMonthKey(d) === state.calMonth);

    const listEl = document.getElementById('history-list');
    if (!dates.length) {
      listEl.innerHTML = `<p class="muted" style="text-align:center;padding:18px 0;">記録がありません</p>`;
      return;
    }

    listEl.innerHTML = dates.map(d => {
      const r = state.store.records[d];
      const cDef = getCourseDef(r.course);
      const doneCnt = cDef.items.filter(i => r.done.includes(i.key)).length;
      const missed = cDef.items.filter(i => !r.done.includes(i.key)).map(i => i.key);
      const full = missed.length === 0;
      const condEmoji = r.condition && CONDITION_META[r.condition] ? CONDITION_META[r.condition].emoji : '';
      const weatherEmoji = r.weather && WEATHER_META[r.weather] ? WEATHER_META[r.weather].emoji : '';
      return `
        <div class="history-item">
          <div style="min-width:0;flex:1;">
            <div class="row-gap">
              <strong class="tabular-nums">${formatDateWeekday(d)}</strong>
              <span class="pill pill-muted">${escapeHtml(cDef.name)}</span>
              <span class="pill ${typeof r.lifting === 'number' && r.lifting >= 20 ? 'pill-green' : 'pill-info'} tabular-nums">リフ ${typeof r.lifting === 'number' ? `${r.lifting}回` : '未記入'}</span>
              <span class="pill ${full ? 'pill-green' : 'pill-amber'} tabular-nums">${doneCnt}/${cDef.items.length}</span>
              ${condEmoji || weatherEmoji ? `<span>${condEmoji}${weatherEmoji}</span>` : ''}
            </div>
            <div class="muted" style="margin-top:3px;">
              ${full ? '全メニュー完了' : `未実施：${missed.join('、')}`}
              ${r.note ? ` ／ メモ：${escapeHtml(r.note)}` : ''}
            </div>
          </div>
          <div class="row-gap">
            <button type="button" class="btn btn-secondary btn-sm" data-edit-date="${d}">編集</button>
            <button type="button" class="btn btn-danger btn-sm" data-delete-date="${d}">削除</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // ==================== RENDER TAB 3: ANALYTICS & BADGES ====================
  function renderAnalyticsTab() {
    const stats = computeStats();
    const goalNum = extractGoalNumber(getGoalForMonth(state.calMonth));
    const completePct = stats.totalDays ? Math.round((stats.fullCompleteDays / stats.totalDays) * 100) : 0;

    document.getElementById('analytics-kpi-grid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">全期間 自己ベスト</div>
        <div class="kpi-value accent-green tabular-nums">${stats.best !== null ? `${stats.best}回` : '—'}</div>
        <div class="kpi-sub tabular-nums">${stats.bestDate ? `${stats.bestDate} / 目標${goalNum}回` : '未記録'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">平均 / 中央値</div>
        <div class="kpi-value tabular-nums">${stats.avg !== null ? `${stats.avg.toFixed(1)}回` : '—'}</div>
        <div class="kpi-sub tabular-nums">${stats.median !== null ? `中央値 ${stats.median}回・直近5回 ${stats.recent5Avg.toFixed(1)}回` : '未記録'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">累計練習日数</div>
        <div class="kpi-value tabular-nums">${stats.totalDays}日</div>
        <div class="kpi-sub tabular-nums">最長連続 ${stats.maxStreak}日</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">全項目完了率</div>
        <div class="kpi-value accent-amber tabular-nums">${completePct}%</div>
        <div class="kpi-sub tabular-nums">${stats.fullCompleteDays} / ${stats.totalDays}日</div>
      </div>
    `;

    document.querySelectorAll('.chart-range-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.range === state.chartRange);
    });

    renderChart(stats, goalNum);
    renderBadges(stats, goalNum);
    renderMenuRates();
    renderCoachingTips(stats, goalNum);
  }

  function renderChart(stats, goalNum) {
    const box = document.getElementById('lifting-chart-box');
    let pts = stats.liftList;
    if (state.chartRange === '10') pts = pts.slice(-10);
    else if (state.chartRange === 'month' && pts.length) {
      const lm = getMonthKey(pts[pts.length - 1].date);
      pts = pts.filter(p => getMonthKey(p.date) === lm);
    }

    if (!pts.length) {
      box.innerHTML = `<p class="muted" style="text-align:center;padding:28px 0;">リフティング回数の記録がありません</p>`;
      return;
    }

    const w = Math.max(520, pts.length * 46);
    const h = 235;
    const padL = 40, padR = 24, padT = 24, padB = 36;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const yMax = Math.ceil(Math.max(goalNum + 3, ...pts.map(p => p.value + 3), 30) / 5) * 5;
    const avg = pts.reduce((s, p) => s + p.value, 0) / pts.length;

    const xAt = i => pts.length === 1 ? padL + plotW / 2 : padL + (i / (pts.length - 1)) * plotW;
    const yAt = v => padT + plotH - (v / yMax) * plotH;

    const step = yMax > 40 ? 10 : 5;
    const yTicks = [];
    for (let v = 0; v <= yMax; v += step) yTicks.push(v);

    const linePts = pts.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.value).toFixed(1)}`).join(' ');
    const areaD = `M ${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)} ` +
      pts.map((p, i) => `L ${xAt(i).toFixed(1)},${yAt(p.value).toFixed(1)}`).join(' ') +
      ` L ${xAt(pts.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

    box.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:480px;height:auto;display:block;" role="img" aria-label="リフティング推移グラフ">
        <defs>
          <linearGradient id="pitchArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.22" />
            <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${yTicks.map(v => `
          <line x1="${padL}" y1="${yAt(v).toFixed(1)}" x2="${w - padR}" y2="${yAt(v).toFixed(1)}" stroke="var(--border)" stroke-width="1" />
          <text x="${padL - 8}" y="${(yAt(v) + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="var(--ink-muted)">${v}</text>
        `).join('')}

        <line x1="${padL}" y1="${yAt(goalNum).toFixed(1)}" x2="${w - padR}" y2="${yAt(goalNum).toFixed(1)}" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="5 4" />
        <text x="${w - padR}" y="${(yAt(goalNum) - 6).toFixed(1)}" text-anchor="end" font-size="12" font-weight="700" fill="var(--accent)">目標 ${goalNum}回</text>

        <line x1="${padL}" y1="${yAt(avg).toFixed(1)}" x2="${w - padR}" y2="${yAt(avg).toFixed(1)}" stroke="var(--info)" stroke-width="1.2" stroke-dasharray="3 3" />
        <text x="${padL + 4}" y="${(yAt(avg) - 5).toFixed(1)}" text-anchor="start" font-size="12" fill="var(--ink-muted)">平均 ${avg.toFixed(1)}</text>

        <path d="${areaD}" fill="url(#pitchArea)" />
        <polyline points="${linePts}" fill="none" stroke="var(--primary)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" />

        ${pts.map((p, i) => {
          const cx = xAt(i), cy = yAt(p.value);
          const isBest = stats.best !== null && p.value === stats.best;
          const is20 = p.value >= 20;
          const fill = isBest ? 'var(--accent)' : is20 ? 'var(--primary)' : 'var(--info)';
          const shortD = p.date.slice(5).replace('-', '/');
          return `
            <g class="chart-pt" data-pt-date="${p.date}" style="cursor:pointer;">
              <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="15" fill="transparent" />
              <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${isBest ? 6 : 4.5}" fill="${fill}" stroke="var(--surface)" stroke-width="2" />
              <text x="${cx.toFixed(1)}" y="${(cy - 10).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="${isBest || is20 ? '700' : '500'}" fill="${isBest ? 'var(--accent)' : 'var(--ink)'}">${p.value}</text>
              <text x="${cx.toFixed(1)}" y="${h - 10}" text-anchor="middle" font-size="12" fill="var(--ink-muted)">${shortD}</text>
            </g>
          `;
        }).join('')}
      </svg>
    `;

    box.querySelectorAll('.chart-pt').forEach(g => {
      const show = () => {
        const d = g.dataset.ptDate;
        const r = state.store.records[d];
        if (!r) return;
        const cDef = getCourseDef(r.course);
        const doneCnt = cDef.items.filter(it => r.done.includes(it.key)).length;
        document.getElementById('chart-detail-bar').innerHTML = `
          <div class="row-between">
            <strong class="tabular-nums">${formatDateWeekday(d)}</strong>
            <span>リフティング <strong style="color:var(--primary);" class="tabular-nums">${r.lifting}回</strong>（${escapeHtml(cDef.name)}・${doneCnt}/${cDef.items.length}）</span>
          </div>
          ${r.note ? `<div class="muted" style="margin-top:3px;">メモ：${escapeHtml(r.note)}</div>` : ''}
        `;
      };
      g.addEventListener('mouseenter', show);
      g.addEventListener('click', show);
    });
  }

  function renderBadges(stats, goalNum) {
    const badges = computeBadges(stats, goalNum);
    const unlockedCount = badges.filter(b => b.unlocked).length;
    document.getElementById('badge-summary-text').textContent = `${unlockedCount} / ${badges.length} 個のバッジを獲得中`;
    document.getElementById('badge-grid').innerHTML = badges.map(b => `
      <div class="trophy-card ${b.unlocked ? 'unlocked' : ''}">
        <div class="row-between">
          <span class="trophy-icon">${b.icon}</span>
          <span class="pill ${b.unlocked ? 'pill-green' : 'pill-muted'}">${b.unlocked ? '獲得' : '未達成'}</span>
        </div>
        <div class="trophy-name">${escapeHtml(b.name)}</div>
        <div class="trophy-desc">${escapeHtml(b.desc)}</div>
      </div>
    `).join('');
  }

  function renderMenuRates() {
    const c60 = state.store.courses['60'] || DEFAULT_COURSES['60'];
    const recs = getSortedDates().map(d => state.store.records[d]).filter(r => r.course === '60');
    const el = document.getElementById('menu-rate-list');
    if (!recs.length) {
      el.innerHTML = `<p class="muted">60分コースの記録がありません</p>`;
      return;
    }
    el.innerHTML = c60.items.map(it => {
      const cnt = recs.filter(r => r.done.includes(it.key)).length;
      const pct = Math.round((cnt / recs.length) * 100);
      return `
        <div>
          <div class="row-between" style="font-size:0.82rem;">
            <span><strong>${escapeHtml(it.key)}</strong> <span class="muted">${escapeHtml(it.label)}</span></span>
            <span class="tabular-nums"><strong>${pct}%</strong> <span class="muted">(${cnt}/${recs.length})</span></span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${pct < 75 ? 'amber' : ''}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderCoachingTips(stats, goalNum) {
    const el = document.getElementById('coaching-list');
    if (!stats.totalDays) {
      el.innerHTML = `<p class="muted">記録を追加するとアドバイスが表示されます。</p>`;
      return;
    }
    const tips = [];
    const vals = stats.liftList.map(x => x.value);
    if (vals.length) {
      const pct10 = Math.round((stats.over10Days / vals.length) * 100);
      tips.push({
        pill: 'pill-green', tag: '基礎力',
        text: `10回以上の達成率は ${pct10}%（${stats.over10Days}/${vals.length}日）。土台が安定しているので、次は「高さをへそ〜胸くらいにそろえる」意識で15〜20回ゾーンを増やしていきましょう。`
      });
    }
    if (stats.best !== null && stats.best < goalNum) {
      tips.push({
        pill: 'pill-info', tag: `目標${goalNum}回へ`,
        text: `自己ベスト ${stats.best}回からあと ${goalNum - stats.best}回。リフティングを「10回×3セット」のように区切って数えると緊張がほぐれて20回後半に伸びやすくなります。`
      });
    }
    const recent3 = getSortedDates().slice(-3);
    const partial3 = recent3.filter(d => {
      const r = state.store.records[d];
      const cDef = getCourseDef(r.course);
      return cDef.items.filter(i => r.done.includes(i.key)).length < cDef.items.length;
    });
    if (recent3.length === 3 && partial3.length === 3) {
      tips.push({
        pill: 'pill-amber', tag: 'コース活用',
        text: `直近3日は未実施項目が残っています。時間がない日や寒い日は「30分コース」に切り替えて全完了（5/5）を狙うと達成感が続きやすくなります。`
      });
    }
    el.innerHTML = tips.map(t => `
      <div class="progress-box" style="margin-top:0;">
        <span class="pill ${t.pill}" style="margin-bottom:5px;">${t.tag}</span>
        <p style="margin:0;font-size:0.84rem;">${escapeHtml(t.text)}</p>
      </div>
    `).join('');
  }

  // ==================== RENDER TAB 4: DATA / JSON / SUMMARY ====================
  function buildExportJson() {
    const goals = {};
    Object.keys(state.store.goals).sort().forEach(k => { goals[k] = state.store.goals[k]; });
    const records = {};
    getSortedDates().forEach(d => {
      const r = state.store.records[d];
      if (state.exportMode === 'compat') {
        records[d] = { course: r.course, lifting: r.lifting, done: r.done };
      } else {
        const fullRec = { course: r.course, lifting: r.lifting, done: r.done };
        if (r.condition) fullRec.condition = r.condition;
        if (r.weather) fullRec.weather = r.weather;
        if (r.note) fullRec.note = r.note;
        records[d] = fullRec;
      }
    });
    if (state.exportMode === 'compat') {
      return JSON.stringify({ goals, records }, null, 2);
    }
    return JSON.stringify({
      goals,
      records,
      courses: state.store.courses,
      settings: state.store.settings
    }, null, 2);
  }

  function buildTextSummary() {
    const includeNotes = document.getElementById('summary-include-notes').checked;
    const stats = computeStats();
    const dates = getSortedDates();
    const latestMonth = dates.length ? getMonthKey(dates[dates.length - 1]) : getMonthKey(todayStr);
    const goalText = getGoalForMonth(latestMonth);

    const lines = [];
    lines.push('【あおいくん サッカー自主練 記録まとめ】');
    lines.push(`■ 目標：${goalText}（全期間自己ベスト：${stats.best !== null ? `${stats.best}回 / ${stats.bestDate}` : '未記録'}）`);
    lines.push('■ 基本コース：60分コース（しっかり自主練）');
    lines.push('  ①ウォーミングアップ(10分) ②リフティング(15分) ③ボールコントロール(20分)');
    lines.push('  ④テニスボール(5分) ⑤リフティング2回目(5分) ⑥仕上げトレーニング(約5分)');
    lines.push('  ※30分コース（基本の自主練）あり：①アップ(3分) ②リフティング(10分) ③アジリティ(5分) ④ボールC(9分) ⑤テニス(3分)');

    const byMonth = {};
    dates.forEach(d => {
      const mk = getMonthKey(d);
      if (!byMonth[mk]) byMonth[mk] = [];
      byMonth[mk].push(d);
    });

    const circles = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
    Object.keys(byMonth).sort().forEach(mk => {
      const mDates = byMonth[mk];
      const mLifts = mDates.map(d => state.store.records[d].lifting).filter(v => typeof v === 'number');
      const mBest = mLifts.length ? `${Math.max(...mLifts)}回` : '未記録';
      lines.push('');
      lines.push(`■ ${formatMonthLabel(mk)}（練習日数：${mDates.length}日 / 最高：${mBest}）`);
      mDates.forEach(d => {
        const r = state.store.records[d];
        const cDef = getCourseDef(r.course);
        const dow = WEEKDAYS[parseDateStr(d).getDay()];
        const liftStr = typeof r.lifting === 'number' ? `リフ${r.lifting}回` : 'リフ未記入';
        const doneMark = cDef.items
          .map((it, idx) => (r.done.includes(it.key) ? (circles[idx] || it.key) : null))
          .filter(Boolean).join('');
        const missed = cDef.items.filter(it => !r.done.includes(it.key)).map(it => it.key);
        const doneCnt = cDef.items.length - missed.length;
        const suffix = missed.length === 0
          ? `${doneCnt}/${cDef.items.length} 完了`
          : `${doneCnt}/${cDef.items.length}・未：${missed.join('、')}`;
        let extra = '';
        if (includeNotes) {
          const bits = [];
          if (r.weather && WEATHER_META[r.weather]) bits.push(WEATHER_META[r.weather].label);
          if (r.condition && CONDITION_META[r.condition]) bits.push(CONDITION_META[r.condition].label);
          if (r.note) bits.push(r.note);
          if (bits.length) extra = `｜${bits.join(' / ')}`;
        }
        lines.push(`・${d}(${dow})｜${cDef.name}｜${liftStr}｜実施：${doneMark || 'なし'}（${suffix}）${extra}`);
      });
    });

    return lines.join('\n');
  }

  function renderDataTab() {
    document.getElementById('export-mode-compat').classList.toggle('is-active', state.exportMode === 'compat');
    document.getElementById('export-mode-full').classList.toggle('is-active', state.exportMode === 'full');
    document.getElementById('json-editor').value = buildExportJson();
    document.getElementById('summary-preview').value = buildTextSummary();
    document.getElementById('json-error').classList.add('hidden');
  }

  function importJson(rawText, mode) {
    const errEl = document.getElementById('json-error');
    errEl.classList.add('hidden');
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (e) {
      errEl.textContent = `JSON構文エラー: ${e.message}`;
      errEl.classList.remove('hidden');
      return;
    }
    if (!parsed || typeof parsed !== 'object' || (!parsed.records && !parsed.goals)) {
      errEl.textContent = '「goals」または「records」を含む有効なJSONを指定してください。';
      errEl.classList.remove('hidden');
      return;
    }

    const incoming = normalizeStore({
      goals: parsed.goals || {},
      records: parsed.records || {},
      courses: parsed.courses || state.store.courses,
      settings: parsed.settings || state.store.settings
    });
    const recCount = Object.keys(incoming.records).length;

    if (mode === 'replace') {
      state.store = incoming;
    } else {
      state.store = normalizeStore({
        goals: { ...state.store.goals, ...incoming.goals },
        records: { ...state.store.records, ...incoming.records },
        courses: parsed.courses ? { ...state.store.courses, ...incoming.courses } : state.store.courses,
        settings: parsed.settings ? incoming.settings : state.store.settings
      });
    }
    persistStore();
    loadDraft(state.draftDate);
    applyTheme();
    renderAll();
    showToast(mode === 'replace'
      ? `JSONを上書き読み込みしました（${recCount}日分）`
      : `JSONをマージしました（${recCount}日分統合）`);
  }

  // ==================== RENDER TAB 5: SETTINGS & COURSE EDITOR ====================
  function renderSettingsTab() {
    document.getElementById('sound-preset-select').value = state.store.settings.soundPreset;
    document.getElementById('countdown-beep-toggle').checked = state.store.settings.countdownBeep;
    document.getElementById('confetti-toggle').checked = state.store.settings.confetti;
    applyTheme();

    const courseIds = Object.keys(state.store.courses);
    if (!state.store.courses[state.editingCourseId]) {
      state.editingCourseId = courseIds[0];
    }

    document.getElementById('course-editor-tabs').innerHTML = courseIds.map(id => {
      const c = state.store.courses[id];
      const active = id === state.editingCourseId;
      return `<button type="button" data-edit-course-tab="${escapeHtml(id)}" class="btn ${active ? 'btn-primary' : 'btn-secondary'} btn-sm">${escapeHtml(c.name)}</button>`;
    }).join('');

    const c = state.store.courses[state.editingCourseId];
    const isCore = c.id === '60' || c.id === '30';
    document.getElementById('course-editor-panel').innerHTML = `
      <div class="grid-two">
        <div>
          <label class="field-label">コース名</label>
          <input id="edit-course-name" type="text" class="field-input" value="${escapeHtml(c.name)}" />
        </div>
        <div>
          <label class="field-label">サブタイトル</label>
          <input id="edit-course-sub" type="text" class="field-input" value="${escapeHtml(c.subtitle || '')}" placeholder="例：雨の日の室内練習" />
        </div>
      </div>

      <div class="stack-sm">
        <div class="row-between">
          <span class="field-label" style="margin:0;">メニュー項目（短縮名・詳細名・分数）</span>
          <button id="add-course-item-btn" type="button" class="btn btn-secondary btn-sm">＋ 項目を追加</button>
        </div>
        <div id="course-items-editor" class="stack-sm">
          ${c.items.map((it, idx) => `
            <div class="editor-item-row" data-item-idx="${idx}">
              <input type="text" class="field-input ed-key" value="${escapeHtml(it.key)}" placeholder="①アップ" aria-label="短縮名" />
              <input type="text" class="field-input ed-label" value="${escapeHtml(it.label)}" placeholder="ウォーミングアップ" aria-label="詳細名" />
              <input type="number" min="1" max="180" class="field-input ed-min tabular-nums" value="${it.minutes}" aria-label="分数" />
              <button type="button" class="btn btn-danger btn-sm ed-remove" data-remove-idx="${idx}" aria-label="削除">削除</button>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="row-between" style="padding-top:6px;border-top:1px solid var(--border);">
        <button id="save-course-edits-btn" type="button" class="btn btn-primary btn-sm">このコースの変更を保存</button>
        ${!isCore ? `<button id="delete-custom-course-btn" type="button" class="btn btn-danger btn-sm">このコースを削除</button>` : '<span class="muted">標準コース（編集可）</span>'}
      </div>
    `;
  }

  // ==================== CLIPBOARD & FILE DOWNLOAD ====================
  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => fallbackCopy(text, okMsg));
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(okMsg);
    } catch (e) {
      showToast('コピーに失敗しました', 'error');
    }
    ta.remove();
  }

  function downloadJson() {
    const blob = new Blob([buildExportJson()], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aoi-soccer-log-${todayStr}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('JSONファイルを保存しました');
  }

  // ==================== TAB NAVIGATION ====================
  function switchTab(tab) {
    state.activeTab = tab;
    ['record', 'calendar', 'analytics', 'data', 'settings'].forEach(t => {
      document.getElementById(`panel-${t}`).classList.toggle('hidden', t !== tab);
    });
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.setAttribute('aria-selected', String(btn.dataset.tab === tab));
    });
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAll() {
    renderHeaderAndCheer();
    if (state.activeTab === 'record') renderRecordTab();
    if (state.activeTab === 'calendar') renderCalendarTab();
    if (state.activeTab === 'analytics') renderAnalyticsTab();
    if (state.activeTab === 'data') renderDataTab();
    if (state.activeTab === 'settings') renderSettingsTab();
  }

  // ==================== EVENTS ====================
  function wireEvents() {
    // Tabs (desktop & mobile)
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Quick theme toggle in header
    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      state.store.settings.theme = isDark ? 'light' : 'dark';
      persistStore();
      applyTheme();
    });

    // Modal
    document.getElementById('confirm-cancel-btn').addEventListener('click', () => resolveConfirm(false));
    document.getElementById('confirm-ok-btn').addEventListener('click', () => resolveConfirm(true));
    document.getElementById('confirm-modal').addEventListener('click', e => {
      if (e.target.id === 'confirm-modal') resolveConfirm(false);
    });

    // Global Timer
    document.getElementById('global-timer-plus1').addEventListener('click', extendTimerOneMin);
    document.getElementById('global-timer-toggle').addEventListener('click', toggleTimerPause);
    document.getElementById('global-timer-done').addEventListener('click', finishTimerItem);
    document.getElementById('global-timer-stop').addEventListener('click', () => stopTimer(false));

    // Record tab: date & course
    document.getElementById('record-date-input').addEventListener('change', e => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) {
        loadDraft(e.target.value);
        renderRecordTab();
      }
    });
    document.getElementById('date-prev-btn').addEventListener('click', () => {
      loadDraft(shiftDate(state.draftDate, -1));
      renderRecordTab();
    });
    document.getElementById('date-next-btn').addEventListener('click', () => {
      loadDraft(shiftDate(state.draftDate, 1));
      renderRecordTab();
    });
    document.getElementById('date-today-btn').addEventListener('click', () => {
      loadDraft(getTodayStr());
      renderRecordTab();
    });
    document.getElementById('goto-course-editor-btn').addEventListener('click', () => switchTab('settings'));

    document.getElementById('course-selector-grid').addEventListener('click', e => {
      const btn = e.target.closest('[data-select-course]');
      if (!btn) return;
      const next = btn.dataset.selectCourse;
      if (next === state.draftCourse) return;
      state.draftCourse = next;
      const validKeys = new Set(getCourseDef(next).items.map(i => i.key));
      state.draftDone = state.draftDone.filter(k => validKeys.has(k));
      renderRecordTab();
    });

    // Lifting
    const liftEl = document.getElementById('lifting-input');
    const setLift = v => {
      state.draftLifting = v === null ? null : Math.max(0, Math.floor(v));
      liftEl.value = state.draftLifting === null ? '' : String(state.draftLifting);
      renderLiftingProgress();
    };
    liftEl.addEventListener('input', () => {
      if (liftEl.value === '') state.draftLifting = null;
      else {
        const n = Number(liftEl.value);
        state.draftLifting = Number.isNaN(n) ? null : Math.max(0, Math.floor(n));
      }
      renderLiftingProgress();
    });
    document.getElementById('lift-m5').addEventListener('click', () => setLift((state.draftLifting || 0) - 5));
    document.getElementById('lift-m1').addEventListener('click', () => setLift((state.draftLifting || 0) - 1));
    document.getElementById('lift-p1').addEventListener('click', () => setLift((state.draftLifting || 0) + 1));
    document.getElementById('lift-p5').addEventListener('click', () => setLift((state.draftLifting || 0) + 5));
    document.getElementById('lifting-clear-btn').addEventListener('click', () => setLift(null));
    document.querySelectorAll('[data-quick-lift]').forEach(btn => {
      btn.addEventListener('click', () => setLift(Number(btn.dataset.quickLift)));
    });

    // Condition / Weather / Note
    document.getElementById('condition-chips').addEventListener('click', e => {
      const btn = e.target.closest('[data-condition]');
      if (!btn) return;
      state.draftCondition = state.draftCondition === btn.dataset.condition ? '' : btn.dataset.condition;
      renderRecordTab();
    });
    document.getElementById('weather-chips').addEventListener('click', e => {
      const btn = e.target.closest('[data-weather]');
      if (!btn) return;
      state.draftWeather = state.draftWeather === btn.dataset.weather ? '' : btn.dataset.weather;
      renderRecordTab();
    });
    document.getElementById('record-note-input').addEventListener('input', e => {
      state.draftNote = e.target.value;
    });

    // Checklist
    document.getElementById('menu-checklist').addEventListener('click', e => {
      const tBtn = e.target.closest('[data-timer-item]');
      if (tBtn) {
        startItemTimer(tBtn.dataset.timerItem, tBtn.dataset.timerLabel, Number(tBtn.dataset.timerMin));
        return;
      }
      const toggle = e.target.closest('[data-toggle-item]');
      if (toggle) {
        const key = toggle.dataset.toggleItem;
        state.draftDone = state.draftDone.includes(key)
          ? state.draftDone.filter(k => k !== key)
          : [...state.draftDone, key];
        renderChecklist();
      }
    });
    document.getElementById('extra-done-chips').addEventListener('click', e => {
      const rm = e.target.closest('[data-remove-extra]');
      if (!rm) return;
      state.draftDone = state.draftDone.filter(k => k !== rm.dataset.removeExtra);
      renderChecklist();
    });
    document.getElementById('check-all-btn').addEventListener('click', () => {
      state.draftDone = getCourseDef(state.draftCourse).items.map(i => i.key);
      renderChecklist();
    });
    document.getElementById('uncheck-all-btn').addEventListener('click', () => {
      state.draftDone = [];
      renderChecklist();
    });

    // Save / Delete record
    document.getElementById('save-record-btn').addEventListener('click', saveDraft);
    document.getElementById('delete-record-btn').addEventListener('click', async () => {
      const d = state.draftDate;
      if (!state.store.records[d]) return;
      if (!(await askConfirm('記録を削除しますか？', `${formatDateWeekday(d)} の記録を削除します。`, '削除する'))) return;
      delete state.store.records[d];
      persistStore();
      loadDraft(d);
      renderAll();
      showToast(`${d} の記録を削除しました`, 'warning');
    });

    // Calendar tab
    document.getElementById('cal-prev-btn').addEventListener('click', () => {
      state.calMonth = shiftMonth(state.calMonth, -1);
      renderCalendarTab();
    });
    document.getElementById('cal-next-btn').addEventListener('click', () => {
      state.calMonth = shiftMonth(state.calMonth, 1);
      renderCalendarTab();
    });
    document.getElementById('save-goal-btn').addEventListener('click', () => {
      const v = document.getElementById('month-goal-input').value.trim();
      if (v) state.store.goals[state.calMonth] = v;
      else delete state.store.goals[state.calMonth];
      persistStore();
      renderHeaderAndCheer();
      showToast(`${formatMonthLabel(state.calMonth)} の目標を保存しました`);
    });
    document.getElementById('calendar-grid').addEventListener('click', e => {
      const cell = e.target.closest('[data-cal-date]');
      if (!cell) return;
      state.calSelectedDate = cell.dataset.calDate;
      renderCalendarTab();
    });
    document.getElementById('cal-edit-btn').addEventListener('click', () => {
      loadDraft(state.calSelectedDate);
      switchTab('record');
    });
    document.getElementById('history-month-btn').addEventListener('click', () => {
      state.historyScope = 'month';
      renderHistoryList();
    });
    document.getElementById('history-all-btn').addEventListener('click', () => {
      state.historyScope = 'all';
      renderHistoryList();
    });
    document.getElementById('history-list').addEventListener('click', async e => {
      const ed = e.target.closest('[data-edit-date]');
      if (ed) {
        loadDraft(ed.dataset.editDate);
        switchTab('record');
        return;
      }
      const dl = e.target.closest('[data-delete-date]');
      if (dl) {
        const d = dl.dataset.deleteDate;
        if (!(await askConfirm('記録を削除しますか？', `${formatDateWeekday(d)} の記録を削除します。`, '削除する'))) return;
        delete state.store.records[d];
        persistStore();
        if (state.draftDate === d) loadDraft(d);
        renderAll();
        showToast(`${d} の記録を削除しました`, 'warning');
      }
    });

    // Analytics range
    document.querySelectorAll('.chart-range-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.chartRange = btn.dataset.range;
        renderAnalyticsTab();
      });
    });

    // Data tab
    document.getElementById('export-mode-compat').addEventListener('click', () => {
      state.exportMode = 'compat';
      renderDataTab();
    });
    document.getElementById('export-mode-full').addEventListener('click', () => {
      state.exportMode = 'full';
      renderDataTab();
    });
    document.getElementById('copy-json-btn').addEventListener('click', () => {
      copyText(buildExportJson(), 'JSONをコピーしました');
    });
    document.getElementById('download-json-btn').addEventListener('click', downloadJson);
    document.getElementById('refresh-json-btn').addEventListener('click', () => {
      renderDataTab();
      showToast('最新のJSONを表示しました');
    });
    document.getElementById('copy-summary-btn').addEventListener('click', () => {
      copyText(buildTextSummary(), 'テキストまとめをコピーしました');
    });
    document.getElementById('summary-include-notes').addEventListener('change', () => {
      document.getElementById('summary-preview').value = buildTextSummary();
    });
    document.getElementById('import-replace-btn').addEventListener('click', async () => {
      if (!(await askConfirm('JSONを上書き読み込みしますか？', '現在の記録が入力JSONの内容に置き換わります。', '上書きする'))) return;
      importJson(document.getElementById('json-editor').value, 'replace');
    });
    document.getElementById('import-merge-btn').addEventListener('click', () => {
      importJson(document.getElementById('json-editor').value, 'merge');
    });
    document.getElementById('import-file-input').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        document.getElementById('json-editor').value = String(reader.result || '');
        showToast(`${file.name} を読み込みました。「上書き」または「マージ」を押してください`);
      };
      reader.readAsText(file, 'utf-8');
      e.target.value = '';
    });
    document.getElementById('reset-sample-btn').addEventListener('click', async () => {
      if (!(await askConfirm('初期データに戻しますか？', '2026年11月26日〜12月22日の17日分の記録にリセットします。', 'リセットする'))) return;
      state.store.goals = clone(INITIAL_DATA.goals);
      state.store.records = clone(INITIAL_DATA.records);
      persistStore();
      loadDraft(state.draftDate);
      state.calMonth = '2026-12';
      state.calSelectedDate = '2026-12-22';
      renderAll();
      showToast('初期の17日分データに戻しました');
    });

    // Settings tab: sound & theme
    document.getElementById('sound-preset-select').addEventListener('change', e => {
      state.store.settings.soundPreset = e.target.value;
      persistStore();
      playTimerSound();
    });
    document.getElementById('test-sound-btn').addEventListener('click', () => playTimerSound());
    document.getElementById('countdown-beep-toggle').addEventListener('change', e => {
      state.store.settings.countdownBeep = e.target.checked;
      persistStore();
    });
    document.getElementById('confetti-toggle').addEventListener('change', e => {
      state.store.settings.confetti = e.target.checked;
      persistStore();
    });
    document.querySelectorAll('.theme-pref-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.store.settings.theme = btn.dataset.themePref;
        persistStore();
        applyTheme();
      });
    });

    // Course customizer delegation
    document.getElementById('course-editor-tabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-edit-course-tab]');
      if (!btn) return;
      state.editingCourseId = btn.dataset.editCourseTab;
      renderSettingsTab();
    });

    document.getElementById('add-course-btn').addEventListener('click', () => {
      const newId = `custom-${Date.now().toString().slice(-4)}`;
      state.store.courses[newId] = {
        id: newId,
        name: '15分ショート',
        subtitle: '雨の日・すきま時間',
        items: [
          { key: '①アップ', label: 'ストレッチ＆ステップ', minutes: 3 },
          { key: '②リフティング', label: '集中リフティング', minutes: 7 },
          { key: '③ボールC', label: 'インサイドタッチ', minutes: 5 }
        ]
      };
      state.editingCourseId = newId;
      persistStore();
      renderSettingsTab();
      showToast('新しいコースを追加しました。内容を自由に編集して保存してください');
    });

    document.getElementById('reset-courses-btn').addEventListener('click', async () => {
      if (!(await askConfirm('コースを初期設定に戻しますか？', '60分コースと30分コースを最初の構成に戻します（練習記録は消えません）。', '戻す'))) return;
      state.store.courses = clone(DEFAULT_COURSES);
      state.editingCourseId = '60';
      if (!state.store.courses[state.draftCourse]) state.draftCourse = '60';
      persistStore();
      renderSettingsTab();
      showToast('コース構成を初期設定に戻しました');
    });

    document.getElementById('course-editor-panel').addEventListener('click', async e => {
      if (e.target.id === 'add-course-item-btn') {
        const c = state.store.courses[state.editingCourseId];
        const nextNum = c.items.length + 1;
        c.items.push({ key: `${nextNum}.新メニュー`, label: '練習メニュー', minutes: 5 });
        renderSettingsTab();
        return;
      }
      const rmBtn = e.target.closest('.ed-remove');
      if (rmBtn) {
        const c = state.store.courses[state.editingCourseId];
        if (c.items.length <= 1) {
          showToast('最低1つのメニュー項目が必要です', 'warning');
          return;
        }
        c.items.splice(Number(rmBtn.dataset.removeIdx), 1);
        renderSettingsTab();
        return;
      }
      if (e.target.id === 'save-course-edits-btn') {
        const c = state.store.courses[state.editingCourseId];
        const name = document.getElementById('edit-course-name').value.trim();
        const sub = document.getElementById('edit-course-sub').value.trim();
        const rows = Array.from(document.querySelectorAll('#course-items-editor .editor-item-row'));
        const items = rows.map(row => ({
          key: row.querySelector('.ed-key').value.trim(),
          label: row.querySelector('.ed-label').value.trim(),
          minutes: Math.max(1, Math.min(180, Math.floor(Number(row.querySelector('.ed-min').value) || 5)))
        })).filter(it => it.key);

        if (!name || !items.length) {
          showToast('コース名と1つ以上のメニュー項目を入力してください', 'error');
          return;
        }
        c.name = name;
        c.subtitle = sub;
        c.items = items;
        persistStore();
        renderSettingsTab();
        showToast(`「${name}」を保存しました`);
        return;
      }
      if (e.target.id === 'delete-custom-course-btn') {
        const c = state.store.courses[state.editingCourseId];
        if (!(await askConfirm('このコースを削除しますか？', `「${c.name}」を削除します（過去の記録は残ります）。`, '削除する'))) return;
        delete state.store.courses[state.editingCourseId];
        state.editingCourseId = Object.keys(state.store.courses)[0];
        if (!state.store.courses[state.draftCourse]) state.draftCourse = state.editingCourseId;
        persistStore();
        renderSettingsTab();
        showToast('カスタムコースを削除しました', 'warning');
      }
    });

    // PWA Install Prompt
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      state.deferredPwaPrompt = e;
      document.getElementById('pwa-install-btn').classList.remove('hidden');
    });
    document.getElementById('pwa-install-btn').addEventListener('click', async () => {
      if (!state.deferredPwaPrompt) return;
      state.deferredPwaPrompt.prompt();
      await state.deferredPwaPrompt.userChoice;
      state.deferredPwaPrompt = null;
      document.getElementById('pwa-install-btn').classList.add('hidden');
    });

    // Register Service Worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  // ==================== BOOT ====================
  applyTheme();
  loadDraft(state.draftDate);
  wireEvents();
  renderAll();
})();
