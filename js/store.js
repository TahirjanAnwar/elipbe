// Everything the app remembers. Profiles and progress live in localStorage; voice recordings
// live in IndexedDB. Both stay on this device and survive app updates.

const KEY = 'elipbe.v1';

function guessLang() {
  const l = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return ['en', 'nl', 'tr', 'ar', 'ug'].includes(l) ? l : 'en';
}
const defaults = () => ({ profiles: [], settings: { lang: guessLang(), sfx: true } });

let state = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.profiles)) return { ...defaults(), ...s, settings: { ...defaults().settings, ...s.settings } };
  } catch { /* first start or broken data: start fresh */ }
  return defaults();
}
export const S = () => state;
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full: keep going */ }
}

// ---------- profiles ----------
export const isBig = p => (p.age || 0) >= 9;

export function addProfile({ name, avatar, age }) {
  const p = {
    id: 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name, avatar, age, latin: age >= 9,
    stars: 0, week: { id: weekId(), stars: 0 }, day: { last: '', n: 0 },
    letters: {}, stats: {}, read: {}, readDone: {}, starred: [], best: {},
  };
  state.profiles.push(p);
  save();
  return p;
}
export const profile = id => state.profiles.find(p => p.id === id);
export function removeProfile(id) {
  state.profiles = state.profiles.filter(p => p.id !== id);
  save();
}
export function resetProfile(p) {
  Object.assign(p, { stars: 0, week: { id: weekId(), stars: 0 }, day: { last: '', n: 0 }, letters: {}, stats: {}, read: {}, readDone: {}, starred: [], best: {} });
  save();
}

// ---------- stars, weeks and streaks ----------
export function weekId(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear();
  const w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return `${y}-W${w}`;
}
const today = () => new Date().toISOString().slice(0, 10);

export function weekStars(p) {
  return p.week && p.week.id === weekId() ? p.week.stars : 0;
}
export function addStars(p, n) {
  if (!n) return;
  p.stars += n;
  if (!p.week || p.week.id !== weekId()) p.week = { id: weekId(), stars: 0 };
  p.week.stars += n;
  touchDay(p);
  save();
}
export function touchDay(p) {
  const d = today();
  if (p.day.last === d) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  p.day = { last: d, n: p.day.last === y ? p.day.n + 1 : 1 };
  save();
}
export const streak = p => {
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  return (p.day.last === today() || p.day.last === y) ? p.day.n : 0;
};

// ---------- what a child knows ----------
export const learnedIds = p => Object.keys(p.letters).filter(id => p.letters[id]);
export function markLearned(p, id) {
  const first = !p.letters[id];
  p.letters[id] = true;
  save();
  return first;
}
// Right and wrong answers per item ("L:b" for letters, "W:ئالما" for words, "S:نا" for syllables).
export function stat(p, key, ok) {
  const s = p.stats[key] || (p.stats[key] = { ok: 0, bad: 0 });
  if (ok) s.ok++; else s.bad++;
  s.t = Date.now();
  save();
}
export function weight(p, key) {
  const s = p.stats[key];
  if (!s) return 1.5;
  return Math.min(6, Math.max(0.4, 1 + s.bad * 1.5 - s.ok * 0.25));
}

// ---------- voice recordings (IndexedDB) ----------
const DB = 'elipbe', STORE = 'voices';
let dbp = null;
function db() {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  return dbp;
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(req && req.result);
    t.onerror = () => reject(t.error);
  });
}
export const voiceGet = key => tx('readonly', s => s.get(key));
export const voicePut = (key, blob) => tx('readwrite', s => s.put(blob, key));
export const voiceDel = key => tx('readwrite', s => s.delete(key));
export const voiceKeys = () => tx('readonly', s => s.getAllKeys());
