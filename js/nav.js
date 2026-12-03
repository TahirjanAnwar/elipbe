// Moving between screens. Uses the browser history, so the phone's back button works too.
import { stopVoice } from './sound.js';

const screens = {};
let cleanup = null;

export function register(name, fn) { screens[name] = fn; }

export function show(name, params = {}) {
  if (cleanup) { try { cleanup(); } catch { /* ignore */ } cleanup = null; }
  stopVoice();
  document.querySelectorAll('.modal-back').forEach(m => m.remove());
  const root = document.getElementById('app');
  root.innerHTML = '';
  root.dataset.screen = name;
  window.scrollTo(0, 0);
  const fn = screens[name] || screens.profiles;
  const r = fn(root, params);
  if (typeof r === 'function') cleanup = r;
}

export function go(name, params = {}, { replace = false } = {}) {
  history[replace ? 'replaceState' : 'pushState']({ name, params }, '');
  show(name, params);
}
export const back = () => history.back();

export function rerender() {
  const st = history.state;
  show(st ? st.name : 'profiles', st ? st.params : {});
}

window.addEventListener('popstate', e => {
  const st = e.state;
  show(st && screens[st.name] ? st.name : 'profiles', st ? st.params : {});
});
