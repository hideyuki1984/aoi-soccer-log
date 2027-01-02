(function () {
  'use strict';

  const STORAGE_KEY = 'aoi_soccer_training_v1';
  const LEGACY_V2_KEY = 'aoi_soccer_practice_log_v2';
  const SYNC_STORAGE_KEY = 'aoi_soccer_cloud_sync_v1';
  const SEED_TIMESTAMP = 1700000000000;
  const VIDEO_DB_NAME = 'aoi_soccer_videos_db_v1';
  const VIDEO_STORE_NAME = 'videos';
  const WEEKDAYS_JP = ['日', '月', '火', '水', '木', '金', '土'];
  const CIRCLE_NUMS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];

  const CONDITION_META = {
    genki: { label: 'げんき', emoji: '😄' },
    normal: { label: 'ふつう', emoji: '🙂' },
    tired: { label: 'つかれ気味', emoji: '😮‍💨' }
  };

  const WEATHER_META = {
    sunny: { label: 'はれ', emoji: '☀️' },
    cloudy: { label: 'くもり', emoji: '☁️' },
    indoor: { label: '雨・おうち', emoji: '🏠' },
    cold: { label: 'さむい', emoji: '❄️' }
  };

  const DEFAULT_COURSES = {
    '60': {
      id: '60',
      shortLabel: '60分',
      compactLabel: '60',
      name: '60分コース',
      subtitle: 'しっかり自主練',
      items: [
        { id: 'w60', doneTag: '①アップ', name: 'ウォーミングアップ', minutes: 10, time: '10分', tips: ['軽いジョギング', '動的ストレッチ', 'プランク・バーピージャンプ', '体をしっかり温めよう！'] },
        { id: 'l60_1', doneTag: '②リフティング', name: 'リフティング', minutes: 15, time: '15分', tips: ['足の甲を平らに近づける', 'ボールの中心を捉える', '安定したタッチを意識', '自己ベストに挑戦！'] },
        { id: 'b60', doneTag: '③ボールC', name: 'ボールコントロール', minutes: 20, time: '20分', tips: ['自由なドリブル', 'インサイドタッチ・アウトロール', 'テニスボールを使ったボールタッチ', '動きを自由に組み合わせよう！'] },
        { id: 't60', doneTag: '④テニス', name: 'テニスボール', minutes: 5, time: '5分', tips: ['両手で交互にキャッチ', 'リズムよく続ける', '目と手の連動を意識！'] },
        { id: 'l60_2', doneTag: '⑤リフ2回目', name: 'リフティング（2回目）', minutes: 5, time: '5分', tips: ['最後にもう一度チャレンジ！', '最初と比べてどうだったかな？', '回数よりも丁寧なタッチを大切に！'] },
        { id: 'f60', doneTag: '⑥仕上げ', name: '仕上げトレーニング', minutes: 5, time: '約5分', tips: ['バーピージャンプ・プランク', '30秒運動＋10秒休憩', '交互に実施し、体力に合わせて回数を調整'] }
      ]
    },
    '30': {
      id: '30',
      shortLabel: '30分',
      compactLabel: '30',
      name: '30分コース',
      subtitle: '基本の自主練',
      items: [
        { id: 'w30', doneTag: '①アップ', name: 'ウォーミングアップ', minutes: 3, time: '3分', tips: ['軽い足踏み・ステップ', 'プランク30秒・バーピージャンプ30秒', '無理のないペースで体を温める'] },
        { id: 'l30', doneTag: '②リフティング', name: 'リフティング', minutes: 10, time: '10分', tips: ['足の甲を平らに近づける', 'ボールを高く上げすぎない', 'まずは29回を安定させよう！'] },
        { id: 'a30', doneTag: '③アジリティ', name: 'アジリティ', minutes: 5, time: '5分', tips: ['反復横跳び', '左右への素早い切り返し', '速さだけでなく、正確な動きを意識！'] },
        { id: 'b30', doneTag: '④ボールC', name: 'ボールコントロール', minutes: 9, time: '9分', tips: ['自由にドリブル', 'インサイドタッチ', 'アウトロール', '3つの動きを自由に組み合わせよう！'] },
        { id: 't30', doneTag: '⑤テニス', name: 'テニスボール', minutes: 3, time: '3分', tips: ['両手で交互にキャッチ', 'ボールをよく見て反応', '落としても何度でも挑戦！'] }
      ]
    }
  };

  const DEFAULT_SETTINGS = { soundPreset: 'whistle', prepCountdownSec: 3, endCountdownSec: 5 };

  const ALL_60 = { w60: true, l60_1: true, b60: true, t60: true, l60_2: true, f60: true };
  const INITIAL_HISTORY_RECORDS = {
    '2026-11-26': { course: '60', checks: { ...ALL_60 }, lifting: 23, memo: '' },
    '2026-11-27': { course: '60', checks: { w60: true, l60_1: true, b60: true, t60: true, l60_2: true }, lifting: 7, memo: '' },
    '2026-11-28': { course: '60', checks: { l60_1: true, b60: true, t60: true, l60_2: true, f60: true }, lifting: 12, memo: '' },
    '2026-11-29': { course: '60', checks: { ...ALL_60 }, lifting: 12, memo: '' },
    '2026-12-02': { course: '60', checks: { ...ALL_60 }, lifting: 11, memo: '' },
    '2026-12-03': { course: '60', checks: { w60: true, l60_1: true, b60: true, t60: true, l60_2: true }, lifting: null, memo: '' },
    '2026-12-07': { course: '60', checks: { l60_1: true, b60: true, l60_2: true, f60: true }, lifting: 10, memo: '' },
    '2026-12-08': { course: '60', checks: { ...ALL_60 }, lifting: 12, memo: '' },
    '2026-12-09': { course: '60', checks: { ...ALL_60 }, lifting: 10, memo: '' },
    '2026-12-10': { course: '60', checks: { ...ALL_60 }, lifting: 11, memo: '' },
    '2026-12-11': { course: '60', checks: { ...ALL_60 }, lifting: 9, memo: '' },
    '2026-12-15': { course: '60', checks: { ...ALL_60 }, lifting: 12, memo: '' },
    '2026-12-16': { course: '60', checks: { ...ALL_60 }, lifting: 10, memo: '' },
    '2026-12-17': { course: '60', checks: { ...ALL_60 }, lifting: 12, memo: '' },
    '2026-12-20': { course: '60', checks: { l60_1: true, b60: true, l60_2: true, f60: true }, lifting: 10, memo: '' },
    '2026-12-21': { course: '60', checks: { w60: true, l60_1: true, b60: true }, lifting: 20, memo: '' },
    '2026-12-22': { course: '60', checks: { l60_1: true, b60: true }, lifting: 11, memo: '' }
  };

  const MENU_FILTER_NAMES = ['すべて', 'ウォーミングアップ', 'リフティング', 'アジリティ', 'ボールコントロール', 'テニスボール', '仕上げトレーニング'];
  const EXTRA_CHEERS = [
    '🌟 あおいくんにはパワーがある！今日も楽しくチャレンジしよう！',
    '⚽ パワーをコントロール＋アジリティで鬼に金棒！',
    '🔥 毎日のちょっとずつが、大きなチカラになるよ！',
    '👏 失敗した回数だけ、うまくなってる証拠だよ！',
    '🏆 きのうの自分より1ミリ成長できたら大成功！',
    '💪 丁寧なワンタッチが未来のスーパープレーにつながるよ！'
  ];

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const pad2 = (n) => String(n).padStart(2, '0');
  const formatDateKey = (y, mIdx, d) => `${y}-${pad2(mIdx + 1)}-${pad2(d)}`;
  const formatMonthKey = (y, mIdx) => `${y}-${pad2(mIdx + 1)}`;

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function formatDateJP(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    return `${y}年${m}月${d}日（${WEEKDAYS_JP[new Date(y, m - 1, d).getDay()]}）`;
  }

  function formatShortDateJP(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    return `${m}月${d}日（${WEEKDAYS_JP[new Date(y, m - 1, d).getDay()]}）`;
  }

  function formatDuration(sec) {
    if (!sec || !isFinite(sec) || sec <= 0) return '';
    const total = Math.round(sec);
    return `${Math.floor(total / 60)}:${pad2(total % 60)}`;
  }

  function formatFileSize(bytes) {
    if (!bytes || bytes <= 0) return '0 MB';
    const mb = bytes / (1024 * 1024);
    return mb < 0.1 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${mb.toFixed(1)} MB`;
  }

  function inferVideoExt(fileName, mimeType) {
    const m = (fileName || '').match(/\.([a-zA-Z0-9]{2,5})$/);
    if (m) return m[1].toLowerCase();
    if (mimeType === 'video/quicktime') return 'mov';
    if (mimeType === 'video/webm') return 'webm';
    return 'mp4';
  }

  function buildFriendlyFilename(v) {
    const ext = inferVideoExt(v.fileName, v.mimeType);
    const safeMenu = (v.menuName || '練習').replace(/[\\/:*?"<>|\s]+/g, '');
    return `${v.dateKey}_${safeMenu}_${v.course}分コース.${ext}`;
  }

  function getTodayParts() {
    const now = new Date();
    return { year: now.getFullYear(), monthIndex: now.getMonth(), day: now.getDate(), key: formatDateKey(now.getFullYear(), now.getMonth(), now.getDate()) };
  }

  function shiftDateKey(dateKey, deltaDays) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    return formatDateKey(dt.getFullYear(), dt.getMonth(), dt.getDate());
  }

  function parseGoalNumber(goalText) {
    if (!goalText) return 29;
    const norm = String(goalText).replace(/[０-９]/g, (s) => String.fromCharCode(s.charCodeAt(0) - 0xFEE0));
    const m = norm.match(/\d+/);
    return m ? parseInt(m[0], 10) : 29;
  }

  function getCourseTotalMin(courseDef) {
    return (courseDef.items || []).reduce((sum, it) => sum + (Number(it.minutes) || 5), 0);
  }

  function normalizeCourses(rawCourses) {
    const out = {};
    if (rawCourses && typeof rawCourses === 'object') {
      Object.keys(rawCourses).forEach((id) => {
        const c = rawCourses[id];
        if (!c || !Array.isArray(c.items) || !c.items.length) return;
        const items = c.items.map((it, idx) => {
          const mins = Math.max(1, Math.min(180, Math.floor(Number(it.minutes) || parseInt(String(it.time || '5').replace(/[^0-9]/g, ''), 10) || 5)));
          const name = String(it.name || it.label || it.key || `メニュー${idx + 1}`).trim();
          const doneTag = String(it.doneTag || it.key || name).trim();
          return { id: String(it.id || `${id}_item_${idx}`), doneTag, name, minutes: mins, time: it.time || `${mins}分`, tips: Array.isArray(it.tips) ? it.tips.map(String) : [] };
        });
        const totalMin = getCourseTotalMin({ items });
        out[id] = {
          id,
          shortLabel: c.shortLabel || (id === '60' ? '60分' : id === '30' ? '30分' : `${totalMin}分`),
          compactLabel: c.compactLabel || (id === '60' ? '60' : id === '30' ? '30' : String(totalMin)),
          name: c.name || (id === '60' ? '60分コース' : id === '30' ? '30分コース' : `${id}コース`),
          subtitle: c.subtitle || `合計約${totalMin}分`,
          items
        };
      });
    }
    return Object.keys(out).length ? out : clone(DEFAULT_COURSES);
  }

  function doneArrayToChecks(courseId, doneArr, coursesMap) {
    const cDef = coursesMap[courseId] || DEFAULT_COURSES[courseId] || DEFAULT_COURSES['60'];
    const checks = {};
    if (!Array.isArray(doneArr)) return checks;
    const set = new Set(doneArr.map(String));
    cDef.items.forEach((it) => { if (set.has(it.doneTag) || set.has(it.name) || set.has(it.id)) checks[it.id] = true; });
    return checks;
  }

  function checksToDoneArray(courseId, checksObj, coursesMap) {
    const cDef = coursesMap[courseId] || DEFAULT_COURSES[courseId] || DEFAULT_COURSES['60'];
    const checks = checksObj || {};
    return cDef.items.filter((it) => Boolean(checks[it.id])).map((it) => it.doneTag || it.name);
  }

  function normalizeIncomingRecord(rawRec, coursesMap) {
    if (!rawRec || typeof rawRec !== 'object') return null;
    const course = typeof rawRec.course === 'string' && rawRec.course.trim() ? rawRec.course.trim() : '60';
    let lifting = null;
    if (rawRec.lifting !== null && rawRec.lifting !== undefined && rawRec.lifting !== '') {
      const n = Number(rawRec.lifting);
      if (!Number.isNaN(n) && n >= 0) lifting = Math.floor(n);
    }
    let checks = {};
    if (rawRec.checks && typeof rawRec.checks === 'object' && !Array.isArray(rawRec.checks)) checks = Object.assign({}, rawRec.checks);
    else if (Array.isArray(rawRec.done)) checks = doneArrayToChecks(course, rawRec.done, coursesMap);
    const memo = typeof rawRec.memo === 'string' ? rawRec.memo.trim() : typeof rawRec.note === 'string' ? rawRec.note.trim() : '';
    const rec = { course, checks, lifting, memo, updatedAt: rawRec.updatedAt || Date.now() };
    if (rawRec.condition && CONDITION_META[rawRec.condition]) rec.condition = rawRec.condition;
    if (rawRec.weather && WEATHER_META[rawRec.weather]) rec.weather = rawRec.weather;
    return rec;
  }

  // ==================== LOCALSTORAGE ====================
  let memoryFallback = null;
  let onLocalStateSavedHook = null;

  function loadState() {
    let state = {
      records: {},
      deletedRecords: {},
      goals: {},
      goalMeta: {},
      courses: clone(DEFAULT_COURSES),
      coursesUpdatedAt: SEED_TIMESTAMP,
      videosMeta: {},
      deletedVideos: {},
      driveFolderUrl: '',
      driveFolderUpdatedAt: 0,
      settings: { ...DEFAULT_SETTINGS },
      historySeededV1: false
    };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_V2_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state.courses = normalizeCourses(parsed.courses);
          state.coursesUpdatedAt = Number(parsed.coursesUpdatedAt) || SEED_TIMESTAMP;
          const rawSet = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};
          const prepSec = [0, 3, 5].includes(Number(rawSet.prepCountdownSec)) ? Number(rawSet.prepCountdownSec) : DEFAULT_SETTINGS.prepCountdownSec;
          let endSec = DEFAULT_SETTINGS.endCountdownSec;
          if ([0, 3, 5].includes(Number(rawSet.endCountdownSec))) endSec = Number(rawSet.endCountdownSec);
          else if (rawSet.countdownBeep === false) endSec = 0;
          state.settings = {
            soundPreset: ['whistle', 'chime', 'beep', 'silent'].includes(rawSet.soundPreset) ? rawSet.soundPreset : DEFAULT_SETTINGS.soundPreset,
            prepCountdownSec: prepSec,
            endCountdownSec: endSec
          };
          if (parsed.goals && typeof parsed.goals === 'object') state.goals = Object.assign({}, parsed.goals);
          if (parsed.goalMeta && typeof parsed.goalMeta === 'object') state.goalMeta = Object.assign({}, parsed.goalMeta);
          if (parsed.deletedRecords && typeof parsed.deletedRecords === 'object') {
            Object.keys(parsed.deletedRecords).forEach((k) => {
              if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number(parsed.deletedRecords[k]) > 0) {
                state.deletedRecords[k] = Number(parsed.deletedRecords[k]);
              }
            });
          }
          if (parsed.records && typeof parsed.records === 'object') {
            Object.keys(parsed.records).forEach((k) => {
              if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
              const rec = normalizeIncomingRecord(parsed.records[k], state.courses);
              if (rec) state.records[k] = rec;
            });
          }
          if (parsed.videosMeta && typeof parsed.videosMeta === 'object') {
            Object.keys(parsed.videosMeta).forEach((vid) => {
              const vm = parsed.videosMeta[vid];
              if (vm && typeof vm === 'object' && vm.id) state.videosMeta[vid] = Object.assign({}, vm);
            });
          }
          if (parsed.deletedVideos && typeof parsed.deletedVideos === 'object') {
            Object.keys(parsed.deletedVideos).forEach((vid) => {
              if (Number(parsed.deletedVideos[vid]) > 0) state.deletedVideos[vid] = Number(parsed.deletedVideos[vid]);
            });
          }
          if (typeof parsed.driveFolderUrl === 'string') state.driveFolderUrl = parsed.driveFolderUrl.trim();
          state.driveFolderUpdatedAt = Number(parsed.driveFolderUpdatedAt) || 0;
          state.historySeededV1 = Boolean(parsed.historySeededV1 || Object.keys(state.records).length > 0);
        }
      }
    } catch (_) {
      if (memoryFallback) state = clone(memoryFallback);
    }

    if (!state.historySeededV1) {
      Object.keys(INITIAL_HISTORY_RECORDS).forEach((dKey) => {
        if (!state.records[dKey]) {
          const src = INITIAL_HISTORY_RECORDS[dKey];
          state.records[dKey] = { course: src.course, checks: Object.assign({}, src.checks), lifting: src.lifting, memo: src.memo || '', updatedAt: SEED_TIMESTAMP };
        }
      });
      if (!state.goals['2026-11']) { state.goals['2026-11'] = '29回安定'; state.goalMeta['2026-11'] = SEED_TIMESTAMP; }
      if (!state.goals['2026-12']) { state.goals['2026-12'] = '29回安定'; state.goalMeta['2026-12'] = SEED_TIMESTAMP; }
      state.historySeededV1 = true;
      saveState(state, { skipCloud: true });
    }
    return state;
  }

  function saveState(nextState, opts) {
    memoryFallback = clone(nextState);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState)); } catch (_) {}
    if ((!opts || !opts.skipCloud) && typeof onLocalStateSavedHook === 'function') {
      onLocalStateSavedHook();
    }
  }

  // ==================== INDEXEDDB VIDEO STORAGE + CLOUD VIDEO INDEX ====================
  const VIDEO_CLOUD_MAX_BYTES = 35 * 1024 * 1024;
  const VIDEO_CHUNK_BYTES = 750 * 1024;
  let videoDbPromise = null;
  let idbAvailable = true;
  const memoryVideoMap = new Map();
  const localVideoMetaMap = new Map();
  const videoUploadInFlight = new Set();
  const videoUploadProgress = {};
  const videoCompressInFlight = new Set();
  const videoCompressProgress = {};
  let videoIndex = [];

  function openVideoDb() {
    if (videoDbPromise) return videoDbPromise;
    videoDbPromise = new Promise((resolve) => {
      try {
        if (!window.indexedDB) { idbAvailable = false; resolve(null); return; }
        const req = window.indexedDB.open(VIDEO_DB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(VIDEO_STORE_NAME)) {
            const store = db.createObjectStore(VIDEO_STORE_NAME, { keyPath: 'id' });
            store.createIndex('dateKey', 'dateKey', { unique: false });
            store.createIndex('createdAt', 'createdAt', { unique: false });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => { idbAvailable = false; resolve(null); };
      } catch (_) { idbAvailable = false; resolve(null); }
    });
    return videoDbPromise;
  }

  const stripBlob = (r) => ({
    id: r.id, dateKey: r.dateKey, course: r.course, menuId: r.menuId, menuName: r.menuName,
    menuTime: r.menuTime || '', fileName: r.fileName || '', mimeType: r.mimeType || '', size: r.size || 0,
    duration: r.duration || 0, thumbnail: r.thumbnail || '', caption: r.caption || '',
    shared: Boolean(r.shared), createdAt: r.createdAt || Date.now(), updatedAt: r.updatedAt || r.createdAt || Date.now(),
    externalType: r.externalType || '', externalId: r.externalId || '',
    externalUrl: r.externalUrl || '', embedUrl: r.embedUrl || ''
  });

  function rebuildVideoIndex() {
    const merged = new Map();
    const deletedMap = (typeof appState !== 'undefined' && appState && appState.deletedVideos) ? appState.deletedVideos : {};
    const cloudMap = (typeof appState !== 'undefined' && appState && appState.videosMeta) ? appState.videosMeta : {};

    localVideoMetaMap.forEach((v, id) => {
      const delTs = Number(deletedMap[id]) || 0;
      if (delTs > (Number(v.updatedAt || v.createdAt) || 0)) return;
      merged.set(id, Object.assign({}, v, {
        hasLocalBlob: true,
        cloudSynced: false,
        chunkCount: 0
      }));
    });

    Object.keys(cloudMap).forEach((id) => {
      const cm = cloudMap[id];
      if (!cm || typeof cm !== 'object' || !cm.id) return;
      const delTs = Number(deletedMap[id]) || 0;
      if (delTs > (Number(cm.updatedAt || cm.createdAt) || 0)) return;
      const existing = merged.get(id);
      if (existing) {
        const useCloudText = (Number(cm.updatedAt) || 0) >= (Number(existing.updatedAt) || 0);
        merged.set(id, Object.assign({}, existing, {
          caption: useCloudText ? (cm.caption || '') : existing.caption,
          shared: useCloudText ? Boolean(cm.shared) : existing.shared,
          thumbnail: existing.thumbnail || cm.thumbnail || '',
          cloudSynced: Boolean(cm.cloudSynced || cm.externalUrl),
          chunkCount: Number(cm.chunkCount) || 0,
          externalType: cm.externalType || existing.externalType || '',
          externalId: cm.externalId || existing.externalId || '',
          externalUrl: cm.externalUrl || existing.externalUrl || '',
          embedUrl: cm.embedUrl || existing.embedUrl || '',
          updatedAt: Math.max(Number(existing.updatedAt) || 0, Number(cm.updatedAt) || 0)
        }));
      } else if (cm.cloudSynced || cm.externalUrl) {
        merged.set(id, Object.assign({}, stripBlob(cm), {
          hasLocalBlob: false,
          cloudSynced: true,
          chunkCount: Number(cm.chunkCount) || 0
        }));
      }
    });

    const items = Array.from(merged.values()).map((v) => Object.assign({}, v, {
      uploading: videoUploadInFlight.has(v.id),
      uploadPct: videoUploadProgress[v.id] || 0,
      compressing: videoCompressInFlight.has(v.id),
      compressPct: videoCompressProgress[v.id] || 0
    }));
    items.sort((a, b) => b.dateKey !== a.dateKey ? b.dateKey.localeCompare(a.dateKey) : (b.createdAt || 0) - (a.createdAt || 0));
    videoIndex = items;
    return videoIndex;
  }

  async function loadVideoIndex() {
    const db = await openVideoDb();
    localVideoMetaMap.clear();
    if (!db) {
      memoryVideoMap.forEach((rec) => { const s = stripBlob(rec); localVideoMetaMap.set(s.id, s); });
      return rebuildVideoIndex();
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(VIDEO_STORE_NAME, 'readonly');
        const req = tx.objectStore(VIDEO_STORE_NAME).openCursor();
        req.onsuccess = (e) => {
          const c = e.target.result;
          if (c) { const s = stripBlob(c.value); localVideoMetaMap.set(s.id, s); c.continue(); }
          else { resolve(rebuildVideoIndex()); }
        };
        req.onerror = () => resolve(rebuildVideoIndex());
      } catch (_) { resolve(rebuildVideoIndex()); }
    });
  }

  async function putVideoRecord(record) {
    const db = await openVideoDb();
    if (!db) { memoryVideoMap.set(record.id, record); await loadVideoIndex(); return; }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE_NAME, 'readwrite');
      tx.objectStore(VIDEO_STORE_NAME).put(record);
      tx.oncomplete = async () => { await loadVideoIndex(); resolve(); };
      tx.onerror = () => reject(tx.error || new Error('保存失敗'));
    });
  }

  async function getVideoFull(id) {
    const db = await openVideoDb();
    if (!db) return memoryVideoMap.get(id) || null;
    return new Promise((resolve) => {
      const tx = db.transaction(VIDEO_STORE_NAME, 'readonly');
      const req = tx.objectStore(VIDEO_STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  async function updateVideoMeta(id, patch) {
    const nowTs = Date.now();
    const full = await getVideoFull(id);
    if (full) {
      const updated = Object.assign({}, full, patch, { updatedAt: nowTs });
      await putVideoRecord(updated);
    }
    if (appState && appState.videosMeta && appState.videosMeta[id]) {
      appState.videosMeta[id] = Object.assign({}, appState.videosMeta[id], patch, { updatedAt: nowTs });
      saveState(appState);
    }
    rebuildVideoIndex();
    return videoIndex.find((v) => v.id === id) || null;
  }

  async function deleteLocalVideoOnly(id) {
    const db = await openVideoDb();
    if (!db) { memoryVideoMap.delete(id); await loadVideoIndex(); return; }
    return new Promise((resolve) => {
      const tx = db.transaction(VIDEO_STORE_NAME, 'readwrite');
      tx.objectStore(VIDEO_STORE_NAME).delete(id);
      tx.oncomplete = async () => { await loadVideoIndex(); resolve(); };
      tx.onerror = () => resolve();
    });
  }

  async function deleteVideoRecord(id) {
    await deleteLocalVideoOnly(id);
    if (appState) {
      if (appState.videosMeta) delete appState.videosMeta[id];
      if (!appState.deletedVideos) appState.deletedVideos = {};
      appState.deletedVideos[id] = Date.now();
      saveState(appState);
    }
    if (typeof deleteVideoFromCloud === 'function') {
      deleteVideoFromCloud(id);
    }
    rebuildVideoIndex();
  }

  function extractVideoPreview(file) {
    return new Promise((resolve) => {
      const tempUrl = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.preload = 'metadata'; video.muted = true; video.playsInline = true; video.src = tempUrl;
      let settled = false;
      const finish = (duration, thumbnail) => {
        if (settled) return;
        settled = true; clearTimeout(t);
        try { video.pause(); video.removeAttribute('src'); video.load(); } catch (_) {}
        URL.revokeObjectURL(tempUrl);
        resolve({ duration: duration || 0, thumbnail: thumbnail || '' });
      };
      const t = setTimeout(() => finish(video.duration && isFinite(video.duration) ? video.duration : 0, ''), 3500);
      video.onloadedmetadata = () => {
        const dur = isFinite(video.duration) ? video.duration : 0;
        try { video.currentTime = dur > 0.6 ? Math.min(0.5, dur * 0.2) : 0; } catch (_) { finish(dur, ''); }
      };
      video.onseeked = () => {
        try {
          const vw = video.videoWidth || 320, vh = video.videoHeight || 180, scale = Math.min(1, 360 / vw);
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(vw * scale));
          canvas.height = Math.max(1, Math.round(vh * scale));
          canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
          finish(isFinite(video.duration) ? video.duration : 0, canvas.toDataURL('image/jpeg', 0.72));
        } catch (_) { finish(isFinite(video.duration) ? video.duration : 0, ''); }
      };
      video.onerror = () => finish(0, '');
    });
  }

  // ==================== APP STATE ====================
  let appState = loadState();
  const today = getTodayParts();
  let viewYear = today.year;
  let viewMonth = today.monthIndex;
  let activeTab = 'calendar';
  let chartScope = 'month';
  let cheerIndex = 0;

  let libMenuFilter = 'すべて';
  let libShareFilter = 'all';
  let libPeriodFilter = 'all';

  let activeDateKey = null;
  let draftCourse = '60';
  let draftChecksByCourse = {};
  let draftCondition = '';
  let draftWeather = '';
  let deleteConfirmPending = false;
  let pendingUploadTarget = null;

  let activePlayerVideoId = null;
  let activePlayerObjectUrl = null;
  let playerDeletePending = false;
  let noteSaveTimer = null;

  let settingsSubtab = 'sync';
  let jsonExportMode = 'simple';
  let editingCourseId = '60';
  let deferredPwaPrompt = null;

  let timerState = { courseId: null, itemId: null, name: '', endTimeMs: 0, remainingSec: 0, running: false, lastBeepSec: -1, intervalId: null };

  // ==================== HISTORY API (SO BACK BUTTON NEVER TRAPS/EXITS APP!) ====================
  let navDepth = 0;
  function pushAppHistory(label) {
    try {
      navDepth++;
      window.history.pushState({ aoiApp: true, depth: navDepth, label }, '');
    } catch (_) {}
  }

  function initHistoryAnchor() {
    try {
      window.history.replaceState({ aoiApp: true, depth: 0, label: 'calendar' }, '');
    } catch (_) {}
  }

  window.addEventListener('popstate', () => {
    // Priority 1: Close topmost open modal
    if (document.getElementById('drive-video-modal').classList.contains('open')) { closeDriveVideoModal(true); return; }
    if (document.getElementById('player-modal').classList.contains('open')) { closeVideoPlayer(true); return; }
    if (document.getElementById('settings-modal').classList.contains('open')) { closeSettings(true); return; }
    if (document.getElementById('day-modal').classList.contains('open')) { closeDayModal(true); return; }
    if (document.getElementById('goal-modal').classList.contains('open')) { closeGoal(true); return; }
    // Priority 2: Return to Calendar tab if on another tab
    if (activeTab !== 'calendar') {
      switchTab('calendar', { fromPopstate: true });
    }
  });

  // ==================== AUDIO SYNTHESIZER (iOS/Android Auto-Unlock & Clear Volume) ====================
  let audioCtx = null;
  let audioMaster = null;
  let audioUnlocked = false;

  function getAudioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) {
      audioCtx = new AC();
      try {
        const comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 12;
        comp.ratio.value = 6;
        comp.attack.value = 0.003;
        comp.release.value = 0.15;
        comp.connect(audioCtx.destination);
        audioMaster = comp;
      } catch (_) {
        audioMaster = audioCtx.destination;
      }
    }
    return audioCtx;
  }

  function unlockAudio() {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return null;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (!audioUnlocked) {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(audioMaster || ctx.destination);
        src.start(0);
        audioUnlocked = true;
      }
      return ctx;
    } catch (_) {
      return null;
    }
  }

  ['touchstart', 'pointerdown', 'click'].forEach((evt) => {
    document.addEventListener(evt, unlockAudio, { passive: true, once: true });
  });

  function withAudioReady(fn) {
    try {
      const ctx = unlockAudio();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => fn(ctx)).catch(() => {});
      } else {
        fn(ctx);
      }
    } catch (_) {}
  }

  function playToneAt(ctx, freq, startOffset, dur, type = 'sine', peakGain = 0.42) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    const t = ctx.currentTime + startOffset;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(peakGain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(audioMaster || ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  function playPrepTick(secLeft) {
    if (appState.settings.soundPreset === 'silent') return;
    withAudioReady((ctx) => {
      const freq = secLeft <= 1 ? 740 : secLeft <= 3 ? 622.25 : 523.25;
      playToneAt(ctx, freq, 0, 0.16, 'triangle', 0.48);
      playToneAt(ctx, freq * 2, 0, 0.08, 'sine', 0.16);
    });
  }

  function playStartSignal() {
    if (appState.settings.soundPreset === 'silent') return;
    withAudioReady((ctx) => {
      const p = appState.settings.soundPreset;
      const dest = audioMaster || ctx.destination;
      if (p === 'whistle') {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator(), lfo = ctx.createOscillator(), lfoG = ctx.createGain(), g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2480, now);
        osc.frequency.linearRampToValueAtTime(2820, now + 0.07);
        lfo.frequency.value = 36; lfoG.gain.value = 85;
        lfo.connect(lfoG); lfoG.connect(osc.frequency);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.46, now + 0.025);
        g.gain.setValueAtTime(0.42, now + 0.28);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.40);
        osc.connect(g); g.connect(dest);
        osc.start(now); lfo.start(now); osc.stop(now + 0.42); lfo.stop(now + 0.42);
      } else if (p === 'chime') {
        playToneAt(ctx, 783.99, 0, 0.18, 'triangle', 0.48);
        playToneAt(ctx, 1046.5, 0.11, 0.36, 'triangle', 0.52);
      } else {
        playToneAt(ctx, 1046.5, 0, 0.34, 'square', 0.28);
      }
    });
  }

  function playEndCountdownTick(secLeft) {
    if (appState.settings.soundPreset === 'silent') return;
    withAudioReady((ctx) => {
      const freq = secLeft <= 1 ? 987.77 : secLeft <= 3 ? 830.61 : 698.46;
      playToneAt(ctx, freq, 0, 0.14, 'triangle', 0.44);
    });
  }

  function playTimerSound(preset) {
    const p = preset || appState.settings.soundPreset;
    if (p === 'silent') return;
    withAudioReady((ctx) => {
      const now = ctx.currentTime;
      const dest = audioMaster || ctx.destination;
      if (p === 'whistle') {
        const osc = ctx.createOscillator(), lfo = ctx.createOscillator(), lfoG = ctx.createGain(), g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2550, now);
        osc.frequency.linearRampToValueAtTime(2740, now + 0.08);
        osc.frequency.setValueAtTime(2650, now + 0.55);
        lfo.frequency.value = 38; lfoG.gain.value = 95;
        lfo.connect(lfoG); lfoG.connect(osc.frequency);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.48, now + 0.035);
        g.gain.setValueAtTime(0.44, now + 0.54);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.76);
        osc.connect(g); g.connect(dest);
        osc.start(now); lfo.start(now); osc.stop(now + 0.78); lfo.stop(now + 0.78);
      } else if (p === 'chime') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          playToneAt(ctx, freq, i * 0.13, 0.38, 'triangle', 0.48);
        });
      } else {
        [0, 0.18, 0.36].forEach((off, i) => {
          playToneAt(ctx, i === 2 ? 1100 : 880, off, 0.15, 'square', 0.28);
        });
      }
    });
  }

  let previewTimers = [];
  function clearPreviewTimers() {
    previewTimers.forEach((id) => clearTimeout(id));
    previewTimers = [];
  }

  function previewPrepSequence() {
    clearPreviewTimers();
    unlockAudio();
    if (appState.settings.soundPreset === 'silent') { showToast('🔇 サイレント設定になっています', false); return; }
    const steps = appState.settings.prepCountdownSec > 0 ? Math.min(3, appState.settings.prepCountdownSec) : 0;
    if (steps === 0) {
      playStartSignal();
      showToast('🚀 すぐスタート合図音を再生しました', false);
      return;
    }
    showToast(`🔊 開始カウント試聴中（${steps}・2・1・スタート！）`, false);
    for (let i = 0; i < steps; i++) {
      const sec = steps - i;
      previewTimers.push(setTimeout(() => playPrepTick(sec), i * 650));
    }
    previewTimers.push(setTimeout(() => playStartSignal(), steps * 650));
  }

  function previewEndSequence() {
    clearPreviewTimers();
    unlockAudio();
    if (appState.settings.soundPreset === 'silent') { showToast('🔇 サイレント設定になっています', false); return; }
    const steps = appState.settings.endCountdownSec > 0 ? Math.min(3, appState.settings.endCountdownSec) : 0;
    if (steps === 0) {
      playTimerSound();
      showToast('🔊 終了音を再生しました', false);
      return;
    }
    showToast(`🔊 終了カウント試聴中（${steps}・2・1・おわり！）`, false);
    for (let i = 0; i < steps; i++) {
      const sec = steps - i;
      previewTimers.push(setTimeout(() => playEndCountdownTick(sec), i * 650));
    }
    previewTimers.push(setTimeout(() => playTimerSound(), steps * 650));
  }

  // ==================== TIMER ENGINE (PREP COUNTDOWN -> RUNNING -> END COUNTDOWN) ====================
  const formatMMSS = (s) => `${pad2(Math.floor(Math.max(0, Math.ceil(s)) / 60))}:${pad2(Math.max(0, Math.ceil(s)) % 60)}`;

  function renderTimerBar() {
    const bar = document.getElementById('timer-float-bar');
    const modalDock = document.getElementById('modal-timer-dock');

    if (!timerState.itemId) {
      bar.classList.add('hidden');
      if (modalDock) modalDock.classList.add('hidden');
      return;
    }

    bar.classList.remove('hidden');
    if (modalDock) modalDock.classList.remove('hidden');

    const isPrep = timerState.phase === 'prep';
    const endSecSetting = Number(appState.settings.endCountdownSec) || 0;
    const isEnding = !isPrep && timerState.running && endSecSetting > 0 && timerState.remainingSec <= endSecSetting && timerState.remainingSec > 0;

    bar.classList.toggle('is-prep', isPrep);
    bar.classList.toggle('is-ending', isEnding);

    let titleText, clockText, badgeText;
    if (isPrep) {
      titleText = `🔥 じゅんび！ ${timerState.name}`;
      clockText = `スタートまで ${Math.max(1, timerState.prepRemainingSec)} 秒`;
      badgeText = 'じゅんび中';
    } else if (isEnding) {
      titleText = `⚡ ラストスパート！ ${timerState.name}`;
      clockText = `あと ${timerState.remainingSec} 秒！`;
      badgeText = 'もうすぐ終了！';
    } else {
      titleText = `⏱ ${timerState.name}`;
      clockText = formatMMSS(timerState.remainingSec);
      badgeText = timerState.running ? 'れんしゅう中' : 'いちじ停止中';
    }

    document.getElementById('timer-float-name').textContent = titleText;
    document.getElementById('timer-float-clock').textContent = clockText;
    document.getElementById('btn-timer-skip-prep').classList.toggle('hidden', !isPrep);
    document.getElementById('btn-timer-plus1').classList.toggle('hidden', isPrep);
    document.getElementById('btn-timer-finish').classList.toggle('hidden', isPrep);
    document.getElementById('btn-timer-pause').textContent = timerState.running ? 'いちじ停止' : 'さいかい';
    document.getElementById('timer-float-dot').classList.toggle('paused', !timerState.running);

    if (modalDock) {
      modalDock.classList.toggle('is-prep', isPrep);
      modalDock.classList.toggle('is-ending', isEnding);
      document.getElementById('modal-timer-name').textContent = titleText;
      document.getElementById('modal-timer-clock').textContent = clockText;
      document.getElementById('modal-timer-badge').textContent = badgeText;
      document.getElementById('modal-timer-dot').classList.toggle('paused', !timerState.running);
      document.getElementById('btn-modal-timer-skip-prep').classList.toggle('hidden', !isPrep);
      document.getElementById('btn-modal-timer-plus1').classList.toggle('hidden', isPrep);
      document.getElementById('btn-modal-timer-finish').classList.toggle('hidden', isPrep);
      document.getElementById('btn-modal-timer-pause').textContent = timerState.running ? 'いちじ停止' : 'さいかい';

      const fillEl = document.getElementById('modal-timer-progress-fill');
      if (fillEl) {
        let pct = 100;
        if (isPrep) {
          const prepMax = Math.max(1, Number(appState.settings.prepCountdownSec) || 3);
          pct = Math.max(0, Math.min(100, (timerState.prepRemainingSec / prepMax) * 100));
        } else {
          const tot = Math.max(1, timerState.totalSec || 60);
          pct = Math.max(0, Math.min(100, (timerState.remainingSec / tot) * 100));
        }
        fillEl.style.width = `${pct.toFixed(1)}%`;
      }
    }
  }

  function stopTimer() {
    if (timerState.intervalId) clearInterval(timerState.intervalId);
    timerState = {
      courseId: null, itemId: null, name: '', phase: 'idle',
      totalSec: 0, prepEndMs: 0, prepRemainingSec: 0,
      endTimeMs: 0, remainingSec: 0, running: false,
      lastPrepBeepSec: -1, lastBeepSec: -1, intervalId: null
    };
    renderTimerBar();
    if (document.getElementById('day-modal').classList.contains('open')) renderChecklist();
  }

  function beginMainTimerPhase() {
    timerState.phase = 'running';
    timerState.endTimeMs = Date.now() + timerState.totalSec * 1000;
    timerState.remainingSec = timerState.totalSec;
    timerState.lastBeepSec = -1;
    playStartSignal();
    renderTimerBar();
    showToast(`🚀 「${timerState.name}」スタート！`, false);
  }

  function skipPrepNow() {
    if (!timerState.itemId || timerState.phase !== 'prep') return;
    timerState.running = true;
    beginMainTimerPhase();
  }

  function finishTimer() {
    const doneCourse = timerState.courseId, doneItem = timerState.itemId, doneName = timerState.name;
    playTimerSound();
    stopTimer();
    if (document.getElementById('day-modal').classList.contains('open') && draftCourse === doneCourse && doneItem) {
      if (!draftChecksByCourse[draftCourse]) draftChecksByCourse[draftCourse] = {};
      draftChecksByCourse[draftCourse][doneItem] = true;
      renderChecklist();
    }
    launchConfetti('normal');
    showToast(`🎉 「${doneName}」おわり！おつかれさま！`, false);
  }

  function onTimerTick() {
    if (!timerState.running) return;
    if (timerState.phase === 'prep') {
      const prepRem = Math.max(0, Math.ceil((timerState.prepEndMs - Date.now()) / 1000));
      timerState.prepRemainingSec = prepRem;
      if (prepRem <= 0) {
        beginMainTimerPhase();
        return;
      }
      if (prepRem !== timerState.lastPrepBeepSec) {
        timerState.lastPrepBeepSec = prepRem;
        playPrepTick(prepRem);
      }
      renderTimerBar();
      return;
    }

    const rem = Math.max(0, Math.ceil((timerState.endTimeMs - Date.now()) / 1000));
    timerState.remainingSec = rem;
    const endSecSetting = Number(appState.settings.endCountdownSec) || 0;
    if (endSecSetting > 0 && rem <= endSecSetting && rem >= 1 && rem !== timerState.lastBeepSec) {
      timerState.lastBeepSec = rem;
      playEndCountdownTick(rem);
    }
    if (rem <= 0) { finishTimer(); return; }
    renderTimerBar();
  }

  function startMenuTimer(courseId, itemId, name, minutes) {
    unlockAudio();
    if (timerState.courseId === courseId && timerState.itemId === itemId) { toggleTimerPause(); return; }
    if (timerState.intervalId) clearInterval(timerState.intervalId);

    const totalSec = Math.max(1, Number(minutes) || 5) * 60;
    const prepSec = Number(appState.settings.prepCountdownSec) || 0;

    if (prepSec > 0) {
      timerState = {
        courseId, itemId, name, phase: 'prep',
        totalSec,
        prepEndMs: Date.now() + prepSec * 1000,
        prepRemainingSec: prepSec,
        endTimeMs: 0,
        remainingSec: totalSec,
        running: true,
        lastPrepBeepSec: prepSec,
        lastBeepSec: -1,
        intervalId: setInterval(onTimerTick, 150)
      };
      playPrepTick(prepSec);
      renderTimerBar();
      if (document.getElementById('day-modal').classList.contains('open')) renderChecklist();
      showToast(`🔥 「${name}」${prepSec}秒後にスタート！ボールを持って準備してね`, false);
    } else {
      timerState = {
        courseId, itemId, name, phase: 'running',
        totalSec,
        prepEndMs: 0,
        prepRemainingSec: 0,
        endTimeMs: Date.now() + totalSec * 1000,
        remainingSec: totalSec,
        running: true,
        lastPrepBeepSec: -1,
        lastBeepSec: -1,
        intervalId: setInterval(onTimerTick, 150)
      };
      playStartSignal();
      renderTimerBar();
      if (document.getElementById('day-modal').classList.contains('open')) renderChecklist();
      showToast(`🚀 「${name}」${minutes}分スタート！`, false);
    }
  }

  function toggleTimerPause() {
    if (!timerState.itemId) return;
    if (timerState.running) {
      if (timerState.phase === 'prep') {
        timerState.prepRemainingSec = Math.max(1, Math.ceil((timerState.prepEndMs - Date.now()) / 1000));
      } else {
        timerState.remainingSec = Math.max(0, Math.ceil((timerState.endTimeMs - Date.now()) / 1000));
      }
      timerState.running = false;
    } else {
      if (timerState.phase === 'prep') {
        timerState.prepEndMs = Date.now() + timerState.prepRemainingSec * 1000;
      } else {
        timerState.endTimeMs = Date.now() + timerState.remainingSec * 1000;
      }
      timerState.running = true;
    }
    renderTimerBar();
  }

  function extendTimerPlus1() {
    if (!timerState.itemId || timerState.phase !== 'running') return;
    if (timerState.running) { timerState.endTimeMs += 60000; timerState.remainingSec = Math.ceil((timerState.endTimeMs - Date.now()) / 1000); }
    else timerState.remainingSec += 60;
    renderTimerBar();
  }

  // ==================== STATS & BADGES ====================
  function getCourseDef(courseId) {
    return appState.courses[courseId] || DEFAULT_COURSES[courseId] || Object.values(appState.courses)[0] || DEFAULT_COURSES['60'];
  }

  function getCurrentMonthGoal() {
    return appState.goals[formatMonthKey(viewYear, viewMonth)] || '29回安定';
  }

  function getRecordStats(rec) {
    if (!rec) return { doneCount: 0, totalCount: 0, isComplete: false, hasActivity: false };
    const cDef = getCourseDef(rec.course);
    const totalCount = cDef.items.length;
    const checks = rec.checks || {};
    const doneCount = cDef.items.filter((it) => Boolean(checks[it.id])).length;
    const isComplete = doneCount === totalCount && totalCount > 0;
    const hasLifting = typeof rec.lifting === 'number' && !Number.isNaN(rec.lifting) && rec.lifting > 0;
    const hasMemo = Boolean(rec.memo && rec.memo.trim());
    return { doneCount, totalCount, isComplete, hasActivity: doneCount > 0 || hasLifting || hasMemo };
  }

  function getAllTimeBest(excludeKey) {
    let best = 0, bestDate = '';
    Object.keys(appState.records).sort().forEach((k) => {
      if (excludeKey && k === excludeKey) return;
      const r = appState.records[k];
      if (r && typeof r.lifting === 'number' && r.lifting > best) { best = r.lifting; bestDate = k; }
    });
    return { best, bestDate };
  }

  function getRecordBreakingDates() {
    const breakers = new Set();
    let running = 0;
    Object.keys(appState.records).sort().forEach((k) => {
      const r = appState.records[k];
      if (r && typeof r.lifting === 'number' && r.lifting > running) { running = r.lifting; breakers.add(k); }
    });
    return breakers;
  }

  function computeBadgesList() {
    const keys = Object.keys(appState.records).sort();
    let totalDays = 0, fullDays = 0, over10 = 0, over20 = 0, maxStreak = 0, curStreak = 0, prevKey = null;
    const allTime = getAllTimeBest().best;
    const goalNum = parseGoalNumber(getCurrentMonthGoal()) || 29;

    keys.forEach((k) => {
      const r = appState.records[k];
      const st = getRecordStats(r);
      if (st.hasActivity) {
        totalDays++;
        curStreak = (prevKey && shiftDateKey(prevKey, 1) === k) ? curStreak + 1 : 1;
        if (curStreak > maxStreak) maxStreak = curStreak;
        prevKey = k;
      }
      if (st.isComplete) fullDays++;
      if (typeof r.lifting === 'number' && r.lifting >= 10) over10++;
      if (typeof r.lifting === 'number' && r.lifting >= 20) over20++;
    });

    return [
      { emoji: '⚽', name: '自主練スタート', desc: 'はじめて記録をつけた', unlocked: totalDays >= 1 },
      { emoji: '🔥', name: 'コツコツ15日', desc: '合計15日れんしゅう', unlocked: totalDays >= 15 },
      { emoji: '🗓️', name: '30日マスター', desc: '合計30日れんしゅう', unlocked: totalDays >= 30 },
      { emoji: '🏃', name: '4日れんぞく', desc: '4日つづけて練習した', unlocked: maxStreak >= 4 },
      { emoji: '🌟', name: '10回あんてい', desc: '10回以上を10日記録', unlocked: over10 >= 10 },
      { emoji: '🚀', name: '20回のカベ突破', desc: '20回以上をきろく', unlocked: over20 >= 1 },
      { emoji: '💯', name: 'パーフェクト10回', desc: 'ぜんぶ完了を10回', unlocked: fullDays >= 10 },
      { emoji: '🏆', name: `目標${goalNum}回クリア`, desc: `リフ${goalNum}回を達成`, unlocked: allTime >= goalNum }
    ];
  }

  // ==================== TOAST & CONFETTI ====================
  let toastTimer = null;
  function showToast(msg, isGold) {
    const wrap = document.getElementById('toast-wrap');
    const card = document.getElementById('toast-card');
    card.textContent = msg;
    card.className = isGold ? 'toast-card gold' : 'toast-card';
    wrap.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => wrap.classList.remove('show'), 2800);
  }

  function launchConfetti(intensity) {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const colors = ['#16a34a', '#22c55e', '#facc15', '#eab308', '#f59e0b', '#ffffff', '#4ade80'];
    const particles = Array.from({ length: intensity === 'high' ? 95 : 52 }, () => ({
      x: window.innerWidth * (0.2 + Math.random() * 0.6), y: -15 - Math.random() * 90,
      vx: (Math.random() - 0.5) * 7.5, vy: 2.5 + Math.random() * 4.5,
      size: 6 + Math.random() * 7, color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.25, life: 1
    }));
    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = 0;
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.11; p.rot += p.vrot;
        if (frame > 55) p.life -= 0.02;
        if (p.life > 0 && p.y < window.innerHeight + 30) {
          alive++;
          ctx.save(); ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
          ctx.restore();
        }
      });
      frame++;
      if (alive > 0 && frame < 140) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
    requestAnimationFrame(tick);
  }

  // ==================== TAB SWITCHING ====================
  function switchTab(tab, opts = {}) {
    const prev = activeTab;
    activeTab = tab;
    if (!opts.fromPopstate && tab !== prev && tab !== 'calendar') {
      pushAppHistory(`tab:${tab}`);
    }
    ['calendar', 'menu', 'videos', 'badges'].forEach((t) => {
      document.getElementById(`view-${t}`).classList.toggle('hidden', t !== tab);
      document.getElementById(`tab-${t}`).classList.toggle('active', t === tab);
      document.getElementById(`mob-tab-${t}`).classList.toggle('active', t === tab);
    });
    if (tab === 'menu') renderMenuGuide();
    if (tab === 'videos') renderVideoLibrary();
    if (tab === 'badges') renderBadgesView();
    if (!opts.keepScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== RENDER MENU GUIDE ====================
  function renderMenuGuide() {
    const container = document.getElementById('menu-guide-courses');
    const courseIds = Object.keys(appState.courses);
    const ordered = [...['60', '30'].filter((id) => courseIds.includes(id)), ...courseIds.filter((id) => id !== '60' && id !== '30')];

    container.innerHTML = '';
    ordered.forEach((courseId) => {
      const c = appState.courses[courseId];
      const totalMin = getCourseTotalMin(c);
      const card = document.createElement('section');
      card.className = 'course-guide-card' + (courseId === '60' ? ' c60-card' : '');

      const stepsHtml = c.items.map((item, idx) => `
        <div class="guide-step">
          <div class="guide-step-head">
            <div class="guide-step-left">
              <span class="guide-step-num">${idx + 1}</span>
              <span class="guide-step-name">${escapeHtml(item.name)}</span>
            </div>
            <div class="guide-step-right">
              <span class="guide-step-time">${escapeHtml(item.time || `${item.minutes}分`)}</span>
              <button class="guide-timer-btn" type="button" data-guide-timer="${courseId}::${item.id}">⏱ タイマー</button>
            </div>
          </div>
          ${item.tips && item.tips.length ? `<ul class="guide-step-tips">${item.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>` : ''}
        </div>
      `).join('');

      card.innerHTML = `
        <div class="course-guide-head">
          <h2 class="course-guide-title">${courseId === '60' ? '🔥' : courseId === '30' ? '⚡' : '⭐'} ${escapeHtml(c.name)}</h2>
          <span class="course-guide-pill">${escapeHtml(c.subtitle || `約${totalMin}分`)}</span>
        </div>
        <div class="course-guide-list">${stepsHtml}</div>
        <div class="course-guide-foot">
          <span class="course-total-tag">⏱ 合計 約${totalMin}分（${c.items.length}項目）</span>
          <button class="start-course-btn" type="button" data-start-course="${escapeHtml(courseId)}">
            ▶ きょうの記録をつける
          </button>
        </div>
      `;

      card.querySelectorAll('[data-guide-timer]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [cid, iid] = btn.getAttribute('data-guide-timer').split('::');
          const it = getCourseDef(cid).items.find((x) => x.id === iid);
          if (it) startMenuTimer(cid, it.id, it.name, it.minutes);
        });
      });

      card.querySelector('[data-start-course]').addEventListener('click', () => {
        const t = getTodayParts();
        viewYear = t.year; viewMonth = t.monthIndex;
        switchTab('calendar', { fromPopstate: true });
        renderAll();
        openDayModal(t.key, courseId);
      });

      container.appendChild(card);
    });
  }

  // ==================== RENDER MAIN VIEW ====================
  function renderAll() {
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const firstDow = new Date(viewYear, viewMonth, 1).getDay();
    const todayNow = getTodayParts();
    const isCurrentMonth = viewYear === todayNow.year && viewMonth === todayNow.monthIndex;
    const monthPrefixLabel = isCurrentMonth ? '今月' : `${viewMonth + 1}月`;

    const goalText = getCurrentMonthGoal();
    const goalNum = parseGoalNumber(goalText);
    const breakers = getRecordBreakingDates();
    const allTime = getAllTimeBest();

    document.getElementById('cal-month-title').textContent = `${viewYear}年 ${viewMonth + 1}月`;
    document.getElementById('summary-goal-label').textContent = `${monthPrefixLabel}の目標`;
    document.getElementById('summary-days-label').textContent = `${monthPrefixLabel}のれんしゅう`;
    document.getElementById('summary-best-label').textContent = `${monthPrefixLabel}の最高きろく`;

    // Badges on both desktop and mobile nav
    const unsharedCount = videoIndex.filter((v) => !v.shared).length;
    const elTabVideoCount = document.getElementById('tab-video-count');
    elTabVideoCount.textContent = String(videoIndex.length);
    elTabVideoCount.classList.toggle('has-unshared', unsharedCount > 0);

    const mobVidDot = document.getElementById('mob-video-count');
    mobVidDot.textContent = String(videoIndex.length);
    mobVidDot.classList.toggle('hidden', videoIndex.length === 0);

    const badges = computeBadgesList();
    const gotBadges = badges.filter((b) => b.unlocked).length;
    document.getElementById('tab-badge-count').textContent = String(gotBadges);
    document.getElementById('mob-badge-count').textContent = String(gotBadges);

    let practiceDays = 0, count30 = 0, count60 = 0, countOther = 0, monthBest = 0;
    const monthChartPoints = [];
    const memos = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dKey = formatDateKey(viewYear, viewMonth, d);
      const rec = appState.records[dKey];
      if (rec) {
        const st = getRecordStats(rec);
        if (st.doneCount > 0 || (typeof rec.lifting === 'number' && rec.lifting > 0)) {
          practiceDays++;
          if (rec.course === '60') count60++;
          else if (rec.course === '30') count30++;
          else countOther++;
        }
        if (typeof rec.lifting === 'number' && rec.lifting > 0) {
          monthChartPoints.push({ label: `${d}日`, key: dKey, val: rec.lifting, isRecord: breakers.has(dKey) });
          if (rec.lifting > monthBest) monthBest = rec.lifting;
        }
        if (rec.memo && rec.memo.trim()) {
          memos.push({ day: d, key: dKey, course: rec.course || '60', lifting: rec.lifting, memo: rec.memo.trim(), condition: rec.condition, weather: rec.weather });
        }
      }
    }

    // Summary cards
    document.getElementById('summary-goal-text').textContent = goalText;
    const goalFoot = document.getElementById('summary-goal-foot');
    if (goalNum && monthBest >= goalNum) {
      goalFoot.innerHTML = `<span class="mini-chip clear">🎉 目標クリア！</span><span>最高 ${monthBest}回</span>`;
    } else if (goalNum && monthBest > 0) {
      goalFoot.innerHTML = `<span>目標まであと <strong>${goalNum - monthBest}回</strong>！</span>`;
    } else {
      goalFoot.textContent = 'まずは目標にチャレンジしよう！';
    }

    document.getElementById('summary-days-count').textContent = String(practiceDays);
    const monthPrefix = formatMonthKey(viewYear, viewMonth);
    const monthVideos = videoIndex.filter((v) => v.dateKey.startsWith(monthPrefix)).length;
    document.getElementById('summary-days-foot').innerHTML = `
      <span class="mini-chip c60">60分:${count60}</span>
      <span class="mini-chip c30">30分:${count30}</span>
      ${countOther > 0 ? `<span class="mini-chip video">他:${countOther}</span>` : ''}
      ${monthVideos > 0 ? `<span class="mini-chip video">🎬${monthVideos}</span>` : ''}
    `;

    document.getElementById('summary-month-best').textContent = monthBest > 0 ? String(monthBest) : '--';
    const bestFoot = document.getElementById('summary-best-foot');
    if (allTime.best > 0) {
      bestFoot.innerHTML = (monthBest > 0 && monthBest === allTime.best)
        ? `<span class="mini-chip record">🏆 全期間ベスト！</span>`
        : `<span>全期間ベスト：<strong>${allTime.best}回</strong></span>`;
    } else {
      bestFoot.textContent = '回数をきろくしてみよう！';
    }

    // Calendar Grid (clean, zero clipping on 390px phones!)
    const calGrid = document.getElementById('calendar-grid');
    const frag = document.createDocumentFragment();
    for (let i = 0; i < firstDow; i++) {
      const sp = document.createElement('div');
      sp.className = 'cal-spacer';
      sp.setAttribute('aria-hidden', 'true');
      frag.appendChild(sp);
    }

    const isNarrow = window.innerWidth <= 540;
    for (let d = 1; d <= daysInMonth; d++) {
      const dKey = formatDateKey(viewYear, viewMonth, d);
      const dow = (firstDow + d - 1) % 7;
      const rec = appState.records[dKey];
      const st = getRecordStats(rec);
      const dayVideos = videoIndex.filter((v) => v.dateKey === dKey);
      const isToday = dKey === todayNow.key;
      const isBreaker = breakers.has(dKey);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-cell';
      if (isToday) btn.classList.add('is-today');
      if (rec && st.isComplete) btn.classList.add(rec.course === '60' ? 'done-60' : 'done-30');
      else if ((rec && st.hasActivity) || dayVideos.length > 0) btn.classList.add('done-partial');

      const icons = [];
      if (isToday) icons.push(`<span class="today-pill">きょう</span>`);
      if (isBreaker) icons.push(`<span title="自己ベスト">👑</span>`);
      else if (rec && st.isComplete) icons.push(`<span title="ぜんぶクリア">⭐</span>`);
      if (rec && rec.memo && rec.memo.trim()) icons.push(`<span title="メモあり">📝</span>`);

      let badgesHtml = '';
      if ((rec && st.hasActivity) || dayVideos.length > 0) {
        if (rec && st.doneCount > 0) {
          const cDef = getCourseDef(rec.course);
          const fullLbl = isNarrow ? `${cDef.compactLabel || cDef.shortLabel}✓` : `${cDef.shortLabel} ✓`;
          const partLbl = isNarrow ? `${st.doneCount}/${st.totalCount}` : `${cDef.shortLabel} ${st.doneCount}/${st.totalCount}`;
          if (st.isComplete) badgesHtml += `<span class="course-pill ${rec.course === '60' ? 'c60' : 'c30'}">${escapeHtml(fullLbl)}</span>`;
          else badgesHtml += `<span class="course-pill partial">${escapeHtml(partLbl)}</span>`;
        }
        if (rec && typeof rec.lifting === 'number' && rec.lifting > 0) {
          badgesHtml += `<span class="lifting-pill tabular ${isBreaker ? 'best' : ''}"><span class="ball-ico">⚽ </span>${rec.lifting}回</span>`;
        }
        if (dayVideos.length > 0) {
          badgesHtml += `<span class="video-day-pill tabular">🎬${dayVideos.length}</span>`;
        }
      } else {
        badgesHtml = `<div class="empty-hint">＋きろく</div>`;
      }

      btn.innerHTML = `
        <div class="day-top">
          <span class="day-num tabular ${dow === 0 ? 'sun' : dow === 6 ? 'sat' : ''}">${d}</span>
          <span class="day-icons">${icons.join('')}</span>
        </div>
        <div class="day-badges">${badgesHtml}</div>
      `;
      btn.addEventListener('click', () => openDayModal(dKey));
      frag.appendChild(btn);
    }
    calGrid.innerHTML = '';
    calGrid.appendChild(frag);

    // Chart points
    let chartPoints = monthChartPoints;
    if (chartScope === 'all') {
      chartPoints = Object.keys(appState.records).sort()
        .filter((k) => typeof appState.records[k].lifting === 'number' && appState.records[k].lifting > 0)
        .map((k) => {
          const [, m, d] = k.split('-').map(Number);
          return { label: `${m}/${d}`, key: k, val: appState.records[k].lifting, isRecord: breakers.has(k) };
        });
    }

    document.getElementById('btn-chart-month').textContent = `${viewMonth + 1}月`;
    document.getElementById('btn-chart-month').classList.toggle('active', chartScope === 'month');
    document.getElementById('btn-chart-all').classList.toggle('active', chartScope === 'all');

    renderLiftingChart(chartPoints, goalNum);
    renderMemoList(memos);

    if (activeTab === 'badges') renderBadgesView();
    if (activeTab === 'videos') renderVideoLibrary();
  }

  // ==================== CRISP, ZERO-COLLISION LIFTING CHART ====================
  function renderLiftingChart(points, goalNum) {
    const area = document.getElementById('lifting-chart-area');
    const legend = document.getElementById('chart-legend-mini');

    if (!points.length) {
      area.innerHTML = `<div class="empty-state-box">⚽ リフティング回数をきろくすると、<br/>ここに成長グラフが出るよ！</div>`;
      legend.innerHTML = `<span>目標ライン：<strong>${goalNum}回</strong></span>`;
      return;
    }

    const avg = points.reduce((s, p) => s + p.val, 0) / points.length;
    const isMobile = window.innerWidth <= 540;
    const containerW = Math.max(290, area.clientWidth || (isMobile ? window.innerWidth - 44 : 500));
    const maxVal = Math.max(goalNum || 0, ...points.map((p) => p.val), 10);
    const yMax = Math.ceil((maxVal * 1.2) / 5) * 5;
    const chartH = isMobile ? 204 : 218;
    const padTop = 34, padBottom = 34, padLeft = 34, padRight = 20;
    const plotH = chartH - padTop - padBottom;

    // Generous slot width so date labels (like 11/26, 12/21) NEVER collide!
    const minSlot = chartScope === 'all' ? (isMobile ? 48 : 52) : (isMobile ? 38 : 42);
    const neededW = padLeft + padRight + points.length * minSlot;
    const needsScroll = neededW > containerW + 4;
    const svgW = needsScroll ? neededW : containerW;
    const plotW = svgW - padLeft - padRight;
    const slotW = plotW / Math.max(points.length, 1);
    const yFor = (v) => padTop + plotH - (v / yMax) * plotH;

    const bgParts = [];
    const barParts = [];

    [0, 0.5, 1].forEach((r) => {
      const val = Math.round(yMax * r);
      const y = yFor(val);
      bgParts.push(`<line x1="${padLeft}" y1="${y}" x2="${svgW - padRight}" y2="${y}" stroke="#e2efe5" stroke-width="1.2" />`);
      bgParts.push(`<text x="${padLeft - 6}" y="${y + 4}" text-anchor="end" font-size="11.5" font-weight="800" fill="#5d7b65">${val}</text>`);
    });

    const ay = yFor(avg);
    bgParts.push(`<line x1="${padLeft}" y1="${ay}" x2="${svgW - padRight}" y2="${ay}" stroke="#16a34a" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.65" />`);

    // Anchor goal pill near LEFT so it is ALWAYS visible without scrolling and NEVER clipped!
    if (goalNum && goalNum > 0 && goalNum <= yMax) {
      const gy = yFor(goalNum);
      bgParts.push(`<line x1="${padLeft}" y1="${gy}" x2="${svgW - padRight}" y2="${gy}" stroke="#eab308" stroke-width="2.2" stroke-dasharray="5 4" />`);
      bgParts.push(`<rect x="${padLeft + 6}" y="${Math.max(4, gy - 21)}" width="70" height="19" rx="9.5" fill="#fef08a" stroke="#eab308" stroke-width="1.2" />`);
      bgParts.push(`<text x="${padLeft + 41}" y="${Math.max(17, gy - 8)}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#854d0e">目標${goalNum}回</text>`);
    }

    const barW = Math.max(15, Math.min(26, slotW * 0.54));
    const lineCoords = [];

    points.forEach((pt, idx) => {
      const cx = padLeft + idx * slotW + slotW / 2;
      const y = yFor(pt.val);
      const h = Math.max(5, padTop + plotH - y);
      const hitGoal = goalNum && pt.val >= goalNum;
      const fill = pt.isRecord ? '#facc15' : hitGoal ? '#16a34a' : '#4ade80';
      const stroke = pt.isRecord ? '#ca8a04' : '#15803d';
      lineCoords.push(`${cx.toFixed(1)},${y.toFixed(1)}`);

      barParts.push(`
        <g style="cursor:pointer" data-chart-date="${pt.key}">
          <rect x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(7, barW / 2)}" fill="${fill}" opacity="0.88" />
          <text x="${cx.toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="${pt.isRecord ? '#92400e' : '#114223'}">${pt.isRecord ? '👑' : ''}${pt.val}</text>
          <text x="${cx.toFixed(1)}" y="${chartH - 10}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#3e5e46">${pt.label}</text>
          <circle cx="${cx.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#ffffff" stroke="${stroke}" stroke-width="2" />
        </g>
      `);
    });

    const trendLine = points.length >= 2
      ? `<polyline points="${lineCoords.join(' ')}" fill="none" stroke="#15803d" stroke-width="2" stroke-linejoin="round" opacity="0.7" pointer-events="none" />`
      : '';

    const svgStyle = needsScroll ? `width:${svgW}px;height:${chartH}px;display:block;` : `width:100%;height:auto;display:block;`;
    area.innerHTML = `
      <svg style="${svgStyle}" viewBox="0 0 ${svgW} ${chartH}" role="img" aria-label="リフティング推移グラフ">
        ${bgParts.join('')}
        ${trendLine}
        ${barParts.join('')}
      </svg>
      ${needsScroll ? '<div class="chart-scroll-hint">← よこにスライドできるよ →</div>' : ''}
    `;

    area.querySelectorAll('[data-chart-date]').forEach((g) => {
      g.addEventListener('click', () => openDayModal(g.getAttribute('data-chart-date')));
    });

    legend.innerHTML = `
      <span>平均：<strong>${avg.toFixed(1)}回</strong></span>
      <span>👑 黄色＝自己ベスト</span>
      <span>棒をタップで編集</span>
    `;
  }

  function renderMemoList(memos) {
    document.getElementById('memo-count-label').textContent = `${memos.length}件`;
    const area = document.getElementById('memo-list-area');
    if (!memos.length) {
      area.innerHTML = `
        <div class="empty-state-box">
          📝 練習のあとに「ひとことメモ」を書くと、<br/>あとから親子で楽しく振り返れるよ！
          <div><button id="btn-empty-write-memo" class="empty-memo-btn" type="button">＋ きょうのメモを書く</button></div>
        </div>
      `;
      const b = document.getElementById('btn-empty-write-memo');
      if (b) b.addEventListener('click', () => openDayModal(getTodayParts().key, null, { focusMemo: true }));
      return;
    }

    const list = document.createElement('div');
    list.className = 'memo-list';
    memos.slice().reverse().forEach((m) => {
      const cDef = getCourseDef(m.course);
      const emojis = `${m.condition && CONDITION_META[m.condition] ? CONDITION_META[m.condition].emoji : ''}${m.weather && WEATHER_META[m.weather] ? WEATHER_META[m.weather].emoji : ''}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'memo-row';
      btn.innerHTML = `
        <div class="memo-meta">
          <span>${viewMonth + 1}月${m.day}日（${escapeHtml(cDef.name)}）${emojis ? ' ' + emojis : ''}</span>
          <span>${typeof m.lifting === 'number' && m.lifting > 0 ? '⚽ ' + m.lifting + '回' : ''}</span>
        </div>
        <p class="memo-text"></p>
      `;
      btn.querySelector('.memo-text').textContent = m.memo;
      btn.addEventListener('click', () => openDayModal(m.key, null, { focusMemo: true }));
      list.appendChild(btn);
    });
    area.innerHTML = '';
    area.appendChild(list);
  }

  // ==================== RENDER BADGES VIEW ====================
  function renderBadgesView() {
    const badges = computeBadgesList();
    const got = badges.filter((b) => b.unlocked).length;
    document.getElementById('badges-progress-label').textContent = `${got} / ${badges.length} こゲット！`;
    document.getElementById('trophy-grid').innerHTML = badges.map((b) => `
      <div class="trophy-card ${b.unlocked ? 'unlocked' : ''}">
        <div class="trophy-top">
          <span class="trophy-emoji">${b.emoji}</span>
          <span class="mini-chip ${b.unlocked ? 'clear' : 'c30'}">${b.unlocked ? 'ゲット！' : 'チャレンジ中'}</span>
        </div>
        <div class="trophy-name">${escapeHtml(b.name)}</div>
        <div class="trophy-desc">${escapeHtml(b.desc)}</div>
      </div>
    `).join('');

    const c60 = getCourseDef('60');
    const recs60 = Object.keys(appState.records).map((k) => appState.records[k]).filter((r) => r.course === '60');
    document.getElementById('rate-total-label').textContent = `全 ${recs60.length}回のきろく`;
    document.getElementById('menu-rate-bars').innerHTML = recs60.length
      ? c60.items.map((it, idx) => {
          const cnt = recs60.filter((r) => Boolean(r.checks && r.checks[it.id])).length;
          const pct = Math.round((cnt / recs60.length) * 100);
          return `
            <div>
              <div class="rate-row-head">
                <span>${CIRCLE_NUMS[idx] || `${idx + 1}.`} ${escapeHtml(it.name)}</span>
                <span class="tabular nowrap">${pct}%（${cnt}/${recs60.length}）</span>
              </div>
              <div class="rate-track"><div class="rate-fill" style="width:${pct}%"></div></div>
            </div>
          `;
        }).join('')
      : `<p class="lib-sub">60分コースの記録がたまると表示されます。</p>`;
  }

  // ==================== VIDEO LIBRARY VIEW ====================
  function getFilteredVideos() {
    const monthPrefix = formatMonthKey(viewYear, viewMonth);
    return videoIndex.filter((v) => {
      if (libMenuFilter !== 'すべて' && !v.menuName.startsWith(libMenuFilter)) return false;
      if (libShareFilter === 'unshared' && v.shared) return false;
      if (libShareFilter === 'shared' && !v.shared) return false;
      if (libPeriodFilter === 'month' && !v.dateKey.startsWith(monthPrefix)) return false;
      return true;
    });
  }

  function renderVideoLibrary() {
    const totalBytes = videoIndex.reduce((acc, v) => acc + (v.size || 0), 0);
    const unshared = videoIndex.filter((v) => !v.shared).length;
    document.getElementById('lib-storage-info').textContent = videoIndex.length > 0
      ? `保存済み ${videoIndex.length}本（合計 ${formatFileSize(totalBytes)}・未共有 ${unshared}本）｜${idbAvailable ? 'この端末に保存' : '一時保存モード'}`
      : '各日の練習メニューから動画を追加すると、スロー再生で見比べたりトレーナーに共有できます。';

    const filtersEl = document.getElementById('video-menu-filters');
    filtersEl.innerHTML = '';
    MENU_FILTER_NAMES.forEach((name) => {
      const cnt = name === 'すべて' ? videoIndex.length : videoIndex.filter((v) => v.menuName.startsWith(name)).length;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'filter-pill' + (libMenuFilter === name ? ' active' : '');
      b.textContent = cnt > 0 ? `${name} (${cnt})` : name;
      b.addEventListener('click', () => { libMenuFilter = name; renderVideoLibrary(); });
      filtersEl.appendChild(b);
    });

    const filtered = getFilteredVideos();
    const gridWrap = document.getElementById('video-library-grid');
    if (!filtered.length) {
      gridWrap.innerHTML = `
        <div class="empty-state-box">
          🎬 ${videoIndex.length === 0
            ? 'まだ練習どうががありません。<br/>「きょうの練習を記録」から各メニューの「📹 カメラ」や「🎬 動画アップ」で追加してね！'
            : 'この条件に合うどうががありません。絞り込みを「すべて」にしてみてね！'}
        </div>
      `;
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'video-grid';
    filtered.forEach((v) => {
      const dayRec = appState.records[v.dateKey];
      const dur = formatDuration(v.duration);
      const isExt = Boolean(v.externalUrl);
      const isTooLarge = !isExt && (v.size || 0) > VIDEO_CLOUD_MAX_BYTES;
      let cloudTagHtml = '';
      if (v.compressing) {
        cloudTagHtml = `<span class="thumb-cloud-tag uploading">⚙️ 軽量化中 ${v.compressPct || 0}%</span>`;
      } else if (v.uploading) {
        cloudTagHtml = `<span class="thumb-cloud-tag uploading">⏳ クラウド同期中 ${v.uploadPct || 0}%</span>`;
      } else if (v.externalType === 'gdrive') {
        cloudTagHtml = `<span class="thumb-cloud-tag drive">📁 Googleドライブ</span>`;
      } else if (v.externalType === 'youtube') {
        cloudTagHtml = `<span class="thumb-cloud-tag drive">▶ YouTube</span>`;
      } else if (isExt) {
        cloudTagHtml = `<span class="thumb-cloud-tag drive">🔗 外部動画</span>`;
      } else if (v.cloudSynced) {
        cloudTagHtml = `<span class="thumb-cloud-tag synced">☁️ 全端末で見れる</span>`;
      } else if (isTooLarge) {
        cloudTagHtml = `<span class="thumb-cloud-tag local">📱 端末のみ(35MB超)</span>`;
      } else if (v.hasLocalBlob) {
        cloudTagHtml = `<span class="thumb-cloud-tag local">📱 同期待ち</span>`;
      }

      const card = document.createElement('article');
      card.className = 'video-card';
      card.innerHTML = `
        <div class="video-thumb-wrap" role="button" tabindex="0">
          ${v.thumbnail ? `<img class="video-thumb-img" src="${v.thumbnail}" alt="" onerror="this.style.display='none'" />` : `<div style="color:#dcfce7;font-size:38px;">${v.externalType === 'gdrive' ? '📁' : '🎬'}</div>`}
          <div class="video-play-overlay"><div class="play-circle">▶</div></div>
          <span class="thumb-shared-tag ${v.shared ? 'done' : 'pending'}">${v.shared ? '✅ 共有済み' : '🟡 未共有'}</span>
          ${cloudTagHtml}
          ${dur ? `<span class="thumb-duration tabular">${dur}</span>` : ''}
        </div>
        <div class="video-card-body">
          <div class="video-meta-top">
            <span>📅 ${formatShortDateJP(v.dateKey)}</span>
            <span class="mini-chip ${v.course === '60' ? 'c60' : 'c30'}">${escapeHtml(getCourseDef(v.course).name)}</span>
            ${dayRec && dayRec.lifting > 0 ? `<span class="mini-chip clear">⚽ ${dayRec.lifting}回</span>` : ''}
          </div>
          <h3 class="video-card-title">${escapeHtml(v.menuName)}</h3>
          ${v.caption ? `<div class="video-caption-box">💬 ${escapeHtml(v.caption)}</div>` : ''}
          <div class="video-card-actions">
            <button class="v-action-btn primary" type="button" data-act="play">${isExt ? '▶ 再生する' : '▶ 再生・スロー'}</button>
            <button class="v-action-btn share" type="button" data-act="share">📤 共有</button>
            <button class="v-action-btn" type="button" data-act="download">${isExt ? '📂 開く' : '⬇ 保存'}</button>
            ${(!v.cloudSynced && v.hasLocalBlob && !isExt && !v.uploading && !v.compressing)
              ? `<button class="v-action-btn" type="button" data-act="cloudsync">${isTooLarge ? '⚙️ 軽量化同期' : '☁️ 同期'}</button>`
              : `<button class="v-action-btn ${v.shared ? 'shared-on' : ''}" type="button" data-act="toggle">${v.shared ? '✅ 共有済' : '⬜ 未共有'}</button>`}
          </div>
        </div>
      `;
      card.querySelector('.video-thumb-wrap').addEventListener('click', () => openVideoPlayer(v.id));
      card.querySelector('[data-act="play"]').addEventListener('click', () => openVideoPlayer(v.id));
      card.querySelector('[data-act="share"]').addEventListener('click', () => shareVideoById(v.id));
      card.querySelector('[data-act="download"]').addEventListener('click', () => downloadVideoById(v.id));
      const csBtn = card.querySelector('[data-act="cloudsync"]');
      if (csBtn) {
        csBtn.addEventListener('click', async () => {
          const full = await getVideoFull(v.id);
          if (!full || !full.blob) return;
          if ((full.size || full.blob.size || 0) > VIDEO_CLOUD_MAX_BYTES) {
            compressAndUploadVideo(full);
          } else {
            uploadVideoToCloud(full, { notifySuccess: true });
          }
        });
      }
      const togBtn = card.querySelector('[data-act="toggle"]');
      if (togBtn) {
        togBtn.addEventListener('click', async () => {
          await updateVideoMeta(v.id, { shared: !v.shared });
          renderAll();
          showToast(!v.shared ? '✅ 共有済みにしたよ！' : '未共有にもどしました', false);
        });
      }
      grid.appendChild(card);
    });
    gridWrap.innerHTML = '';
    gridWrap.appendChild(grid);
  }

  function parseExternalVideoUrl(raw) {
    const text = String(raw || '').trim();
    if (!text) return null;
    const urlMatch = text.match(/https?:\/\/[^\s"'<>]+/i);
    const urlStr = urlMatch ? urlMatch[0] : text;
    let u;
    try { u = new URL(urlStr); } catch (_) { return null; }

    // 1. Google Drive file URL
    if (/drive\.google\.com$/i.test(u.hostname)) {
      let fid = '';
      const m1 = u.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
      if (m1) fid = m1[1];
      else if (u.searchParams.get('id')) fid = u.searchParams.get('id');
      if (fid) {
        return {
          externalType: 'gdrive',
          externalId: fid,
          externalUrl: `https://drive.google.com/file/d/${fid}/view`,
          embedUrl: `https://drive.google.com/file/d/${fid}/preview`,
          thumbnail: `https://drive.google.com/thumbnail?id=${fid}&sz=w480`
        };
      }
      return null;
    }

    // 2. YouTube / Shorts URL
    if (/(?:youtube\.com|youtu\.be)$/i.test(u.hostname)) {
      let yid = '';
      if (/youtu\.be$/i.test(u.hostname)) yid = u.pathname.replace(/^\/+/, '').split('/')[0];
      else if (u.pathname.startsWith('/shorts/')) yid = u.pathname.split('/')[2] || '';
      else if (u.pathname.startsWith('/embed/')) yid = u.pathname.split('/')[2] || '';
      else yid = u.searchParams.get('v') || '';
      if (yid && /^[a-zA-Z0-9_-]{6,20}$/.test(yid)) {
        return {
          externalType: 'youtube',
          externalId: yid,
          externalUrl: `https://youtu.be/${yid}`,
          embedUrl: `https://www.youtube.com/embed/${yid}?rel=0`,
          thumbnail: `https://img.youtube.com/vi/${yid}/hqdefault.jpg`
        };
      }
      return null;
    }

    // 3. Direct MP4 / MOV / WebM HTTPS URL
    if (u.protocol === 'https:' && /\.(mp4|mov|m4v|webm)(\?|$)/i.test(u.pathname)) {
      return {
        externalType: 'direct',
        externalId: '',
        externalUrl: u.href,
        embedUrl: '',
        thumbnail: ''
      };
    }
    return null;
  }

  function openDriveFolder() {
    const url = (appState.driveFolderUrl && /^https?:\/\//i.test(appState.driveFolderUrl))
      ? appState.driveFolderUrl
      : 'https://drive.google.com/drive/my-drive';
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  let driveModalTarget = null;
  function openDriveVideoModal(target) {
    driveModalTarget = target || null;
    const t = getTodayParts();
    document.getElementById('input-drive-video-url').value = '';
    document.getElementById('input-drive-video-date').value = (target && target.dateKey) ? target.dateKey : t.key;
    const menuSel = document.getElementById('select-drive-video-menu');
    if (target && target.menuName) {
      const matched = Array.from(menuSel.options).find((o) => target.menuName.startsWith(o.value));
      if (matched) menuSel.value = matched.value;
    }
    document.getElementById('input-drive-video-memo').value = '';
    document.getElementById('input-drive-folder-url').value = appState.driveFolderUrl || '';
    document.getElementById('drive-folder-cfg-box').classList.add('hidden');
    document.getElementById('drive-video-error').classList.add('hidden');
    document.getElementById('drive-modal-body').scrollTop = 0;
    document.getElementById('drive-video-modal').classList.add('open');
    document.body.style.overflow = 'hidden';
    pushAppHistory('modal:drive');
  }

  function closeDriveVideoModal(fromPopstate) {
    document.getElementById('drive-video-modal').classList.remove('open');
    restoreBodyScrollIfNoModal();
    if (!fromPopstate && navDepth > 0) { navDepth--; }
  }

  function saveDriveVideoLink() {
    const errEl = document.getElementById('drive-video-error');
    errEl.classList.add('hidden');
    const rawUrl = document.getElementById('input-drive-video-url').value.trim();
    const parsed = parseExternalVideoUrl(rawUrl);
    if (!parsed) {
      errEl.textContent = 'Googleドライブの動画リンク（https://drive.google.com/file/d/...）またはYouTubeリンクを入力してください。（※フォルダではなく動画ファイルのリンクを貼ってください）';
      errEl.classList.remove('hidden');
      return;
    }

    const dateKey = document.getElementById('input-drive-video-date').value || getTodayParts().key;
    const menuName = (driveModalTarget && driveModalTarget.menuName)
      ? driveModalTarget.menuName
      : document.getElementById('select-drive-video-menu').value;
    const course = (driveModalTarget && driveModalTarget.course)
      ? driveModalTarget.course
      : ((appState.records[dateKey] && appState.records[dateKey].course) || '60');
    const cDef = getCourseDef(course);
    const matchedItem = cDef.items.find((it) => it.name === menuName || it.name.startsWith(menuName));
    const menuId = (driveModalTarget && driveModalTarget.menuId) ? driveModalTarget.menuId : (matchedItem ? matchedItem.id : 'drive_item');
    const memo = document.getElementById('input-drive-video-memo').value.trim();
    const nowTs = Date.now();
    const vid = `drv_${nowTs}_${Math.random().toString(36).slice(2, 7)}`;

    if (!appState.videosMeta) appState.videosMeta = {};
    if (appState.deletedVideos) delete appState.deletedVideos[vid];
    appState.videosMeta[vid] = {
      id: vid,
      dateKey,
      course,
      menuId,
      menuName,
      menuTime: matchedItem ? (matchedItem.time || '') : '',
      fileName: parsed.externalType === 'gdrive' ? 'Googleドライブ動画' : (parsed.externalType === 'youtube' ? 'YouTube動画' : '外部動画'),
      mimeType: 'video/external',
      size: 0,
      duration: 0,
      thumbnail: parsed.thumbnail || '',
      caption: memo,
      shared: false,
      createdAt: nowTs,
      updatedAt: nowTs,
      cloudSynced: true,
      chunkCount: 0,
      externalType: parsed.externalType,
      externalId: parsed.externalId,
      externalUrl: parsed.externalUrl,
      embedUrl: parsed.embedUrl
    };

    if (activeDateKey === dateKey && draftCourse === course && matchedItem) {
      if (!draftChecksByCourse[draftCourse]) draftChecksByCourse[draftCourse] = {};
      draftChecksByCourse[draftCourse][menuId] = true;
      renderChecklist();
    }

    rebuildVideoIndex();
    saveState(appState);
    closeDriveVideoModal();
    renderAll();
    showToast(`🔗 ${parsed.externalType === 'gdrive' ? 'Googleドライブ動画' : '外部動画'}を全端末に保存したよ！`, false);
  }

  function pickRecorderMimeType() {
    if (typeof window.MediaRecorder === 'undefined') return '';
    const candidates = [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm'
    ];
    for (const m of candidates) {
      try { if (window.MediaRecorder.isTypeSupported(m)) return m; } catch (_) {}
    }
    return '';
  }

  function compressVideoBlob(file, onProgress) {
    return new Promise((resolve, reject) => {
      if (typeof window.MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) {
        reject(new Error('このブラウザは自動軽量化に非対応です'));
        return;
      }
      const mimeType = pickRecorderMimeType();
      const tempUrl = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.src = tempUrl;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';

      let rafId = null;
      let recorder = null;
      const cleanup = () => {
        if (rafId) cancelAnimationFrame(rafId);
        try { video.pause(); video.removeAttribute('src'); video.load(); } catch (_) {}
        URL.revokeObjectURL(tempUrl);
      };

      video.onerror = () => { cleanup(); reject(new Error('動画の読み込みに失敗しました')); };
      video.onloadedmetadata = async () => {
        const dur = isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
        if (dur > 185) {
          cleanup();
          reject(new Error('3分以上の長い動画はGoogleドライブ連携がおすすめです'));
          return;
        }
        const vw = video.videoWidth || 720;
        const vh = video.videoHeight || 406;
        const maxEdge = 720;
        const scale = Math.min(1, maxEdge / Math.max(vw, vh));
        const cw = Math.max(2, Math.round((vw * scale) / 2) * 2);
        const ch = Math.max(2, Math.round((vh * scale) / 2) * 2);

        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d');

        const canvasStream = canvas.captureStream(24);
        const tracks = [...canvasStream.getVideoTracks()];
        try {
          if (typeof video.captureStream === 'function') {
            const vStream = video.captureStream();
            vStream.getAudioTracks().forEach((t) => tracks.push(t));
          }
        } catch (_) {}

        const combined = new MediaStream(tracks);
        const chunks = [];
        try {
          const recOpts = { videoBitsPerSecond: 1300000 };
          if (mimeType) recOpts.mimeType = mimeType;
          recorder = new window.MediaRecorder(combined, recOpts);
        } catch (err) {
          cleanup();
          reject(err);
          return;
        }

        recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        recorder.onerror = () => { cleanup(); reject(new Error('軽量化中にエラーが発生しました')); };
        recorder.onstop = () => {
          const outType = (recorder && recorder.mimeType) || mimeType || 'video/mp4';
          const outBlob = new Blob(chunks, { type: outType });
          cleanup();
          resolve(outBlob);
        };

        const drawLoop = () => {
          if (video.ended || video.paused) return;
          ctx.drawImage(video, 0, 0, cw, ch);
          if (dur > 0 && typeof onProgress === 'function') {
            onProgress(Math.min(99, Math.round((video.currentTime / dur) * 100)));
          }
          rafId = requestAnimationFrame(drawLoop);
        };

        video.onended = () => {
          if (typeof onProgress === 'function') onProgress(100);
          if (recorder && recorder.state !== 'inactive') recorder.stop();
        };

        try {
          recorder.start(500);
          await video.play();
          drawLoop();
        } catch (err) {
          if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (_) {} }
          cleanup();
          reject(err);
        }
      };
    });
  }

  async function compressAndUploadVideo(record) {
    if (!record || !record.id || !record.blob) return false;
    const vid = record.id;
    if (videoCompressInFlight.has(vid) || videoUploadInFlight.has(vid)) return false;

    videoCompressInFlight.add(vid);
    videoCompressProgress[vid] = 1;
    rebuildVideoIndex();
    if (activeTab === 'videos') renderVideoLibrary();
    showToast('⚙️ 35MB超の動画のため、自動で軽量化してからクラウド同期します...', false);

    try {
      const compressed = await compressVideoBlob(record.blob, (pct) => {
        videoCompressProgress[vid] = pct;
        rebuildVideoIndex();
        if (activeTab === 'videos') renderVideoLibrary();
      });
      videoCompressInFlight.delete(vid);
      delete videoCompressProgress[vid];

      if (!compressed || compressed.size === 0 || compressed.size > VIDEO_CLOUD_MAX_BYTES) {
        rebuildVideoIndex();
        if (activeTab === 'videos') renderVideoLibrary();
        showToast('📁 35MBを超える長い動画のため、「🔗 ドライブ動画を追加」での共有がおすすめです！', false);
        return false;
      }

      const cloudRecord = Object.assign({}, record, {
        blob: compressed,
        size: compressed.size,
        mimeType: compressed.type || 'video/mp4'
      });
      showToast(`✨ ${formatFileSize(record.size)} → ${formatFileSize(compressed.size)}に軽量化完了！クラウド同期します`, false);
      return await uploadVideoToCloud(cloudRecord, { notifySuccess: true });
    } catch (err) {
      videoCompressInFlight.delete(vid);
      delete videoCompressProgress[vid];
      rebuildVideoIndex();
      if (activeTab === 'videos') renderVideoLibrary();
      showToast(`📁 自動軽量化できない動画のため、「🔗 ドライブ動画を追加」をご利用ください`, false);
      return false;
    }
  }

  function triggerVideoUpload(target, useCamera) {
    pendingUploadTarget = target;
    const input = document.getElementById(useCamera ? 'video-camera-input' : 'video-file-input');
    input.value = '';
    input.click();
  }

  async function handleVideoSelected(file) {
    if (!file || !pendingUploadTarget) return;
    const target = pendingUploadTarget;
    pendingUploadTarget = null;
    showToast(`🎬 「${target.menuName}」の動画を読み込み中...`, false);
    try {
      const preview = await extractVideoPreview(file);
      const nowTs = Date.now();
      const record = {
        id: `vid_${nowTs}_${Math.random().toString(36).slice(2, 8)}`,
        dateKey: target.dateKey, course: target.course, menuId: target.menuId,
        menuName: target.menuName, menuTime: target.menuTime || '',
        fileName: file.name || `${target.menuName}.mp4`, mimeType: file.type || 'video/mp4',
        size: file.size || 0, duration: preview.duration || 0, thumbnail: preview.thumbnail || '',
        caption: '', shared: false, createdAt: nowTs, updatedAt: nowTs, blob: file
      };
      await putVideoRecord(record);
      if (activeDateKey === target.dateKey && draftCourse === target.course) {
        if (!draftChecksByCourse[draftCourse]) draftChecksByCourse[draftCourse] = {};
        draftChecksByCourse[draftCourse][target.menuId] = true;
        renderChecklist();
      }
      renderAll();
      if (syncConfig.enabled) {
        if ((record.size || 0) > VIDEO_CLOUD_MAX_BYTES) {
          if ((record.duration || 0) > 185) {
            showToast('🎬 端末に保存しました！3分以上の長い動画は「🔗 ドライブ動画を追加」で全端末共有できます', false);
          } else {
            compressAndUploadVideo(record);
          }
        } else {
          showToast(`🎬 保存しました！ほかの端末からも見れるようクラウド同期中...`, false);
          uploadVideoToCloud(record, { notifySuccess: true });
        }
      } else {
        showToast(`🎬 「${target.menuName}」の動画を保存したよ！`, false);
      }
    } catch (_) {
      showToast('動画の保存に失敗しました', false);
    }
  }

  function setPlayerLoading(show, text) {
    const ov = document.getElementById('player-loading-overlay');
    const tx = document.getElementById('player-loading-text');
    if (!ov) return;
    ov.classList.toggle('hidden', !show);
    if (tx && text) tx.textContent = text;
  }

  async function ensureVideoFull(videoId, onProgress) {
    const local = await getVideoFull(videoId);
    if (local && local.blob) return local;
    const meta = videoIndex.find((v) => v.id === videoId) || (appState.videosMeta && appState.videosMeta[videoId]);
    if (meta && meta.cloudSynced && !meta.externalUrl) {
      return await downloadVideoFromCloud(videoId, onProgress);
    }
    return null;
  }

  async function openVideoPlayer(videoId) {
    const meta = videoIndex.find((v) => v.id === videoId);
    const local = await getVideoFull(videoId);
    const info = local || meta;
    if (!info) { showToast('動画が見つかりませんでした', false); return; }

    cleanupPlayer();
    activePlayerVideoId = videoId;
    playerDeletePending = false;
    const delBtn = document.getElementById('btn-player-delete');
    delBtn.classList.remove('confirming');
    delBtn.textContent = '消す';

    const vEl = document.getElementById('player-video-el');
    const iframeEl = document.getElementById('player-iframe-el');
    const speedBar = document.getElementById('player-speed-bar');
    const extBar = document.getElementById('player-ext-bar');
    const extLinkBtn = document.getElementById('btn-player-open-ext');
    const extHint = document.getElementById('player-ext-hint');
    const dlBtn = document.getElementById('btn-player-download');

    vEl.playbackRate = 1;
    document.querySelectorAll('.speed-btn').forEach((b) => b.classList.toggle('active', b.dataset.speed === '1'));

    const sizeOrType = info.externalType === 'gdrive'
      ? 'Googleドライブ'
      : (info.externalType === 'youtube' ? 'YouTube' : formatFileSize(info.size));
    document.getElementById('player-title').textContent = `🎬 ${info.menuName}`;
    document.getElementById('player-subtitle').textContent = `${formatDateJP(info.dateKey)} ・ ${getCourseDef(info.course).name} ・ ${sizeOrType}`;
    document.getElementById('player-trainer-note').value = info.caption || '';
    document.getElementById('player-note-saved').textContent = '';
    updatePlayerSharedBtn(Boolean(info.shared));

    document.getElementById('player-modal-body').scrollTop = 0;
    document.getElementById('player-modal').classList.add('open');
    document.body.style.overflow = 'hidden';
    pushAppHistory('modal:player');

    // Case A: Embedded Google Drive / YouTube video
    if (info.externalUrl && info.embedUrl) {
      setPlayerLoading(false);
      vEl.classList.add('hidden');
      iframeEl.classList.remove('hidden');
      iframeEl.src = info.embedUrl;
      speedBar.classList.add('hidden');
      extBar.classList.remove('hidden');
      extLinkBtn.href = info.externalUrl;
      extLinkBtn.textContent = info.externalType === 'youtube' ? '▶ YouTubeアプリ／別画面で開く' : '📂 Googleドライブアプリ／別画面で開く';
      extHint.textContent = info.externalType === 'youtube'
        ? '▶ YouTube動画は容量無制限で全端末から見られます（右下の⚙からスロー再生もOK）。'
        : '📁 Googleドライブ動画は容量無制限で全端末から見られます（右下の⚙からスロー再生もOK／表示されない時はドライブ側で「リンクを知っている全員」を閲覧可にしてください）。';
      dlBtn.textContent = '📂 元リンクを開く';
      return;
    }

    // Normal HTML5 <video> mode
    iframeEl.classList.add('hidden');
    iframeEl.src = 'about:blank';
    vEl.classList.remove('hidden');
    speedBar.classList.remove('hidden');
    extBar.classList.add('hidden');
    dlBtn.textContent = '⬇ 動画保存(DL)';

    // Case B: Direct external MP4/MOV URL
    if (info.externalUrl && info.externalType === 'direct') {
      setPlayerLoading(false);
      vEl.src = info.externalUrl;
      return;
    }

    // Case C: Local IndexedDB blob
    if (local && local.blob) {
      setPlayerLoading(false);
      activePlayerObjectUrl = URL.createObjectURL(local.blob);
      vEl.src = activePlayerObjectUrl;
      return;
    }

    // Case D: Firebase RTDB chunked cloud video
    if (info.cloudSynced) {
      setPlayerLoading(true, '☁️ クラウドから動画を読み込み中... 0%');
      try {
        const downloaded = await downloadVideoFromCloud(videoId, (pct) => {
          if (activePlayerVideoId === videoId) {
            setPlayerLoading(true, `☁️ クラウドから動画を読み込み中... ${pct}%`);
          }
        });
        if (activePlayerVideoId !== videoId) return;
        if (downloaded && downloaded.blob) {
          setPlayerLoading(false);
          activePlayerObjectUrl = URL.createObjectURL(downloaded.blob);
          vEl.src = activePlayerObjectUrl;
          renderAll();
        } else {
          setPlayerLoading(true, '⚠️ クラウドから動画を読み込めませんでした');
        }
      } catch (err) {
        if (activePlayerVideoId === videoId) {
          setPlayerLoading(true, `⚠️ 読み込みエラー：${err && err.message ? err.message : '電波の良いところで再試行してください'}`);
        }
      }
    } else {
      setPlayerLoading(true, '📱 この動画は撮影した端末にのみ保存されています');
    }
  }

  function cleanupPlayer() {
    setPlayerLoading(false);
    const vEl = document.getElementById('player-video-el');
    const iframeEl = document.getElementById('player-iframe-el');
    try { vEl.pause(); vEl.removeAttribute('src'); vEl.load(); } catch (_) {}
    if (iframeEl) { iframeEl.src = 'about:blank'; iframeEl.classList.add('hidden'); }
    if (vEl) vEl.classList.remove('hidden');
    if (activePlayerObjectUrl) { URL.revokeObjectURL(activePlayerObjectUrl); activePlayerObjectUrl = null; }
  }

  function closeVideoPlayer(fromPopstate) {
    cleanupPlayer();
    activePlayerVideoId = null;
    document.getElementById('player-modal').classList.remove('open');
    restoreBodyScrollIfNoModal();
    if (!fromPopstate && navDepth > 0) { navDepth--; }
  }

  function updatePlayerSharedBtn(shared) {
    const b = document.getElementById('btn-player-shared-toggle');
    b.classList.toggle('shared', shared);
    b.textContent = shared ? '✅ 共有済み' : '⬜ 未共有';
  }

  function buildShareTextForVideo(v) {
    const dayRec = appState.records[v.dateKey];
    const lines = ['【あおいくん サッカー自主練動画】', `日付：${formatDateJP(v.dateKey)}`, `メニュー：${v.menuName} / ${getCourseDef(v.course).name}`];
    if (dayRec && dayRec.lifting > 0) lines.push(`この日のリフティング最高：${dayRec.lifting}回`);
    if (v.caption) lines.push(`コメント：${v.caption}`);
    else if (dayRec && dayRec.memo) lines.push(`メモ：${dayRec.memo}`);
    if (v.externalUrl) lines.push(`動画リンク：${v.externalUrl}`);
    return lines.join('\n');
  }

  async function downloadVideoById(videoId) {
    const meta = videoIndex.find((v) => v.id === videoId);
    if (meta && meta.externalUrl) {
      window.open(meta.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    showToast('⬇ 動画を準備しています...', false);
    const full = await ensureVideoFull(videoId);
    if (!full || !full.blob) { showToast('動画を読み込めませんでした', false); return; }
    const url = URL.createObjectURL(full.blob);
    const a = document.createElement('a');
    a.href = url; a.download = buildFriendlyFilename(full);
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast('⬇ 動画を保存したよ！', false);
  }

  async function shareVideoById(videoId) {
    const meta = videoIndex.find((v) => v.id === videoId);
    if (meta && meta.externalUrl) {
      const text = buildShareTextForVideo(meta);
      if (navigator.share) {
        try {
          await navigator.share({ title: `あおいくん自主練：${meta.menuName}`, text, url: meta.externalUrl });
          await updateVideoMeta(videoId, { shared: true });
          if (activePlayerVideoId === videoId) updatePlayerSharedBtn(true);
          renderAll();
          showToast('✅ 動画リンクを共有したよ！', false);
          return;
        } catch (err) { if (err && err.name === 'AbortError') return; }
      }
      await copyText(text);
      showToast('📋 動画リンクと紹介文をコピーしたよ！', false);
      return;
    }

    showToast('📤 共有用の動画を準備しています...', false);
    const full = await ensureVideoFull(videoId);
    if (!full || !full.blob) { showToast('動画を読み込めませんでした', false); return; }
    const text = buildShareTextForVideo(full);
    try {
      const f = new File([full.blob], buildFriendlyFilename(full), { type: full.mimeType || 'video/mp4' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        await navigator.share({ title: `あおいくん自主練：${full.menuName}`, text, files: [f] });
        await updateVideoMeta(videoId, { shared: true });
        if (activePlayerVideoId === videoId) updatePlayerSharedBtn(true);
        renderAll();
        showToast('✅ トレーナーへ共有完了！', false);
        return;
      }
    } catch (err) { if (err && err.name === 'AbortError') return; }
    await downloadVideoById(videoId);
    await copyText(text);
    showToast('📤 動画を保存＆紹介文をコピーしたよ！', false);
  }

  // ==================== DAY MODAL ====================
  function restoreBodyScrollIfNoModal() {
    const anyOpen = ['day-modal', 'player-modal', 'goal-modal', 'settings-modal', 'drive-video-modal'].some((id) => document.getElementById(id).classList.contains('open'));
    if (!anyOpen) document.body.style.overflow = '';
  }

  function openDayModal(dateKey, forcedCourse, opts = {}) {
    activeDateKey = dateKey;
    deleteConfirmPending = false;
    const delBtn = document.getElementById('btn-delete-day');
    delBtn.classList.remove('confirming');
    delBtn.textContent = '消す';

    document.getElementById('modal-date-title').textContent = `${formatShortDateJP(dateKey)}の自主練`;
    const existing = appState.records[dateKey];

    if (forcedCourse && appState.courses[forcedCourse]) draftCourse = forcedCourse;
    else if (existing && appState.courses[existing.course]) draftCourse = existing.course;
    else draftCourse = appState.courses['60'] ? '60' : Object.keys(appState.courses)[0];

    draftChecksByCourse = {};
    Object.keys(appState.courses).forEach((cid) => { draftChecksByCourse[cid] = {}; });
    if (existing && existing.checks) draftChecksByCourse[draftCourse] = Object.assign({}, existing.checks);

    document.getElementById('input-lifting').value = existing && typeof existing.lifting === 'number' && existing.lifting > 0 ? String(existing.lifting) : '';
    document.getElementById('input-memo').value = existing && existing.memo ? existing.memo : '';
    draftCondition = (existing && existing.condition) || '';
    draftWeather = (existing && existing.weather) || '';
    delBtn.style.display = existing ? 'inline-flex' : 'none';

    const st = getRecordStats(existing);
    document.getElementById('modal-date-status').textContent = !existing
      ? 'できたメニューにチェック！タイマーや動画もそのまま使えるよ'
      : st.isComplete ? '⭐ ぜんぶクリア済み！ナイス練習！' : `いま ${st.doneCount}/${st.totalCount} メニューきろく済み`;

    renderModalCourseSwitcher();
    renderChecklist();
    renderStampSelections();
    updateLiftingFeedback();

    const modalEl = document.getElementById('day-modal');
    const bodyEl = document.getElementById('day-modal-body');
    modalEl.classList.add('open');
    document.body.style.overflow = 'hidden';
    pushAppHistory(`modal:day:${dateKey}`);

    // Always reset scrollTop to 0 unless user clicked "write memo"
    if (opts.focusMemo) {
      setTimeout(() => {
        const anchor = document.getElementById('memo-section-anchor');
        if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'center' });
        document.getElementById('input-memo').focus();
      }, 60);
    } else {
      bodyEl.scrollTop = 0;
    }
  }

  // ==================== VOICE INPUT (WEB SPEECH API, ja-JP) ====================
  let memoRecognition = null;
  let memoVoiceActive = false;
  let memoVoiceBaseText = '';
  let memoVoiceGotFinal = false;

  function setVoiceUi(isRecording, statusMsg) {
    const btn = document.getElementById('btn-memo-voice');
    const st = document.getElementById('memo-voice-status');
    if (btn) {
      btn.classList.toggle('recording', isRecording);
      btn.setAttribute('aria-pressed', String(isRecording));
      btn.textContent = isRecording ? '🔴 話してね（とめる）' : '🎤 こえで入力';
    }
    if (st) {
      if (statusMsg) {
        st.textContent = statusMsg;
        st.classList.remove('hidden');
      } else {
        st.textContent = '';
        st.classList.add('hidden');
      }
    }
  }

  function stopVoiceInput() {
    if (memoRecognition) {
      try { memoRecognition.stop(); } catch (_) {}
    }
    memoVoiceActive = false;
    setVoiceUi(false, '');
  }

  function toggleMemoVoiceInput() {
    if (memoVoiceActive) {
      stopVoiceInput();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const ta = document.getElementById('input-memo');
      if (ta) ta.focus();
      showToast('🎤 このブラウザは音声ボタン未対応です。キーボードのマイクを使ってね', false);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'ja-JP';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      const ta = document.getElementById('input-memo');
      memoVoiceBaseText = ta ? ta.value.trim() : '';
      memoVoiceGotFinal = false;
      memoRecognition = rec;
      memoVoiceActive = true;
      setVoiceUi(true, '🎤 ききとり中… ひとことメモを話してね！');

      rec.onresult = (event) => {
        let finalText = '';
        let interimText = '';
        for (let i = 0; i < event.results.length; i++) {
          const piece = event.results[i][0] ? event.results[i][0].transcript : '';
          if (event.results[i].isFinal) finalText += piece;
          else interimText += piece;
        }
        const spoken = (finalText + interimText).trim();
        if (spoken) {
          setVoiceUi(true, `🎤 「${spoken}」`);
        }
        if (finalText.trim() && ta) {
          memoVoiceGotFinal = true;
          const combined = memoVoiceBaseText ? `${memoVoiceBaseText} ${finalText.trim()}` : finalText.trim();
          ta.value = combined.slice(0, 200);
        }
      };

      rec.onerror = (event) => {
        const code = event && event.error;
        memoVoiceActive = false;
        memoRecognition = null;
        setVoiceUi(false, '');
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          showToast('🎤 マイクの許可をオンにしてね', false);
        } else if (code === 'no-speech') {
          showToast('🎤 声が聞こえなかったよ。もう一回おしてみてね', false);
        } else if (code !== 'aborted') {
          showToast('🎤 うまく聞き取れなかったよ。もう一回ためしてね', false);
        }
      };

      rec.onend = () => {
        const hadFinal = memoVoiceGotFinal;
        memoVoiceActive = false;
        memoRecognition = null;
        setVoiceUi(false, '');
        if (hadFinal) {
          showToast('🎤 こえでメモを入れたよ！', false);
        }
      };

      rec.start();
    } catch (_) {
      memoVoiceActive = false;
      memoRecognition = null;
      setVoiceUi(false, '');
      showToast('🎤 音声入力をはじめられませんでした', false);
    }
  }

  function closeDayModal(fromPopstate) {
    stopVoiceInput();
    document.getElementById('day-modal').classList.remove('open');
    activeDateKey = null;
    restoreBodyScrollIfNoModal();
    if (!fromPopstate && navDepth > 0) { navDepth--; }
  }

  function renderModalCourseSwitcher() {
    const box = document.getElementById('modal-course-switcher');
    const ids = Object.keys(appState.courses);
    const ordered = [...['60', '30'].filter((id) => ids.includes(id)), ...ids.filter((id) => id !== '60' && id !== '30')];

    box.innerHTML = ordered.map((cid) => {
      const c = appState.courses[cid];
      const mins = getCourseTotalMin(c);
      const isAct = cid === draftCourse;
      const actCls = isAct ? (cid === '60' ? 'active-60' : cid === '30' ? 'active-30' : 'active-custom') : '';
      const emoji = cid === '60' ? '🔥' : cid === '30' ? '⚡' : '⭐';
      return `
        <button class="course-btn ${actCls}" type="button" data-pick-course="${escapeHtml(cid)}">
          <span class="course-btn-title">${emoji} ${escapeHtml(c.name)}</span>
          <span class="course-btn-sub">${escapeHtml(c.subtitle || `約${mins}分`)}（${c.items.length}項目）</span>
        </button>
      `;
    }).join('');

    box.querySelectorAll('[data-pick-course]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftCourse = btn.getAttribute('data-pick-course');
        if (!draftChecksByCourse[draftCourse]) draftChecksByCourse[draftCourse] = {};
        renderModalCourseSwitcher();
        renderChecklist();
      });
    });
  }

  function renderStampSelections() {
    document.querySelectorAll('#stamp-condition-row [data-cond]').forEach((b) => {
      b.classList.toggle('selected', b.getAttribute('data-cond') === draftCondition);
    });
    document.querySelectorAll('#stamp-weather-row [data-weather]').forEach((b) => {
      b.classList.toggle('selected', b.getAttribute('data-weather') === draftWeather);
    });
  }

  function renderChecklist() {
    const cDef = getCourseDef(draftCourse);
    if (!draftChecksByCourse[draftCourse]) draftChecksByCourse[draftCourse] = {};
    const checks = draftChecksByCourse[draftCourse];
    const total = cDef.items.length;
    const done = cDef.items.filter((it) => Boolean(checks[it.id])).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    const badge = document.getElementById('checklist-count-badge');
    badge.textContent = done === total ? `🎉 ${done}/${total} ぜんぶ完了！` : `${done}/${total} できた`;
    badge.className = 'mini-chip ' + (done === total ? 'record' : draftCourse === '60' ? 'c60' : 'c30');
    document.getElementById('checklist-progress-fill').style.width = `${pct}%`;
    document.getElementById('btn-toggle-all').textContent = done === total ? 'ぜんぶはずす' : 'ぜんぶチェック';

    const container = document.getElementById('checklist-container');
    const frag = document.createDocumentFragment();

    cDef.items.forEach((item, index) => {
      const isChecked = Boolean(checks[item.id]);
      const isTiming = timerState.courseId === draftCourse && timerState.itemId === item.id;
      const menuVideos = activeDateKey ? videoIndex.filter((v) => v.dateKey === activeDateKey && v.course === draftCourse && v.menuId === item.id) : [];

      const card = document.createElement('div');
      card.className = 'menu-item-card' + (isChecked ? ' checked' : '');

      const mainDiv = document.createElement('div');
      mainDiv.className = 'menu-item-main';
      mainDiv.setAttribute('role', 'checkbox');
      mainDiv.setAttribute('aria-checked', String(isChecked));
      mainDiv.innerHTML = `
        <div class="menu-checkbox" aria-hidden="true">
          ${isChecked ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
        </div>
        <div class="menu-content">
          <div class="menu-title-row">
            <span class="menu-num">${index + 1}</span>
            <span class="menu-name">${escapeHtml(item.name)}</span>
            <span class="menu-time">${escapeHtml(item.time || `${item.minutes}分`)}</span>
            ${menuVideos.length ? `<span class="mini-chip video">🎬 ${menuVideos.length}本</span>` : ''}
          </div>
          ${item.tips && item.tips.length ? `<ul class="menu-tips">${item.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>` : ''}
        </div>
      `;
      mainDiv.addEventListener('click', () => { checks[item.id] = !checks[item.id]; renderChecklist(); });
      card.appendChild(mainDiv);

      const bar = document.createElement('div');
      bar.className = 'menu-video-bar';
      bar.innerHTML = `
        <div class="menu-video-btns">
          <button type="button" class="menu-v-btn timer ${isTiming ? 'active' : ''}" data-act="timer">⏱ ${isTiming ? '計測中' : `${item.minutes}分タイマー`}</button>
          <button type="button" class="menu-v-btn camera" data-act="cam">📹 カメラ</button>
          <button type="button" class="menu-v-btn" data-act="pick">🎬 動画アップ</button>
          <button type="button" class="menu-v-btn drive" data-act="drive">🔗 ドライブ</button>
        </div>
      `;
      bar.querySelector('[data-act="timer"]').addEventListener('click', (e) => { e.stopPropagation(); startMenuTimer(draftCourse, item.id, item.name, item.minutes); });
      bar.querySelector('[data-act="cam"]').addEventListener('click', (e) => { e.stopPropagation(); triggerVideoUpload({ dateKey: activeDateKey, course: draftCourse, menuId: item.id, menuName: item.name, menuTime: item.time }, true); });
      bar.querySelector('[data-act="pick"]').addEventListener('click', (e) => { e.stopPropagation(); triggerVideoUpload({ dateKey: activeDateKey, course: draftCourse, menuId: item.id, menuName: item.name, menuTime: item.time }, false); });
      bar.querySelector('[data-act="drive"]').addEventListener('click', (e) => { e.stopPropagation(); openDriveVideoModal({ dateKey: activeDateKey, course: draftCourse, menuId: item.id, menuName: item.name, menuTime: item.time }); });

      if (menuVideos.length) {
        const chips = document.createElement('div');
        chips.className = 'menu-video-chips';
        menuVideos.forEach((v, idx) => {
          const ch = document.createElement('button');
          ch.type = 'button'; ch.className = 'menu-video-chip';
          const chipMeta = v.externalType === 'gdrive'
            ? '📁 ドライブ'
            : (v.externalType === 'youtube' ? '▶ YouTube' : (formatDuration(v.duration) || formatFileSize(v.size)));
          ch.innerHTML = `
            <div class="chip-thumb">${v.thumbnail ? `<img src="${v.thumbnail}" alt="" onerror="this.style.display='none'" />` : '▶'}</div>
            <div class="chip-info">
              <span class="chip-title">▶ 動画${menuVideos.length > 1 ? ` #${idx + 1}` : ''}を見る</span>
              <span class="chip-sub">${chipMeta} ${v.shared ? '・✅共有済' : '・未共有'}</span>
            </div>
          `;
          ch.addEventListener('click', (e) => { e.stopPropagation(); openVideoPlayer(v.id); });
          chips.appendChild(ch);
        });
        bar.appendChild(chips);
      }

      card.appendChild(bar);
      frag.appendChild(card);
    });

    container.innerHTML = '';
    container.appendChild(frag);
  }

  function updateLiftingFeedback() {
    const val = parseInt(document.getElementById('input-lifting').value, 10);
    const otherBest = getAllTimeBest(activeDateKey).best;
    const goalNum = parseGoalNumber(getCurrentMonthGoal());
    const fb = document.getElementById('lifting-live-feedback');

    if (!val || val <= 0 || Number.isNaN(val)) {
      fb.textContent = otherBest > 0 ? `いまの自己ベスト：${otherBest}回` : 'きょうの最高回数を入れよう！（未入力でもOK）';
      return;
    }
    if (val > otherBest && otherBest > 0) {
      fb.innerHTML = `<span class="record-badge-live">🏆 自己ベスト更新！(+${val - otherBest}回)</span>`;
    } else if (goalNum && val >= goalNum) {
      fb.innerHTML = `<span class="mini-chip clear">🎯 目標（${goalNum}回）クリア！</span>`;
    } else if (otherBest > 0) {
      fb.textContent = `自己ベスト（${otherBest}回）まであと ${Math.max(1, otherBest - val + 1)}回！`;
    } else {
      fb.innerHTML = `<span class="record-badge-live">🎉 はじめての記録 ${val}回！</span>`;
    }
  }

  function saveCurrentDay() {
    if (!activeDateKey) return;
    const cDef = getCourseDef(draftCourse);
    const rawChecks = draftChecksByCourse[draftCourse] || {};
    const cleanChecks = {};
    cDef.items.forEach((it) => { if (rawChecks[it.id]) cleanChecks[it.id] = true; });

    const parsedLift = parseInt(document.getElementById('input-lifting').value, 10);
    const liftingVal = !Number.isNaN(parsedLift) && parsedLift > 0 ? parsedLift : null;
    const memoVal = document.getElementById('input-memo').value.trim();
    const otherBest = getAllTimeBest(activeDateKey).best;
    const doneCnt = Object.keys(cleanChecks).length;
    const isComplete = doneCnt === cDef.items.length && cDef.items.length > 0;

    if (doneCnt === 0 && liftingVal === null && !memoVal && !draftCondition && !draftWeather) {
      delete appState.records[activeDateKey];
      saveState(appState);
      closeDayModal();
      renderAll();
      showToast('空の記録をクリアしたよ', false);
      return;
    }

    const rec = { course: draftCourse, checks: cleanChecks, lifting: liftingVal, memo: memoVal, updatedAt: Date.now() };
    if (draftCondition) rec.condition = draftCondition;
    if (draftWeather) rec.weather = draftWeather;
    appState.records[activeDateKey] = rec;
    saveState(appState);

    const [sy, sm] = activeDateKey.split('-').map(Number);
    viewYear = sy; viewMonth = sm - 1;
    closeDayModal();
    renderAll();

    const brokeBest = liftingVal !== null && liftingVal > otherBest && otherBest > 0;
    if (brokeBest) {
      launchConfetti('high');
      playTimerSound('chime');
      showToast(`🏆 自己ベスト更新！${liftingVal}回おめでとう！！`, true);
    } else if (isComplete) {
      launchConfetti(draftCourse === '60' ? 'high' : 'normal');
      showToast(`🔥 ${cDef.name}完全クリア！すごすぎる！！`, draftCourse === '60');
    } else {
      showToast('⚽ 自主練の記録を保存したよ！', false);
    }
  }

  // ==================== GOAL & SETTINGS MODALS ====================
  function openGoalModal() {
    document.getElementById('goal-modal-sub').textContent = `${viewYear}年${viewMonth + 1}月の目標リフティング回数をきめよう！`;
    document.getElementById('input-goal-text').value = getCurrentMonthGoal();
    document.getElementById('goal-modal-body').scrollTop = 0;
    document.getElementById('goal-modal').classList.add('open');
    document.body.style.overflow = 'hidden';
    pushAppHistory('modal:goal');
  }

  function closeGoal(fromPopstate) {
    document.getElementById('goal-modal').classList.remove('open');
    restoreBodyScrollIfNoModal();
    if (!fromPopstate && navDepth > 0) { navDepth--; }
  }

  function openSettings() {
    renderSettingsModal();
    document.getElementById('settings-modal-body').scrollTop = 0;
    document.getElementById('settings-modal').classList.add('open');
    document.body.style.overflow = 'hidden';
    pushAppHistory('modal:settings');
  }

  function closeSettings(fromPopstate) {
    document.getElementById('settings-modal').classList.remove('open');
    restoreBodyScrollIfNoModal();
    if (!fromPopstate && navDepth > 0) { navDepth--; }
  }

  function buildExportJson() {
    const goals = {};
    Object.keys(appState.goals).sort().forEach((k) => { goals[k] = appState.goals[k]; });
    const records = {};
    Object.keys(appState.records).sort().forEach((k) => {
      const r = appState.records[k];
      const done = checksToDoneArray(r.course, r.checks, appState.courses);
      if (jsonExportMode === 'simple') records[k] = { course: r.course, lifting: r.lifting, done };
      else {
        const obj = { course: r.course, lifting: r.lifting, done };
        if (r.memo) obj.memo = r.memo;
        if (r.condition) obj.condition = r.condition;
        if (r.weather) obj.weather = r.weather;
        records[k] = obj;
      }
    });
    if (jsonExportMode === 'simple') return JSON.stringify({ goals, records }, null, 2);
    return JSON.stringify({ goals, records, courses: appState.courses, settings: appState.settings }, null, 2);
  }

  function buildTextSummary() {
    const allTime = getAllTimeBest();
    const dates = Object.keys(appState.records).sort();
    const lastMk = dates.length ? dates[dates.length - 1].slice(0, 7) : formatMonthKey(viewYear, viewMonth);
    const goalText = appState.goals[lastMk] || '29回安定';

    const lines = [
      '【あおいくん サッカー自主練 記録まとめ】',
      `■ 目標：${goalText}（全期間自己ベスト：${allTime.best > 0 ? `${allTime.best}回 / ${allTime.bestDate}` : '未記録'}）`,
      '■ 基本コース：60分コース（しっかり自主練）',
      '  ①ウォーミングアップ(10分) ②リフティング(15分) ③ボールコントロール(20分)',
      '  ④テニスボール(5分) ⑤リフティング2回目(5分) ⑥仕上げトレーニング(約5分)',
      '  ※30分コース（基本の自主練）あり：①アップ(3分) ②リフティング(10分) ③アジリティ(5分) ④ボールC(9分) ⑤テニス(3分)'
    ];

    const byMonth = {};
    dates.forEach((d) => { const mk = d.slice(0, 7); if (!byMonth[mk]) byMonth[mk] = []; byMonth[mk].push(d); });

    Object.keys(byMonth).sort().forEach((mk) => {
      const mDates = byMonth[mk];
      const [y, m] = mk.split('-').map(Number);
      const lifts = mDates.map((d) => appState.records[d].lifting).filter((v) => typeof v === 'number' && v > 0);
      const mBest = lifts.length ? `${Math.max(...lifts)}回` : '未記録';
      lines.push('');
      lines.push(`■ ${y}年${m}月（練習日数：${mDates.length}日 / 最高：${mBest}）`);
      mDates.forEach((d) => {
        const r = appState.records[d];
        const cDef = getCourseDef(r.course);
        const [yy, mm, dd] = d.split('-').map(Number);
        const dow = WEEKDAYS_JP[new Date(yy, mm - 1, dd).getDay()];
        const liftStr = typeof r.lifting === 'number' && r.lifting > 0 ? `リフ${r.lifting}回` : 'リフ未記入';
        const doneCircles = cDef.items.map((it, idx) => (r.checks && r.checks[it.id] ? (CIRCLE_NUMS[idx] || it.doneTag) : null)).filter(Boolean).join('');
        const missed = cDef.items.filter((it) => !(r.checks && r.checks[it.id])).map((it) => it.doneTag || it.name);
        const doneCnt = cDef.items.length - missed.length;
        const suffix = missed.length === 0 ? `${doneCnt}/${cDef.items.length} 完了` : `${doneCnt}/${cDef.items.length}・未：${missed.join('、')}`;
        const noteBit = r.memo ? `｜メモ：${r.memo}` : '';
        lines.push(`・${d}(${dow})｜${cDef.name}｜${liftStr}｜実施：${doneCircles || 'なし'}（${suffix}）${noteBit}`);
      });
    });
    return lines.join('\n');
  }

  function renderSettingsModal() {
    document.querySelectorAll('.sub-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.subtab === settingsSubtab));
    ['sync', 'json', 'courses', 'sound'].forEach((s) => document.getElementById(`subpanel-${s}`).classList.toggle('hidden', s !== settingsSubtab));
    const bodyEl = document.getElementById('settings-modal-body');
    if (bodyEl) bodyEl.scrollTop = 0;

    if (settingsSubtab === 'sync') {
      renderSyncSettingsUI();
    } else if (settingsSubtab === 'json') {
      document.getElementById('btn-json-mode-simple').classList.toggle('active', jsonExportMode === 'simple');
      document.getElementById('btn-json-mode-full').classList.toggle('active', jsonExportMode === 'full');
      document.getElementById('settings-json-textarea').value = buildExportJson();
      document.getElementById('settings-summary-textarea').value = buildTextSummary();
      document.getElementById('settings-json-error').classList.add('hidden');
    } else if (settingsSubtab === 'courses') {
      renderCourseEditor();
    } else {
      document.getElementById('select-prep-countdown').value = String(appState.settings.prepCountdownSec);
      document.getElementById('select-end-countdown').value = String(appState.settings.endCountdownSec);
      document.getElementById('select-sound-preset').value = appState.settings.soundPreset;
    }
  }

  function renderCourseEditor() {
    const ids = Object.keys(appState.courses);
    if (!appState.courses[editingCourseId]) editingCourseId = ids[0];

    document.getElementById('course-ed-tabs').innerHTML = ids.map((id) => `
      <button type="button" class="filter-pill ${id === editingCourseId ? 'active' : ''}" data-ed-tab="${escapeHtml(id)}">
        ${escapeHtml(appState.courses[id].name)}
      </button>
    `).join('');

    const c = appState.courses[editingCourseId];
    const isCore = c.id === '60' || c.id === '30';
    document.getElementById('course-ed-body').innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <div>
          <label class="lib-sub" style="display:block;margin-bottom:4px;">コース名</label>
          <input id="ed-course-name" class="text-input" type="text" value="${escapeHtml(c.name)}" />
        </div>
        <div>
          <label class="lib-sub" style="display:block;margin-bottom:4px;">サブタイトル</label>
          <input id="ed-course-sub" class="text-input" type="text" value="${escapeHtml(c.subtitle || '')}" />
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="lib-sub">メニュー項目（名前・分数）</span>
        <button id="btn-ed-add-item" type="button" class="outline-btn" style="padding:5px 10px;font-size:12px;">＋ 項目追加</button>
      </div>
      <div id="ed-items-list" style="display:flex;flex-direction:column;gap:7px;">
        ${c.items.map((it, idx) => `
          <div class="course-ed-row" data-idx="${idx}">
            <input type="text" class="text-input ed-name" style="padding:8px 10px;font-size:14px;" value="${escapeHtml(it.name)}" />
            <input type="number" min="1" max="180" class="text-input ed-min tabular" style="padding:8px 6px;font-size:14px;text-align:center;" value="${it.minutes}" />
            <button type="button" class="delete-btn ed-rm" data-rm="${idx}" style="padding:8px 10px;font-size:12px;">削除</button>
          </div>
        `).join('')}
      </div>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding-top:6px;">
        <button id="btn-ed-save-course" type="button" class="outline-btn">✓ コースを保存</button>
        ${!isCore ? `<button id="btn-ed-delete-course" type="button" class="delete-btn" style="padding:8px 12px;">削除</button>` : '<span class="lib-sub">標準コース（編集可）</span>'}
      </div>
    `;
  }

  function importJsonFromText(rawText, mode) {
    const errEl = document.getElementById('settings-json-error');
    errEl.classList.add('hidden');
    let parsed;
    try { parsed = JSON.parse(rawText); }
    catch (e) { errEl.textContent = `JSONエラー: ${e.message}`; errEl.classList.remove('hidden'); return; }
    if (!parsed || typeof parsed !== 'object' || (!parsed.records && !parsed.goals)) {
      errEl.textContent = '「goals」または「records」を含むJSONを指定してください。';
      errEl.classList.remove('hidden');
      return;
    }

    const nowTs = Date.now();
    const nextCourses = parsed.courses ? normalizeCourses(parsed.courses) : appState.courses;
    const nextGoals = mode === 'replace' ? {} : Object.assign({}, appState.goals);
    const nextGoalMeta = mode === 'replace' ? {} : Object.assign({}, appState.goalMeta);
    if (parsed.goals && typeof parsed.goals === 'object') {
      Object.keys(parsed.goals).forEach((k) => {
        if (/^\d{4}-\d{2}$/.test(k)) {
          nextGoals[k] = String(parsed.goals[k]);
          nextGoalMeta[k] = nowTs;
        }
      });
    }
    const nextRecords = mode === 'replace' ? {} : Object.assign({}, appState.records);
    const nextDeleted = mode === 'replace' ? {} : Object.assign({}, appState.deletedRecords);
    let count = 0;
    if (parsed.records && typeof parsed.records === 'object') {
      Object.keys(parsed.records).forEach((dKey) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dKey)) return;
        const rec = normalizeIncomingRecord(parsed.records[dKey], nextCourses);
        if (rec) {
          rec.updatedAt = nowTs;
          nextRecords[dKey] = rec;
          delete nextDeleted[dKey];
          count++;
        }
      });
    }

    appState.courses = nextCourses;
    if (parsed.courses) appState.coursesUpdatedAt = nowTs;
    appState.goals = nextGoals;
    appState.goalMeta = nextGoalMeta;
    appState.records = nextRecords;
    appState.deletedRecords = nextDeleted;
    if (parsed.settings && typeof parsed.settings === 'object') appState.settings = Object.assign({}, appState.settings, parsed.settings);
    saveState(appState);
    renderMenuGuide();
    renderAll();
    renderSettingsModal();
    showToast(mode === 'replace' ? `JSONを上書き読込しました（${count}日分）` : `JSONをマージしました（${count}日分）`, false);
  }

  async function copyText(text) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; } } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      return true;
    } catch (_) { return false; }
  }

  // ==================== EVENT BINDINGS ====================
  document.querySelectorAll('[data-tab-target]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab-target')));
  });
  document.querySelectorAll('[data-back-cal]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab('calendar'));
  });

  document.getElementById('btn-chart-month').addEventListener('click', () => { chartScope = 'month'; renderAll(); });
  document.getElementById('btn-chart-all').addEventListener('click', () => { chartScope = 'all'; renderAll(); });

  document.getElementById('btn-prev-month').addEventListener('click', () => { viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; } renderAll(); });
  document.getElementById('btn-next-month').addEventListener('click', () => { viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; } renderAll(); });
  document.getElementById('btn-go-today').addEventListener('click', () => { const t = getTodayParts(); viewYear = t.year; viewMonth = t.monthIndex; renderAll(); });

  document.getElementById('btn-record-today').addEventListener('click', () => {
    const t = getTodayParts();
    viewYear = t.year; viewMonth = t.monthIndex;
    renderAll();
    openDayModal(t.key);
  });

  document.getElementById('btn-timer-skip-prep').addEventListener('click', skipPrepNow);
  document.getElementById('btn-timer-plus1').addEventListener('click', extendTimerPlus1);
  document.getElementById('btn-timer-pause').addEventListener('click', toggleTimerPause);
  document.getElementById('btn-timer-finish').addEventListener('click', finishTimer);
  document.getElementById('btn-timer-stop').addEventListener('click', stopTimer);

  document.getElementById('btn-modal-timer-skip-prep').addEventListener('click', skipPrepNow);
  document.getElementById('btn-modal-timer-plus1').addEventListener('click', extendTimerPlus1);
  document.getElementById('btn-modal-timer-pause').addEventListener('click', toggleTimerPause);
  document.getElementById('btn-modal-timer-finish').addEventListener('click', finishTimer);
  document.getElementById('btn-modal-timer-stop').addEventListener('click', stopTimer);

  // Day modal controls
  document.getElementById('btn-close-day-modal').addEventListener('click', () => closeDayModal());
  document.getElementById('btn-back-day-modal').addEventListener('click', () => closeDayModal());
  document.getElementById('btn-save-day').addEventListener('click', saveCurrentDay);
  document.getElementById('btn-delete-day').addEventListener('click', () => {
    if (!activeDateKey) return;
    const btn = document.getElementById('btn-delete-day');
    if (!deleteConfirmPending) { deleteConfirmPending = true; btn.classList.add('confirming'); btn.textContent = 'ほんとうに？'; return; }
    delete appState.records[activeDateKey];
    appState.deletedRecords[activeDateKey] = Date.now();
    saveState(appState);
    closeDayModal();
    renderAll();
    showToast('この日の記録を消しました', false);
  });

  document.getElementById('btn-toggle-all').addEventListener('click', () => {
    const cDef = getCourseDef(draftCourse);
    if (!draftChecksByCourse[draftCourse]) draftChecksByCourse[draftCourse] = {};
    const checks = draftChecksByCourse[draftCourse];
    const allChecked = cDef.items.every((it) => Boolean(checks[it.id]));
    cDef.items.forEach((it) => { checks[it.id] = !allChecked; });
    renderChecklist();
  });

  document.querySelectorAll('.step-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = parseInt(btn.getAttribute('data-step'), 10);
      const cur = parseInt(document.getElementById('input-lifting').value, 10) || 0;
      const next = Math.max(0, Math.min(9999, cur + delta));
      document.getElementById('input-lifting').value = next === 0 ? '' : String(next);
      updateLiftingFeedback();
    });
  });
  document.getElementById('input-lifting').addEventListener('input', updateLiftingFeedback);

  document.getElementById('stamp-condition-row').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cond]');
    if (!b) return;
    draftCondition = draftCondition === b.getAttribute('data-cond') ? '' : b.getAttribute('data-cond');
    renderStampSelections();
  });
  document.getElementById('stamp-weather-row').addEventListener('click', (e) => {
    const b = e.target.closest('[data-weather]');
    if (!b) return;
    draftWeather = draftWeather === b.getAttribute('data-weather') ? '' : b.getAttribute('data-weather');
    renderStampSelections();
  });

  document.getElementById('btn-memo-voice').addEventListener('click', toggleMemoVoiceInput);

  document.querySelectorAll('.quick-chip[data-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ta = document.getElementById('input-memo');
      const cur = ta.value.trim();
      ta.value = cur ? `${cur} ${btn.getAttribute('data-chip')}` : btn.getAttribute('data-chip');
    });
  });

  // Goal modal
  document.getElementById('btn-edit-goal').addEventListener('click', openGoalModal);
  document.getElementById('btn-close-goal-modal').addEventListener('click', () => closeGoal());
  document.getElementById('btn-back-goal-modal').addEventListener('click', () => closeGoal());
  document.getElementById('btn-save-goal').addEventListener('click', () => {
    const val = document.getElementById('input-goal-text').value.trim() || '29回安定';
    const mKey = formatMonthKey(viewYear, viewMonth);
    appState.goals[mKey] = val;
    appState.goalMeta[mKey] = Date.now();
    saveState(appState);
    closeGoal();
    renderAll();
    showToast(`🎯 目標を「${val}」にしたよ！`, false);
  });
  document.querySelectorAll('.goal-preset').forEach((btn) => {
    btn.addEventListener('click', () => { document.getElementById('input-goal-text').value = btn.getAttribute('data-goal'); });
  });

  // Video library
  document.getElementById('video-file-input').addEventListener('change', (e) => { if (e.target.files[0]) handleVideoSelected(e.target.files[0]); });
  document.getElementById('video-camera-input').addEventListener('change', (e) => { if (e.target.files[0]) handleVideoSelected(e.target.files[0]); });
  document.getElementById('video-share-filter').addEventListener('change', (e) => { libShareFilter = e.target.value; renderVideoLibrary(); });
  document.getElementById('video-period-filter').addEventListener('change', (e) => { libPeriodFilter = e.target.value; renderVideoLibrary(); });
  document.getElementById('btn-add-drive-video').addEventListener('click', () => openDriveVideoModal(null));
  document.getElementById('btn-open-drive-folder').addEventListener('click', openDriveFolder);
  document.getElementById('btn-quick-add-video-today').addEventListener('click', () => openDayModal(getTodayParts().key));

  // Google Drive / YouTube video modal controls
  document.getElementById('btn-close-drive-modal').addEventListener('click', () => closeDriveVideoModal());
  document.getElementById('btn-back-drive-modal').addEventListener('click', () => closeDriveVideoModal());
  document.getElementById('btn-save-drive-video').addEventListener('click', saveDriveVideoLink);
  document.getElementById('btn-drive-modal-open-folder').addEventListener('click', openDriveFolder);
  document.getElementById('btn-drive-toggle-folder-cfg').addEventListener('click', () => {
    document.getElementById('drive-folder-cfg-box').classList.toggle('hidden');
  });
  document.getElementById('btn-save-drive-folder-url').addEventListener('click', () => {
    const val = document.getElementById('input-drive-folder-url').value.trim();
    if (val && !/^https?:\/\/drive\.google\.com\//i.test(val)) {
      showToast('GoogleドライブのURL（https://drive.google.com/...）を入力してください', false);
      return;
    }
    appState.driveFolderUrl = val;
    appState.driveFolderUpdatedAt = Date.now();
    saveState(appState);
    document.getElementById('drive-folder-cfg-box').classList.add('hidden');
    showToast(val ? '📂 専用フォルダURLを全端末に保存したよ！' : 'フォルダURLをクリアしました', false);
  });
  document.getElementById('btn-copy-trainer-summary').addEventListener('click', async () => {
    const list = getFilteredVideos();
    if (!list.length) { showToast('コピーする動画がまだありません', false); return; }
    const lines = [`【あおいくん サッカー自主練レポート（動画${list.length}本）】`];
    list.forEach((v, idx) => {
      const r = appState.records[v.dateKey];
      const lift = r && r.lifting > 0 ? ` / リフティング${r.lifting}回` : '';
      lines.push(`${idx + 1}. ${formatShortDateJP(v.dateKey)}｜${v.menuName}（${getCourseDef(v.course).name}${lift}）`);
      if (v.caption) lines.push(`   💬 ${v.caption}`);
    });
    const ok = await copyText(lines.join('\n'));
    showToast(ok ? '📋 共有メッセージをコピーしたよ！' : 'コピーできませんでした', false);
  });

  // Player modal
  document.getElementById('btn-close-player').addEventListener('click', () => closeVideoPlayer());
  document.getElementById('btn-player-done').addEventListener('click', () => closeVideoPlayer());
  document.querySelectorAll('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rate = parseFloat(btn.dataset.speed);
      document.getElementById('player-video-el').playbackRate = rate;
      document.querySelectorAll('.speed-btn').forEach((b) => b.classList.toggle('active', parseFloat(b.dataset.speed) === rate));
    });
  });
  document.getElementById('player-trainer-note').addEventListener('input', (e) => {
    if (!activePlayerVideoId) return;
    const vid = activePlayerVideoId, val = e.target.value;
    document.getElementById('player-note-saved').textContent = '保存中...';
    clearTimeout(noteSaveTimer);
    noteSaveTimer = setTimeout(async () => {
      await updateVideoMeta(vid, { caption: val.trim() });
      document.getElementById('player-note-saved').textContent = '自動保存 ✓';
      if (activeTab === 'videos') renderVideoLibrary();
    }, 400);
  });
  document.getElementById('btn-player-share').addEventListener('click', () => { if (activePlayerVideoId) shareVideoById(activePlayerVideoId); });
  document.getElementById('btn-player-download').addEventListener('click', () => { if (activePlayerVideoId) downloadVideoById(activePlayerVideoId); });
  document.getElementById('btn-player-shared-toggle').addEventListener('click', async () => {
    if (!activePlayerVideoId) return;
    const cur = videoIndex.find((v) => v.id === activePlayerVideoId);
    const next = !(cur && cur.shared);
    await updateVideoMeta(activePlayerVideoId, { shared: next });
    updatePlayerSharedBtn(next);
    renderAll();
    showToast(next ? '✅ 共有済みにしたよ！' : '未共有にもどしました', false);
  });
  document.getElementById('btn-player-copy-text').addEventListener('click', async () => {
    const meta = videoIndex.find((v) => v.id === activePlayerVideoId);
    if (!meta) return;
    const ok = await copyText(buildShareTextForVideo(meta));
    showToast(ok ? '📋 紹介文をコピーしたよ！' : 'コピー失敗', false);
  });
  document.getElementById('btn-player-delete').addEventListener('click', async () => {
    if (!activePlayerVideoId) return;
    const b = document.getElementById('btn-player-delete');
    if (!playerDeletePending) { playerDeletePending = true; b.classList.add('confirming'); b.textContent = 'ほんとうに？'; return; }
    const vid = activePlayerVideoId;
    closeVideoPlayer();
    await deleteVideoRecord(vid);
    renderAll();
    showToast('動画を消しました', false);
  });

  // Settings modal
  document.getElementById('btn-open-settings').addEventListener('click', openSettings);
  document.getElementById('btn-close-settings').addEventListener('click', () => closeSettings());
  document.getElementById('btn-done-settings').addEventListener('click', () => closeSettings());
  document.querySelectorAll('.sub-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => { settingsSubtab = btn.dataset.subtab; renderSettingsModal(); });
  });
  document.getElementById('btn-json-mode-simple').addEventListener('click', () => { jsonExportMode = 'simple'; renderSettingsModal(); });
  document.getElementById('btn-json-mode-full').addEventListener('click', () => { jsonExportMode = 'full'; renderSettingsModal(); });
  document.getElementById('btn-json-copy').addEventListener('click', async () => {
    const ok = await copyText(buildExportJson());
    showToast(ok ? '📋 JSONをコピーしたよ！' : 'コピーできませんでした', false);
  });
  document.getElementById('btn-json-download').addEventListener('click', () => {
    const blob = new Blob([buildExportJson()], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `aoi-soccer-log-${getTodayParts().key}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('⬇ JSONファイルを保存したよ！', false);
  });
  document.getElementById('btn-json-pick-file').addEventListener('click', () => { const inp = document.getElementById('json-file-input'); inp.value = ''; inp.click(); });
  document.getElementById('json-file-input').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById('settings-json-textarea').value = String(reader.result || '');
      showToast(`📂 ${file.name} をセットしました`, false);
    };
    reader.readAsText(file, 'utf-8');
  });
  document.getElementById('btn-json-import-merge').addEventListener('click', () => importJsonFromText(document.getElementById('settings-json-textarea').value, 'merge'));
  document.getElementById('btn-json-import-replace').addEventListener('click', () => importJsonFromText(document.getElementById('settings-json-textarea').value, 'replace'));
  document.getElementById('btn-summary-copy').addEventListener('click', async () => {
    const ok = await copyText(buildTextSummary());
    showToast(ok ? '📋 まとめをコピーしたよ！' : 'コピーできませんでした', false);
  });

  // Course editor
  document.getElementById('course-ed-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ed-tab]');
    if (!b) return;
    editingCourseId = b.getAttribute('data-ed-tab');
    renderCourseEditor();
  });
  document.getElementById('btn-add-custom-course').addEventListener('click', () => {
    const nid = `custom_${Date.now().toString().slice(-4)}`;
    appState.courses[nid] = {
      id: nid, shortLabel: '15分', compactLabel: '15', name: '15分ショート', subtitle: '雨の日・すきま時間',
      items: [
        { id: `${nid}_1`, doneTag: '①アップ', name: 'ストレッチ＆ステップ', minutes: 3, time: '3分', tips: ['かるく体をあたためよう'] },
        { id: `${nid}_2`, doneTag: '②リフティング', name: 'しゅうちゅうリフティング', minutes: 7, time: '7分', tips: ['ていねいなタッチを意識！'] },
        { id: `${nid}_3`, doneTag: '③ボールC', name: 'インサイドタッチ', minutes: 5, time: '5分', tips: ['リズムよく左右交互に！'] }
      ]
    };
    editingCourseId = nid;
    appState.coursesUpdatedAt = Date.now();
    saveState(appState);
    renderCourseEditor();
    renderMenuGuide();
    showToast('＋ 新しいコースを追加したよ！', false);
  });
  document.getElementById('btn-reset-courses').addEventListener('click', () => {
    appState.courses = clone(DEFAULT_COURSES);
    editingCourseId = '60';
    appState.coursesUpdatedAt = Date.now();
    saveState(appState);
    renderCourseEditor();
    renderMenuGuide();
    showToast('コースを初期設定に戻しました', false);
  });
  document.getElementById('course-ed-body').addEventListener('click', (e) => {
    const c = appState.courses[editingCourseId];
    if (!c) return;
    if (e.target.id === 'btn-ed-add-item') {
      const n = c.items.length + 1;
      c.items.push({ id: `${c.id}_${Date.now().toString().slice(-4)}`, doneTag: `${n}.メニュー`, name: 'あたらしいメニュー', minutes: 5, time: '5分', tips: [] });
      renderCourseEditor();
      return;
    }
    const rm = e.target.closest('.ed-rm');
    if (rm) {
      if (c.items.length <= 1) { showToast('最低1つのメニューが必要です', false); return; }
      c.items.splice(Number(rm.getAttribute('data-rm')), 1);
      renderCourseEditor();
      return;
    }
    if (e.target.id === 'btn-ed-save-course') {
      const name = document.getElementById('ed-course-name').value.trim();
      const sub = document.getElementById('ed-course-sub').value.trim();
      Array.from(document.querySelectorAll('#ed-items-list .course-ed-row')).forEach((row, idx) => {
        if (!c.items[idx]) return;
        const nVal = row.querySelector('.ed-name').value.trim() || c.items[idx].name;
        const mVal = Math.max(1, Math.min(180, Math.floor(Number(row.querySelector('.ed-min').value) || 5)));
        c.items[idx].name = nVal; c.items[idx].minutes = mVal; c.items[idx].time = `${mVal}分`;
      });
      if (name) c.name = name;
      c.subtitle = sub;
      const tot = getCourseTotalMin(c);
      c.shortLabel = c.id === '60' ? '60分' : c.id === '30' ? '30分' : `${tot}分`;
      c.compactLabel = c.id === '60' ? '60' : c.id === '30' ? '30' : String(tot);
      appState.coursesUpdatedAt = Date.now();
      saveState(appState);
      renderCourseEditor();
      renderMenuGuide();
      renderAll();
      showToast(`✓ 「${c.name}」を保存したよ！`, false);
      return;
    }
    if (e.target.id === 'btn-ed-delete-course') {
      delete appState.courses[editingCourseId];
      editingCourseId = Object.keys(appState.courses)[0] || '60';
      appState.coursesUpdatedAt = Date.now();
      saveState(appState);
      renderCourseEditor();
      renderMenuGuide();
      renderAll();
      showToast('カスタムコースを削除しました', false);
    }
  });

  // Sound & PWA
  document.getElementById('select-prep-countdown').addEventListener('change', (e) => {
    appState.settings.prepCountdownSec = Number(e.target.value) || 0;
    saveState(appState, { skipCloud: true });
    previewPrepSequence();
  });
  document.getElementById('select-end-countdown').addEventListener('change', (e) => {
    appState.settings.endCountdownSec = Number(e.target.value) || 0;
    saveState(appState, { skipCloud: true });
    previewEndSequence();
  });
  document.getElementById('select-sound-preset').addEventListener('change', (e) => {
    appState.settings.soundPreset = e.target.value;
    saveState(appState, { skipCloud: true });
    playTimerSound();
  });
  document.getElementById('btn-test-prep-sound').addEventListener('click', previewPrepSequence);
  document.getElementById('btn-test-sound').addEventListener('click', previewEndSequence);

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPwaPrompt = e; document.getElementById('btn-pwa-install').classList.remove('hidden'); });
  document.getElementById('btn-pwa-install').addEventListener('click', async () => {
    if (!deferredPwaPrompt) return;
    deferredPwaPrompt.prompt();
    await deferredPwaPrompt.userChoice;
    deferredPwaPrompt = null;
    document.getElementById('btn-pwa-install').classList.add('hidden');
  });

  document.getElementById('btn-cheer-tap').addEventListener('click', () => {
    cheerIndex = (cheerIndex + 1) % EXTRA_CHEERS.length;
    document.getElementById('cheer-dynamic-bubble').textContent = EXTRA_CHEERS[cheerIndex];
    launchConfetti('normal');
  });

  ['day-modal', 'goal-modal', 'player-modal', 'settings-modal', 'drive-video-modal'].forEach((id) => {
    document.getElementById(id).addEventListener('click', (e) => {
      if (e.target.id !== id) return;
      if (id === 'day-modal') closeDayModal();
      else if (id === 'goal-modal') closeGoal();
      else if (id === 'player-modal') closeVideoPlayer();
      else if (id === 'settings-modal') closeSettings();
      else if (id === 'drive-video-modal') closeDriveVideoModal();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('drive-video-modal').classList.contains('open')) closeDriveVideoModal();
    else if (document.getElementById('player-modal').classList.contains('open')) closeVideoPlayer();
    else if (document.getElementById('settings-modal').classList.contains('open')) closeSettings();
    else if (document.getElementById('day-modal').classList.contains('open')) closeDayModal();
    else if (document.getElementById('goal-modal').classList.contains('open')) closeGoal();
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (activeTab === 'calendar') renderAll(); }, 180);
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  }

  // ==================== FIREBASE REALTIME CLOUD SYNC ====================
  const DEFAULT_FIREBASE_SYNC = {
    databaseUrl: 'https://aoi-soccer-log-default-rtdb.firebaseio.com',
    roomCode: 'aoi-soccer-2026-k8m4p9x2'
  };

  function createDeviceId() {
    try {
      const bytes = new Uint8Array(6);
      window.crypto.getRandomValues(bytes);
      return 'dev_' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    } catch (_) {
      return 'dev_' + Math.random().toString(36).slice(2, 10);
    }
  }

  function loadSyncConfig() {
    const base = {
      enabled: true,
      databaseUrl: DEFAULT_FIREBASE_SYNC.databaseUrl,
      roomCode: DEFAULT_FIREBASE_SYNC.roomCode,
      deviceId: createDeviceId(),
      lastSyncedAt: 0,
      pendingPush: true,
      userDisabled: false
    };
    try {
      const raw = window.localStorage.getItem(SYNC_STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          if (p.userDisabled) {
            return {
              enabled: false,
              databaseUrl: String(p.databaseUrl || DEFAULT_FIREBASE_SYNC.databaseUrl),
              roomCode: String(p.roomCode || DEFAULT_FIREBASE_SYNC.roomCode),
              deviceId: String(p.deviceId || base.deviceId),
              lastSyncedAt: Number(p.lastSyncedAt) || 0,
              pendingPush: false,
              userDisabled: true
            };
          }
          const dbUrl = String(p.databaseUrl || '').trim() || DEFAULT_FIREBASE_SYNC.databaseUrl;
          const roomCode = String(p.roomCode || '').trim() || DEFAULT_FIREBASE_SYNC.roomCode;
          return {
            enabled: Boolean(dbUrl && roomCode),
            databaseUrl: dbUrl,
            roomCode,
            deviceId: String(p.deviceId || base.deviceId),
            lastSyncedAt: Number(p.lastSyncedAt) || 0,
            pendingPush: p.databaseUrl ? Boolean(p.pendingPush) : true,
            userDisabled: false
          };
        }
      }
    } catch (_) {}
    return base;
  }

  function saveSyncConfig() {
    try { window.localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(syncConfig)); } catch (_) {}
  }

  let syncConfig = loadSyncConfig();
  let syncRuntimeState = syncConfig.enabled ? 'syncing' : 'off'; // off | syncing | connected | offline | error
  let syncErrorMessage = '';
  let syncEventSource = null;
  let syncReconnectTimer = null;
  let syncReconnectDelay = 3000;
  let syncPushDebounceTimer = null;
  let syncInFlight = null;
  let syncQueuedOpts = null;
  let lastResumeSyncMs = 0;
  let pendingPairingBanner = false;
  let pairingDraft = null;

  function normalizeFirebaseDbUrl(raw) {
    const text = String(raw || '').trim();
    if (!text) return '';
    const fbMatch = text.match(/https:\/\/[a-zA-Z0-9.-]+\.(?:firebasedatabase\.app|firebaseio\.com)(?:\/[^\s"'`,}]*)?/i);
    if (fbMatch) {
      try {
        const u = new URL(fbMatch[0]);
        return `${u.protocol}//${u.host}`;
      } catch (_) {}
    }
    const localMatch = text.match(/http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(?:\/[^\s"'`,}]*)?/i);
    if (localMatch) {
      try {
        const u = new URL(localMatch[0]);
        return `${u.protocol}//${u.host}`;
      } catch (_) {}
    }
    return '';
  }

  async function computeRoomKey(roomCode) {
    const clean = `aoi-soccer-v1:${String(roomCode || '').trim()}`;
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(clean));
      return Array.from(new Uint8Array(buf)).slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Deterministic fallback for non-HTTPS local test contexts
    let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
    for (let i = 0; i < clean.length; i++) {
      const c = clean.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    }
    return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).repeat(2);
  }

  async function getRoomEndpointUrl(dbUrl, roomCode) {
    const key = await computeRoomKey(roomCode);
    return `${dbUrl}/aoi_rooms/${key}.json`;
  }

  function isRecordSeedEquivalent(dKey, rec) {
    const seed = INITIAL_HISTORY_RECORDS[dKey];
    if (!seed || !rec) return false;
    if (rec.course !== seed.course) return false;
    if ((rec.lifting ?? null) !== (seed.lifting ?? null)) return false;
    if (String(rec.memo || '').trim() !== '') return false;
    if (rec.condition || rec.weather) return false;
    const recChecks = rec.checks || {};
    const seedChecks = seed.checks || {};
    const k1 = Object.keys(recChecks).filter((k) => recChecks[k]).sort();
    const k2 = Object.keys(seedChecks).filter((k) => seedChecks[k]).sort();
    return k1.length === k2.length && k1.every((k, i) => k === k2[i]);
  }

  function recordsEqual(a, b) {
    if (!a && !b) return true;
    if (!a || !b) return false;
    if (a.course !== b.course || (a.lifting ?? null) !== (b.lifting ?? null)) return false;
    if (String(a.memo || '') !== String(b.memo || '')) return false;
    if ((a.condition || '') !== (b.condition || '') || (a.weather || '') !== (b.weather || '')) return false;
    const ca = a.checks || {}, cb = b.checks || {};
    const ka = Object.keys(ca).filter((k) => ca[k]).sort();
    const kb = Object.keys(cb).filter((k) => cb[k]).sort();
    return ka.length === kb.length && ka.every((k, i) => k === kb[i]);
  }

  function mergeCloudSnapshot(remoteObj) {
    if (!remoteObj || typeof remoteObj !== 'object') {
      return { localChanged: false, remoteNeedsUpdate: true };
    }

    let localChanged = false;
    let remoteNeedsUpdate = false;

    // 1. Courses merge
    const remoteCoursesTs = Number(remoteObj.coursesUpdatedAt) || 0;
    const localCoursesTs = Number(appState.coursesUpdatedAt) || SEED_TIMESTAMP;
    if (remoteObj.courses && typeof remoteObj.courses === 'object' && remoteCoursesTs > localCoursesTs) {
      const normalized = normalizeCourses(remoteObj.courses);
      if (JSON.stringify(normalized) !== JSON.stringify(appState.courses)) {
        appState.courses = normalized;
        localChanged = true;
      }
      appState.coursesUpdatedAt = remoteCoursesTs;
    } else if (localCoursesTs > remoteCoursesTs || !remoteObj.courses) {
      remoteNeedsUpdate = true;
    }

    // 2. Goals merge
    const rGoals = remoteObj.goals && typeof remoteObj.goals === 'object' ? remoteObj.goals : {};
    const rGoalMeta = remoteObj.goalMeta && typeof remoteObj.goalMeta === 'object' ? remoteObj.goalMeta : {};
    const allGoalMonths = new Set([...Object.keys(appState.goals || {}), ...Object.keys(rGoals)]);
    allGoalMonths.forEach((mKey) => {
      if (!/^\d{4}-\d{2}$/.test(mKey)) return;
      const lVal = appState.goals[mKey];
      const rVal = typeof rGoals[mKey] === 'string' ? rGoals[mKey] : (rGoals[mKey] && rGoals[mKey].value ? String(rGoals[mKey].value) : undefined);
      const lTs = Number((appState.goalMeta || {})[mKey]) || SEED_TIMESTAMP;
      const rTs = Number(rGoalMeta[mKey]) || (rGoals[mKey] && Number(rGoals[mKey].updatedAt)) || SEED_TIMESTAMP;
      if (rVal !== undefined && (lVal === undefined || rTs > lTs)) {
        if (appState.goals[mKey] !== rVal) localChanged = true;
        appState.goals[mKey] = rVal;
        appState.goalMeta[mKey] = rTs;
      } else if (lVal !== undefined && (rVal === undefined || lTs > rTs || lVal !== rVal)) {
        remoteNeedsUpdate = true;
      }
    });

    // 3. Records & deletedRecords merge (per dateKey, seed-safe!)
    const rRecords = remoteObj.records && typeof remoteObj.records === 'object' ? remoteObj.records : {};
    const rDeleted = remoteObj.deletedRecords && typeof remoteObj.deletedRecords === 'object' ? remoteObj.deletedRecords : {};
    const allDates = new Set([
      ...Object.keys(appState.records || {}),
      ...Object.keys(rRecords),
      ...Object.keys(appState.deletedRecords || {}),
      ...Object.keys(rDeleted)
    ]);

    allDates.forEach((dKey) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dKey)) return;
      const lRec = appState.records[dKey] || null;
      const rRecRaw = rRecords[dKey] || null;
      const rRec = rRecRaw ? normalizeIncomingRecord(rRecRaw, appState.courses) : null;
      const lDel = Number((appState.deletedRecords || {})[dKey]) || 0;
      const rDel = Number(rDeleted[dKey]) || 0;
      const maxDel = Math.max(lDel, rDel);

      if (maxDel > lDel) { appState.deletedRecords[dKey] = maxDel; }
      if (maxDel > rDel) { remoteNeedsUpdate = true; }

      let winner = null;
      let winnerSource = 'none';
      if (lRec && rRec) {
        const lSeed = isRecordSeedEquivalent(dKey, lRec);
        const rSeed = isRecordSeedEquivalent(dKey, rRec);
        if (lSeed && !rSeed) {
          winner = rRec; winnerSource = 'remote';
        } else if (!lSeed && rSeed) {
          winner = lRec; winnerSource = 'local';
        } else {
          const lTs = Number(lRec.updatedAt) || SEED_TIMESTAMP;
          const rTs = Number(rRec.updatedAt) || SEED_TIMESTAMP;
          if (rTs > lTs) { winner = rRec; winnerSource = 'remote'; }
          else { winner = lRec; winnerSource = 'local'; }
        }
      } else if (rRec) {
        winner = rRec; winnerSource = 'remote';
      } else if (lRec) {
        winner = lRec; winnerSource = 'local';
      }

      if (winner && maxDel > (Number(winner.updatedAt) || SEED_TIMESTAMP)) {
        if (lRec) { delete appState.records[dKey]; localChanged = true; }
        if (rRec) { remoteNeedsUpdate = true; }
        return;
      }

      if (winner) {
        if (winnerSource === 'remote') {
          if (!lRec || !recordsEqual(lRec, winner)) {
            appState.records[dKey] = winner;
            delete appState.deletedRecords[dKey];
            localChanged = true;
          }
        } else {
          if (!rRec || !recordsEqual(rRec, winner)) {
            remoteNeedsUpdate = true;
          }
        }
      }
    });

    // 4. Videos metadata & deletions merge (heavy video chunks live in sibling RTDB node)
    if (!appState.videosMeta) appState.videosMeta = {};
    if (!appState.deletedVideos) appState.deletedVideos = {};
    const rVideos = remoteObj.videosMeta && typeof remoteObj.videosMeta === 'object' ? remoteObj.videosMeta : {};
    const rDelVideos = remoteObj.deletedVideos && typeof remoteObj.deletedVideos === 'object' ? remoteObj.deletedVideos : {};
    const allVids = new Set([
      ...Object.keys(appState.videosMeta),
      ...Object.keys(rVideos),
      ...Object.keys(appState.deletedVideos),
      ...Object.keys(rDelVideos)
    ]);
    let videoMetaChanged = false;
    allVids.forEach((vid) => {
      const lVm = appState.videosMeta[vid] || null;
      const rVm = rVideos[vid] && typeof rVideos[vid] === 'object' ? rVideos[vid] : null;
      const lDel = Number(appState.deletedVideos[vid]) || 0;
      const rDel = Number(rDelVideos[vid]) || 0;
      const maxDel = Math.max(lDel, rDel);
      if (maxDel > lDel) { appState.deletedVideos[vid] = maxDel; }
      if (maxDel > rDel) { remoteNeedsUpdate = true; }

      const lTs = lVm ? (Number(lVm.updatedAt || lVm.createdAt) || 0) : 0;
      const rTs = rVm ? (Number(rVm.updatedAt || rVm.createdAt) || 0) : 0;
      const maxRecTs = Math.max(lTs, rTs);

      if (maxDel > maxRecTs) {
        if (lVm) { delete appState.videosMeta[vid]; videoMetaChanged = true; localChanged = true; }
        if (localVideoMetaMap.has(vid)) { deleteLocalVideoOnly(vid); videoMetaChanged = true; localChanged = true; }
        if (rVm) { remoteNeedsUpdate = true; }
        return;
      }

      if (rVm && (!lVm || rTs > lTs)) {
        if (JSON.stringify(lVm) !== JSON.stringify(rVm)) {
          appState.videosMeta[vid] = Object.assign({}, rVm);
          delete appState.deletedVideos[vid];
          videoMetaChanged = true;
          localChanged = true;
        }
      } else if (lVm && (!rVm || lTs > rTs || JSON.stringify(lVm) !== JSON.stringify(rVm))) {
        remoteNeedsUpdate = true;
      }
    });
    if (videoMetaChanged) rebuildVideoIndex();

    // 5. Shared Google Drive folder URL merge
    const rDriveTs = Number(remoteObj.driveFolderUpdatedAt) || 0;
    const lDriveTs = Number(appState.driveFolderUpdatedAt) || 0;
    if (typeof remoteObj.driveFolderUrl === 'string' && rDriveTs > lDriveTs) {
      if (appState.driveFolderUrl !== remoteObj.driveFolderUrl) {
        appState.driveFolderUrl = remoteObj.driveFolderUrl;
        localChanged = true;
      }
      appState.driveFolderUpdatedAt = rDriveTs;
    } else if (lDriveTs > rDriveTs && appState.driveFolderUrl) {
      remoteNeedsUpdate = true;
    }

    return { localChanged, remoteNeedsUpdate };
  }

  function buildCloudPayload() {
    return {
      schemaVersion: 2,
      updatedAt: Date.now(),
      updatedBy: syncConfig.deviceId,
      records: appState.records,
      deletedRecords: appState.deletedRecords || {},
      goals: appState.goals,
      goalMeta: appState.goalMeta || {},
      courses: appState.courses,
      coursesUpdatedAt: appState.coursesUpdatedAt || SEED_TIMESTAMP,
      videosMeta: appState.videosMeta || {},
      deletedVideos: appState.deletedVideos || {},
      driveFolderUrl: appState.driveFolderUrl || '',
      driveFolderUpdatedAt: appState.driveFolderUpdatedAt || 0
    };
  }

  function formatSyncTimeJP(ts) {
    if (!ts) return '未同期';
    const d = new Date(ts);
    return `${d.getMonth() + 1}/${d.getDate()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  }

  function updateSyncStatusUI() {
    const pill = document.getElementById('btn-sync-status-pill');
    const pillText = document.getElementById('sync-hero-pill-text');
    if (pill && pillText) {
      if (!syncConfig.enabled) {
        pill.classList.add('hidden');
      } else {
        pill.classList.remove('hidden', 'syncing', 'offline', 'error');
        if (syncRuntimeState === 'connected') {
          pillText.textContent = 'リアルタイム同期中';
        } else if (syncRuntimeState === 'syncing') {
          pill.classList.add('syncing');
          pillText.textContent = '同期中...';
        } else if (syncRuntimeState === 'offline') {
          pill.classList.add('offline');
          pillText.textContent = 'オフライン（自動再開）';
        } else {
          pill.classList.add('error');
          pillText.textContent = '同期エラー';
        }
      }
    }

    const card = document.getElementById('sync-status-card');
    if (!card) return;
    const dot = document.getElementById('sync-status-dot');
    const label = document.getElementById('sync-status-label');
    const detail = document.getElementById('sync-status-detail');
    const nowBtn = document.getElementById('btn-sync-now');
    const discBtn = document.getElementById('btn-sync-disconnect');
    const shareBox = document.getElementById('sync-share-box');
    const connectBtn = document.getElementById('btn-sync-connect');
    const errBox = document.getElementById('sync-error-box');
    const pairBanner = document.getElementById('sync-pairing-banner');

    card.classList.remove('connected', 'offline', 'error');
    dot.className = 'sync-dot-lg';
    if (pairBanner) pairBanner.classList.toggle('hidden', !pendingPairingBanner);

    if (syncErrorMessage) {
      errBox.textContent = syncErrorMessage;
      errBox.classList.remove('hidden');
    } else {
      errBox.classList.add('hidden');
    }

    if (!syncConfig.enabled) {
      dot.classList.add('off');
      label.textContent = '未設定（この端末のみ保存）';
      detail.textContent = 'iPadとパパ・ママのスマホをFirebaseでつなぐと、保存した瞬間にリアルタイム反映されます。';
      nowBtn.classList.add('hidden');
      discBtn.classList.add('hidden');
      shareBox.classList.add('hidden');
      connectBtn.textContent = '☁️ 接続してリアルタイム同期をONにする';
      return;
    }

    nowBtn.classList.remove('hidden');
    discBtn.classList.remove('hidden');
    shareBox.classList.remove('hidden');
    connectBtn.textContent = '☁️ 接続先を更新して再同期する';

    if (syncRuntimeState === 'connected') {
      card.classList.add('connected');
      dot.classList.add('connected');
      label.textContent = 'リアルタイム同期中 ✓';
      detail.textContent = `最終同期：${formatSyncTimeJP(syncConfig.lastSyncedAt)}（あいことば：${syncConfig.roomCode}）`;
    } else if (syncRuntimeState === 'syncing') {
      dot.classList.add('syncing');
      label.textContent = 'クラウドと同期しています...';
      detail.textContent = '最新の練習記録を確認中です。';
    } else if (syncRuntimeState === 'offline') {
      card.classList.add('offline');
      dot.classList.add('offline');
      label.textContent = 'オフライン待機中';
      detail.textContent = 'ネットにつながると自動で最新記録を同期します（この端末への保存は完了しています）。';
    } else {
      card.classList.add('error');
      dot.classList.add('error');
      label.textContent = '同期エラー';
      detail.textContent = 'URL・ルール設定・ネットワークを確認して「今すぐ同期」をお試しください。';
    }
  }

  function renderSyncSettingsUI() {
    const urlInput = document.getElementById('input-firebase-url');
    const roomInput = document.getElementById('input-sync-room');
    if (pairingDraft) {
      urlInput.value = pairingDraft.databaseUrl;
      roomInput.value = pairingDraft.roomCode;
    } else {
      if (!urlInput.value || syncConfig.enabled) urlInput.value = syncConfig.databaseUrl || urlInput.value;
      if (!roomInput.value || syncConfig.enabled) roomInput.value = syncConfig.roomCode || roomInput.value;
    }
    updateSyncStatusUI();
  }

  function explainFirebaseHttpError(status) {
    if (status === 401 || status === 403) {
      return 'アクセスが拒否されました（HTTP ' + status + '）。Firebase Console の「Realtime Database ＞ ルール」タブに下のセキュリティルールを貼り付けて「公開」を押してください。';
    }
    if (status === 404) {
      return 'データベースURLが見つかりません（HTTP 404）。Realtime Database のURL（https://〜.firebasedatabase.app）をもう一度確認してください。';
    }
    return `クラウド通信エラー（HTTP ${status}）。時間をおいて再度お試しください。`;
  }

  async function syncWithCloud(opts) {
    const options = Object.assign({ reason: 'manual', pushLocal: false, notifyOnRemoteChange: false }, opts);
    if (!syncConfig.enabled || !syncConfig.databaseUrl || !syncConfig.roomCode) return false;
    if (syncInFlight) {
      syncQueuedOpts = {
        reason: options.reason,
        pushLocal: Boolean((syncQueuedOpts && syncQueuedOpts.pushLocal) || options.pushLocal),
        notifyOnRemoteChange: Boolean((syncQueuedOpts && syncQueuedOpts.notifyOnRemoteChange) || options.notifyOnRemoteChange)
      };
      return syncInFlight;
    }

    syncInFlight = (async () => {
      syncRuntimeState = 'syncing';
      syncErrorMessage = '';
      updateSyncStatusUI();
      try {
        const endpoint = await getRoomEndpointUrl(syncConfig.databaseUrl, syncConfig.roomCode);
        const getRes = await fetch(endpoint, { method: 'GET', cache: 'no-store' });
        if (!getRes.ok) {
          throw new Error(explainFirebaseHttpError(getRes.status));
        }
        const remoteObj = await getRes.json();
        const { localChanged, remoteNeedsUpdate } = mergeCloudSnapshot(remoteObj);

        if (localChanged) {
          saveState(appState, { skipCloud: true });
          renderMenuGuide();
          renderAll();
          if (document.getElementById('settings-modal').classList.contains('open') && settingsSubtab === 'json') {
            renderSettingsModal();
          }
          if (options.notifyOnRemoteChange) {
            showToast('☁️ ほかの端末の最新きろくを反映したよ！', false);
          }
        }

        if (options.pushLocal || remoteNeedsUpdate || syncConfig.pendingPush || !remoteObj) {
          const putRes = await fetch(endpoint, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(buildCloudPayload())
          });
          if (!putRes.ok) {
            throw new Error(explainFirebaseHttpError(putRes.status));
          }
          syncConfig.pendingPush = false;
        }

        syncConfig.lastSyncedAt = Date.now();
        saveSyncConfig();
        syncRuntimeState = 'connected';
        syncErrorMessage = '';
        updateSyncStatusUI();
        return true;
      } catch (err) {
        if (options.pushLocal) syncConfig.pendingPush = true;
        saveSyncConfig();
        if (navigator.onLine === false) {
          syncRuntimeState = 'offline';
          syncErrorMessage = '';
        } else {
          syncRuntimeState = 'error';
          syncErrorMessage = err && err.message ? err.message : 'Firebaseに接続できませんでした。';
        }
        updateSyncStatusUI();
        return false;
      } finally {
        syncInFlight = null;
        if (syncQueuedOpts) {
          const next = syncQueuedOpts;
          syncQueuedOpts = null;
          setTimeout(() => { syncWithCloud(next); }, 80);
        }
      }
    })();

    return syncInFlight;
  }

  function stopRealtimeStream() {
    if (syncReconnectTimer) { clearTimeout(syncReconnectTimer); syncReconnectTimer = null; }
    if (syncEventSource) {
      try { syncEventSource.close(); } catch (_) {}
      syncEventSource = null;
    }
  }

  async function startRealtimeStream() {
    stopRealtimeStream();
    if (!syncConfig.enabled || !syncConfig.databaseUrl || !syncConfig.roomCode) return;
    if (typeof window.EventSource === 'undefined') return;

    const endpoint = await getRoomEndpointUrl(syncConfig.databaseUrl, syncConfig.roomCode);
    try {
      const es = new window.EventSource(endpoint);
      syncEventSource = es;

      es.addEventListener('open', () => {
        syncReconnectDelay = 3000;
        if (syncRuntimeState !== 'syncing') {
          syncRuntimeState = 'connected';
          updateSyncStatusUI();
        }
      });

      es.addEventListener('put', (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (!msg || typeof msg !== 'object') return;
          syncRuntimeState = 'connected';
          syncErrorMessage = '';
          if (msg.path === '/') {
            if (!msg.data || typeof msg.data !== 'object') return;
            syncConfig.lastSyncedAt = Date.now();
            saveSyncConfig();
            if (msg.data.updatedBy === syncConfig.deviceId) {
              updateSyncStatusUI();
              return;
            }
            const { localChanged } = mergeCloudSnapshot(msg.data);
            if (localChanged) {
              saveState(appState, { skipCloud: true });
              renderMenuGuide();
              renderAll();
              if (document.getElementById('settings-modal').classList.contains('open') && settingsSubtab === 'json') {
                renderSettingsModal();
              }
              showToast('☁️ ほかの端末の最新きろくを反映したよ！', false);
            }
            updateSyncStatusUI();
          } else {
            syncWithCloud({ reason: 'sse_subpath', pushLocal: false, notifyOnRemoteChange: true });
          }
        } catch (_) {}
      });

      es.addEventListener('patch', () => {
        syncWithCloud({ reason: 'sse_patch', pushLocal: false, notifyOnRemoteChange: true });
      });

      es.addEventListener('cancel', () => {
        syncRuntimeState = 'error';
        syncErrorMessage = explainFirebaseHttpError(401);
        updateSyncStatusUI();
        stopRealtimeStream();
      });

      es.onerror = () => {
        stopRealtimeStream();
        if (!syncConfig.enabled) return;
        if (navigator.onLine === false) {
          syncRuntimeState = 'offline';
          updateSyncStatusUI();
          return;
        }
        const delay = syncReconnectDelay;
        syncReconnectDelay = Math.min(20000, syncReconnectDelay * 2);
        syncReconnectTimer = setTimeout(() => { startRealtimeStream(); }, delay);
      };
    } catch (_) {}
  }

  function scheduleCloudPush() {
    if (!syncConfig.enabled) return;
    syncConfig.pendingPush = true;
    saveSyncConfig();
    clearTimeout(syncPushDebounceTimer);
    syncPushDebounceTimer = setTimeout(() => {
      syncWithCloud({ reason: 'local_save', pushLocal: true, notifyOnRemoteChange: false });
    }, 250);
  }

  onLocalStateSavedHook = scheduleCloudPush;

  function encodeBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeBase64Url(b64) {
    const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
    const pad = norm + '='.repeat((4 - (norm.length % 4)) % 4);
    const bin = atob(pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function buildPairingUrl() {
    if (!syncConfig.databaseUrl || !syncConfig.roomCode) return '';
    const payload = encodeBase64Url(JSON.stringify({ u: syncConfig.databaseUrl, r: syncConfig.roomCode }));
    return `${window.location.origin}${window.location.pathname}#sync=${payload}`;
  }

  function checkPairingHash() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#sync=')) return false;
    try {
      const parsed = JSON.parse(decodeBase64Url(hash.slice(6)));
      const dbUrl = normalizeFirebaseDbUrl(parsed && parsed.u);
      const roomCode = String((parsed && parsed.r) || '').trim();
      if (dbUrl && roomCode.length >= 4) {
        pairingDraft = { databaseUrl: dbUrl, roomCode };
        pendingPairingBanner = true;
        try { window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`); } catch (_) {}
        settingsSubtab = 'sync';
        openSettings();
        return true;
      }
    } catch (_) {}
    return false;
  }

  window.addEventListener('hashchange', () => { checkPairingHash(); });

  // Sync UI Event Listeners
  document.getElementById('btn-sync-status-pill').addEventListener('click', () => {
    settingsSubtab = 'sync';
    openSettings();
  });

  document.getElementById('btn-gen-room-code').addEventListener('click', () => {
    const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
    let rand = '';
    try {
      const buf = new Uint8Array(8);
      window.crypto.getRandomValues(buf);
      rand = Array.from(buf, (b) => chars[b % chars.length]).join('');
    } catch (_) {
      rand = Math.random().toString(36).slice(2, 10);
    }
    document.getElementById('input-sync-room').value = `aoi-${rand}`;
  });

  document.getElementById('btn-sync-connect').addEventListener('click', async () => {
    const rawUrl = document.getElementById('input-firebase-url').value;
    const roomCode = document.getElementById('input-sync-room').value.trim();
    const dbUrl = normalizeFirebaseDbUrl(rawUrl);

    if (!dbUrl) {
      syncErrorMessage = 'Firebase Realtime Database のURL（https://〜.firebasedatabase.app）を正しく入力してください。';
      updateSyncStatusUI();
      return;
    }
    if (roomCode.length < 4) {
      syncErrorMessage = '家族のあいことばは4文字以上で入力してください（例：aoi-soccer-2026）。';
      updateSyncStatusUI();
      return;
    }

    document.getElementById('input-firebase-url').value = dbUrl;
    syncConfig.databaseUrl = dbUrl;
    syncConfig.roomCode = roomCode;
    syncConfig.enabled = true;
    syncConfig.pendingPush = true;
    syncConfig.userDisabled = false;
    saveSyncConfig();

    const ok = await syncWithCloud({ reason: 'connect', pushLocal: true, notifyOnRemoteChange: false });
    if (ok) {
      pendingPairingBanner = false;
      pairingDraft = null;
      await startRealtimeStream();
      updateSyncStatusUI();
      showToast('☁️ Firebaseリアルタイム同期をONにしたよ！', false);
    }
  });

  document.getElementById('btn-sync-now').addEventListener('click', async () => {
    const ok = await syncWithCloud({ reason: 'manual', pushLocal: true, notifyOnRemoteChange: true });
    if (ok) {
      if (!syncEventSource) await startRealtimeStream();
      showToast('☁️ 最新の状態に同期したよ！', false);
    }
  });

  document.getElementById('btn-sync-disconnect').addEventListener('click', () => {
    stopRealtimeStream();
    syncConfig.enabled = false;
    syncConfig.pendingPush = false;
    syncConfig.userDisabled = true;
    saveSyncConfig();
    syncRuntimeState = 'off';
    syncErrorMessage = '';
    pendingPairingBanner = false;
    pairingDraft = null;
    updateSyncStatusUI();
    showToast('クラウド同期を解除しました（端末の記録はそのままです）', false);
  });

  document.getElementById('btn-copy-pairing-link').addEventListener('click', async () => {
    const link = buildPairingUrl();
    if (!link) return;
    const ok = await copyText(link);
    showToast(ok ? '🔗 ペアリングリンクをコピーしたよ！iPadへ送って開いてね' : 'コピーできませんでした', false);
  });

  document.getElementById('btn-share-pairing-link').addEventListener('click', async () => {
    const link = buildPairingUrl();
    if (!link) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'あおいくん サッカー自主練ノート 同期リンク',
          text: 'このリンクを開いて「接続してリアルタイム同期をONにする」を押すと、iPadとスマホで自動同期できます！',
          url: link
        });
        return;
      } catch (_) {}
    }
    const ok = await copyText(link);
    showToast(ok ? '🔗 ペアリングリンクをコピーしたよ！LINE等で送ってね' : 'コピーできませんでした', false);
  });

  document.getElementById('btn-copy-firebase-rules').addEventListener('click', async () => {
    const txt = document.getElementById('firebase-rules-code').textContent;
    const ok = await copyText(txt);
    showToast(ok ? '📋 セキュリティルールをコピーしたよ！' : 'コピーできませんでした', false);
  });

  // ==================== CLOUD VIDEO CHUNK SYNC (FIREBASE RTDB SIBLING NODE) ====================
  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    const parts = [];
    const sliceLen = 0x8000;
    for (let i = 0; i < bytes.length; i += sliceLen) {
      parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + sliceLen)));
    }
    return btoa(parts.join(''));
  }

  function base64ToUint8Array(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function getVideoCloudBaseUrl(videoId) {
    const key = await computeRoomKey(syncConfig.roomCode);
    const safeVid = String(videoId).replace(/[^a-zA-Z0-9_-]/g, '_');
    return `${syncConfig.databaseUrl}/aoi_rooms/${key}_v_${safeVid}`;
  }

  async function putJsonWithRetry(url, payload) {
    const body = JSON.stringify(payload);
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body
        });
        if (res.ok) return true;
        if (res.status === 401 || res.status === 403) throw new Error(explainFirebaseHttpError(res.status));
        if (attempt === 1) throw new Error(`HTTP ${res.status}`);
      } catch (err) {
        if (attempt === 1) throw err;
        await new Promise((r) => setTimeout(r, 700));
      }
    }
    return false;
  }

  async function uploadVideoToCloud(fullRecord, opts) {
    const options = Object.assign({ notifySuccess: false }, opts);
    if (!syncConfig.enabled || !syncConfig.databaseUrl || !syncConfig.roomCode) return false;
    if (!fullRecord || !fullRecord.id || !fullRecord.blob) return false;
    if ((fullRecord.size || fullRecord.blob.size || 0) > VIDEO_CLOUD_MAX_BYTES) return false;
    const vid = fullRecord.id;
    if (videoUploadInFlight.has(vid)) return false;

    videoUploadInFlight.add(vid);
    videoUploadProgress[vid] = 1;
    rebuildVideoIndex();
    if (activeTab === 'videos') renderVideoLibrary();

    try {
      const baseUrl = await getVideoCloudBaseUrl(vid);
      const buf = await fullRecord.blob.arrayBuffer();
      const totalBytes = buf.byteLength;
      const chunkCount = Math.max(1, Math.ceil(totalBytes / VIDEO_CHUNK_BYTES));

      for (let i = 0; i < chunkCount; i++) {
        const start = i * VIDEO_CHUNK_BYTES;
        const end = Math.min(totalBytes, start + VIDEO_CHUNK_BYTES);
        const b64 = arrayBufferToBase64(buf.slice(start, end));
        await putJsonWithRetry(`${baseUrl}/c/${i}.json`, b64);
        videoUploadProgress[vid] = Math.max(1, Math.round(((i + 1) / chunkCount) * 95));
        rebuildVideoIndex();
        if (activeTab === 'videos') renderVideoLibrary();
      }

      await putJsonWithRetry(`${baseUrl}/meta.json`, {
        id: vid,
        chunkCount,
        mimeType: fullRecord.mimeType || fullRecord.blob.type || 'video/mp4',
        fileName: fullRecord.fileName || `${vid}.mp4`,
        size: totalBytes,
        createdAt: fullRecord.createdAt || Date.now()
      });

      if (!appState.videosMeta) appState.videosMeta = {};
      if (appState.deletedVideos) delete appState.deletedVideos[vid];
      appState.videosMeta[vid] = Object.assign({}, stripBlob(fullRecord), {
        size: totalBytes,
        cloudSynced: true,
        chunkCount,
        updatedAt: Date.now()
      });
      videoUploadProgress[vid] = 100;
      videoUploadInFlight.delete(vid);
      rebuildVideoIndex();
      saveState(appState);
      renderAll();
      if (options.notifySuccess) {
        showToast(`☁️ 「${fullRecord.menuName}」をクラウド同期したよ！ほかの端末からも見られるよ！`, false);
      }
      return true;
    } catch (err) {
      videoUploadInFlight.delete(vid);
      delete videoUploadProgress[vid];
      rebuildVideoIndex();
      if (activeTab === 'videos') renderVideoLibrary();
      if (options.notifySuccess) {
        showToast('⚠️ 動画のクラウド同期に失敗しました（あとで「☁️ 同期」で再試行できます）', false);
      }
      return false;
    }
  }

  async function downloadVideoFromCloud(videoId, onProgress) {
    if (!syncConfig.enabled || !syncConfig.databaseUrl || !syncConfig.roomCode) return null;
    const baseUrl = await getVideoCloudBaseUrl(videoId);
    const metaRes = await fetch(`${baseUrl}/meta.json`, { method: 'GET', cache: 'no-store' });
    if (!metaRes.ok) throw new Error(explainFirebaseHttpError(metaRes.status));
    const meta = await metaRes.json();
    if (!meta || !meta.chunkCount) return null;

    const chunkCount = Number(meta.chunkCount);
    const parts = new Array(chunkCount);
    let doneCount = 0;

    // Fetch 3 chunks concurrently for snappy mobile playback
    const batchSize = 3;
    for (let start = 0; start < chunkCount; start += batchSize) {
      const batch = [];
      for (let idx = start; idx < Math.min(chunkCount, start + batchSize); idx++) {
        batch.push((async (i) => {
          const r = await fetch(`${baseUrl}/c/${i}.json`, { method: 'GET', cache: 'no-store' });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          const b64 = await r.json();
          if (typeof b64 !== 'string') throw new Error('動画データが破損しています');
          parts[i] = base64ToUint8Array(b64);
          doneCount++;
          if (typeof onProgress === 'function') {
            onProgress(Math.round((doneCount / chunkCount) * 100));
          }
        })(idx));
      }
      await Promise.all(batch);
    }

    const blob = new Blob(parts, { type: meta.mimeType || 'video/mp4' });
    const vm = (appState.videosMeta && appState.videosMeta[videoId]) || videoIndex.find((v) => v.id === videoId) || {};
    const fullRec = Object.assign({}, stripBlob(vm), {
      id: videoId,
      mimeType: meta.mimeType || vm.mimeType || 'video/mp4',
      fileName: meta.fileName || vm.fileName || `${videoId}.mp4`,
      size: blob.size,
      blob
    });
    await putVideoRecord(fullRec);
    return fullRec;
  }

  async function deleteVideoFromCloud(videoId) {
    if (!syncConfig.enabled || !syncConfig.databaseUrl || !syncConfig.roomCode) return;
    try {
      const baseUrl = await getVideoCloudBaseUrl(videoId);
      await fetch(`${baseUrl}.json`, { method: 'DELETE' });
    } catch (_) {}
  }

  let pendingVideoSyncRunning = false;
  async function syncPendingLocalVideos() {
    if (pendingVideoSyncRunning || !syncConfig.enabled) return;
    pendingVideoSyncRunning = true;
    try {
      rebuildVideoIndex();
      const pending = videoIndex.filter((v) => v.hasLocalBlob && !v.cloudSynced && (v.size || 0) <= VIDEO_CLOUD_MAX_BYTES && !videoUploadInFlight.has(v.id));
      for (const item of pending) {
        if (!syncConfig.enabled) break;
        const full = await getVideoFull(item.id);
        if (full && full.blob) {
          await uploadVideoToCloud(full, { notifySuccess: false });
        }
      }
    } finally {
      pendingVideoSyncRunning = false;
    }
  }

  window.addEventListener('online', () => {
    if (!syncConfig.enabled) return;
    syncWithCloud({ reason: 'online', pushLocal: true, notifyOnRemoteChange: true }).then((ok) => {
      if (ok) {
        if (!syncEventSource) startRealtimeStream();
        syncPendingLocalVideos();
      }
    });
  });

  window.addEventListener('offline', () => {
    if (!syncConfig.enabled) return;
    stopRealtimeStream();
    syncRuntimeState = 'offline';
    updateSyncStatusUI();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !syncConfig.enabled) return;
    const now = Date.now();
    if (now - lastResumeSyncMs < 3000) return;
    lastResumeSyncMs = now;
    syncWithCloud({ reason: 'resume', pushLocal: syncConfig.pendingPush, notifyOnRemoteChange: true }).then((ok) => {
      if (ok && !syncEventSource) startRealtimeStream();
    });
  });

  // Boot
  (async function init() {
    initHistoryAnchor();
    renderMenuGuide();
    await loadVideoIndex();
    renderAll();
    updateSyncStatusUI();

    const openedPairing = checkPairingHash();
    if (!openedPairing && syncConfig.enabled) {
      const ok = await syncWithCloud({ reason: 'boot', pushLocal: syncConfig.pendingPush, notifyOnRemoteChange: false });
      if (ok) {
        startRealtimeStream();
        syncPendingLocalVideos();
      }
    }
  })();
})();
