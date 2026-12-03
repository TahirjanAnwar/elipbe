// Offline use and updates. A service worker (sw.js) keeps a copy of the whole app on the device.
// The update button asks the internet for version.json; when it is newer, the new version is
// downloaded and the app restarts with it. Children's progress and recordings are kept.
import { VERSION } from './version.js';
import { t } from './i18n.js';
import { h, icon, toast, confirmBox } from './ui.js';

let reg = null;
let wantReload = false;
let latest = null;      // a newer version that is waiting
let deferredInstall = null;
const listeners = new Set();
const notify = () => listeners.forEach(f => f());

export function newer(a, b) {
  const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return d > 0;
  }
  return false;
}

export async function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  try {
    reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
  } catch { return; }
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (wantReload) { wantReload = false; location.reload(); }
    notify();
  });
  // The browser also looks for a new version by itself; tell the parent when one is ready.
  const seen = sw => sw && sw.addEventListener('statechange', () => {
    if (sw.state === 'installed' && navigator.serviceWorker.controller) { latest = latest || 'new'; notify(); }
  });
  reg.addEventListener('updatefound', () => seen(reg.installing));
  if (reg.waiting && navigator.serviceWorker.controller) { latest = latest || 'new'; notify(); }
}

export const offlineReady = () => !!(navigator.serviceWorker && navigator.serviceWorker.controller);

export async function checkForUpdate() {
  if (navigator.onLine === false) return { state: 'offline' };
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return { state: 'error' };
    const { version } = await r.json();
    if (newer(version, VERSION)) { latest = version; notify(); return { state: 'available', version }; }
    return { state: 'current', version };
  } catch {
    return { state: 'offline' };
  }
}
// A quiet check when the app starts.
export function autoCheck() {
  if (navigator.onLine !== false) setTimeout(() => checkForUpdate().catch(() => {}), 2500);
}

// Up to 3 minutes: the first update with the built-in voice downloads about 3.5 MB.
function waitInstalled(sw, ms = 180000) {
  return new Promise((resolve, reject) => {
    const ok = () => ['installed', 'activating', 'activated'].includes(sw.state);
    if (ok()) return resolve();
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    sw.addEventListener('statechange', () => {
      if (ok()) { clearTimeout(timer); resolve(); }
      else if (sw.state === 'redundant') { clearTimeout(timer); reject(new Error('failed')); }
    });
  });
}

export async function applyUpdate() {
  if (!reg) { location.reload(); return; }
  wantReload = true;
  await reg.update();
  const sw = reg.installing || reg.waiting;
  if (!sw) {
    if (!navigator.serviceWorker.controller) { location.reload(); return; }
    throw new Error('no new worker');
  }
  await waitInstalled(sw);
  if (reg.waiting) reg.waiting.postMessage('skipWaiting');
  else { location.reload(); return; }
  setTimeout(() => location.reload(), 10000);
}

async function runUpdate() {
  toast(t('updating'), 60000);
  try { await applyUpdate(); } catch { wantReload = false; toast(t('updateFailed')); }
}

// The update button: check, then ask before updating.
export function updateButton({ small = false } = {}) {
  const label = h('span', {}, t('checkUpdate'));
  const btn = h('button', { class: small ? 'linkbtn' : 'btn ghost' }, icon('refresh'), ' ', label);
  btn.addEventListener('click', async () => {
    if (btn.disabled) return;
    btn.disabled = true;
    btn.classList.add('spin');
    label.textContent = t('checking');
    const r = await checkForUpdate();
    btn.disabled = false;
    btn.classList.remove('spin');
    label.textContent = t('checkUpdate');
    if (r.state === 'offline') return toast(t('noInternet'));
    if (r.state === 'error') return toast(t('updateFailed'));
    if (r.state === 'current') return toast(t('upToDate') + ` (${VERSION})`);
    if (await confirmBox(`${t('updateReady')} (${VERSION} → ${r.version})`, t('updateNow'), false)) runUpdate();
  });
  return btn;
}

// A banner that appears when a newer version is waiting.
export function updateBanner() {
  const el = h('div', { class: 'banner', hidden: true });
  const paint = () => {
    if (!el.isConnected && el.dataset.on) { listeners.delete(paint); return; }
    el.dataset.on = '1';
    el.hidden = !latest;
    if (!latest) return;
    el.replaceChildren(
      h('span', {}, '✨ ', t('updateReady'), latest !== 'new' ? ` (${latest})` : ''),
      h('button', { class: 'btn small', onclick: runUpdate }, t('updateNow')));
  };
  listeners.add(paint);
  paint();
  return el;
}

// Online / offline, and whether the app is ready to work without internet.
export function netStatus() {
  const el = h('div', { class: 'net' });
  const paint = () => {
    if (!el.isConnected && el.dataset.on) {
      window.removeEventListener('online', paint);
      window.removeEventListener('offline', paint);
      listeners.delete(paint);
      return;
    }
    el.dataset.on = '1';
    const on = navigator.onLine !== false;
    el.replaceChildren(
      h('span', { class: 'dot ' + (on ? 'on' : 'off') }),
      h('span', {}, on ? t('online') : t('offline')),
      h('small', { class: 'muted' }, ' · ', offlineReady() ? '✓ ' + t('worksOffline') : t('notOfflineYet')));
  };
  window.addEventListener('online', paint);
  window.addEventListener('offline', paint);
  listeners.add(paint);
  paint();
  return el;
}

// "Install app" (Android and desktop Chrome/Edge offer this; on iPhone use Share → Add to Home Screen).
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; notify(); });
window.addEventListener('appinstalled', () => { deferredInstall = null; notify(); });
export function installButton() {
  const btn = h('button', { class: 'btn ghost', hidden: true }, icon('download'), ' ', t('install'));
  const paint = () => {
    if (!btn.isConnected && btn.dataset.on) { listeners.delete(paint); return; }
    btn.dataset.on = '1';
    btn.hidden = !deferredInstall;
  };
  btn.addEventListener('click', async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    try { await deferredInstall.userChoice; } catch { /* closed */ }
    deferredInstall = null;
    notify();
  });
  listeners.add(paint);
  paint();
  return btn;
}
