// Join & read: the step-by-step reading method of tuprak100's "Heriplerni Qoshup Oqush" cards
// (vowel + letter, letter + vowel, short words, longer words, sentences), made from the letters a child knows.
import { register, go, back } from './nav.js';
import { t, meaning } from './i18n.js';
import { profile, isBig, addStars, save } from './store.js';
import { BY_CH, ORDER, WORDS, WORD, SENTENCES, VOWEL_ORDER, CONSONANT_ORDER } from './data.js';
import { syllables, isOpen, lettersOf, latin, colorVowels, colorSyllables, colorSentence, HAMZA } from './uy.js';
import { h, icon, topbar, celebrate, toast, dual } from './ui.js';
import { play, playVoice } from './sound.js';
import { practiceLetters, charsOf, wordKey, sylKey, pic } from './learn.js';

export const sentKey = s => 'T:' + s.u;

// How far into the teaching order a word is: words made of early letters come first.
const rank = u => Math.max(0, ...[...lettersOf(u)].map(c => ORDER.indexOf(BY_CH[c] ? BY_CH[c].id : '')));
const byRank = list => [...list].sort((a, b) => rank(a.u) - rank(b.u) || [...a.u].length - [...b.u].length);
const knows = known => u => [...lettersOf(u)].every(c => known.has(c));

function syl(known, type) {
  const vs = VOWEL_ORDER.filter(v => known.has(v));
  const cs = CONSONANT_ORDER.filter(c => known.has(c));
  const out = [];
  for (const c of cs) for (const v of vs) {
    const u = type === 'cv' ? c + v : HAMZA + v + c;
    out.push({ kind: 'syl', u, key: sylKey(u) });
  }
  return out;
}
function words(known, test) {
  return byRank(WORDS.filter(w => knows(known)(w.u) && test(syllables(w.u)))).map(w => ({ kind: 'word', u: w.u, w, key: wordKey(w) }));
}

export const LEVELS = [
  { n: 1, sub: 'lvl1', ex: 'ئان', items: k => syl(k, 'vc') },
  { n: 2, sub: 'lvl2', ex: 'نا', items: k => syl(k, 'cv') },
  { n: 3, sub: 'lvl3', ex: 'نان', items: k => words(k, s => s.length === 1) },
  { n: 4, sub: 'lvl4', ex: 'ئانا', items: k => words(k, s => s.length === 2 && s.every(isOpen)) },
  { n: 5, sub: 'lvl5', ex: 'ئالما', items: k => words(k, s => s.length === 2 && !s.every(isOpen)) },
  { n: 6, sub: 'lvl6', ex: 'كېپىنەك', items: k => words(k, s => s.length >= 3) },
  { n: 7, sub: 'sentences', ex: '', items: k => byRank(SENTENCES.filter(s => knows(k)(s.u))).map(s => ({ kind: 'sent', u: s.u, w: s, key: sentKey(s) })) },
];
const known = p => charsOf(practiceLetters(p));
const pageSize = (p, lv) => (lv === 7 ? (isBig(p) ? 3 : 2) : isBig(p) ? 6 : 4);

// Turns a saved key back into a card ("S:نا", "W:ئالما", "T:…").
function fromKey(key) {
  const u = key.slice(2);
  if (key.startsWith('S:')) return { kind: 'syl', u, key };
  if (key.startsWith('W:') && WORD[u]) return { kind: 'word', u, w: WORD[u], key };
  const s = SENTENCES.find(x => x.u === u);
  return s ? { kind: 'sent', u, w: s, key } : null;
}

// One reading card: read it, tap to check (picture, Latin, meaning and the parent's voice).
export function readCard(p, it, onSeen) {
  const html = it.kind === 'sent' ? colorSentence(it.u) : it.kind === 'syl' ? colorVowels(it.u) : colorSyllables(it.u);
  const card = h('div', { class: 'rcard ' + it.kind, role: 'button', tabindex: '0' });
  const starred = () => p.starred.includes(it.key);
  const starBtn = h('button', { class: 'star-btn', 'aria-label': t('practiceList') });
  const paintStar = () => { starBtn.classList.toggle('on', starred()); starBtn.replaceChildren(icon(starred() ? 'starFill' : 'star')); };
  paintStar();
  starBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (starred()) p.starred = p.starred.filter(k => k !== it.key); else p.starred.push(it.key);
    save();
    paintStar();
    play('tap');
  });
  const info = h('div', { class: 'rinfo' });
  card.append(starBtn, h('div', { class: 'ug rtext', dir: 'rtl', html }), info);
  let open = false;
  const reveal = () => {
    playVoice(it.key);
    if (open) return;
    open = true;
    card.classList.add('open');
    if (it.w && it.w.e) info.append(h('span', { class: 'rpic', html: pic(it.w) }));
    info.append(h('span', { class: 'lat' }, latin(it.u)));
    const m = meaning(it.w);
    if (m) info.append(h('small', { class: 'muted' }, m));
    play('tap');
    onSeen && onSeen();
  };
  card.addEventListener('click', reveal);
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });
  return card;
}

register('read', (root, { pid }) => {
  const p = profile(pid);
  if (!p) return go('profiles', {}, { replace: true });
  const k = known(p);
  root.append(topbar({ title: dual('قوشۇپ ئوقۇش', 'read'), onBack: back }));
  root.append(h('p', { class: 'muted center' }, t('readHint')));
  const list = h('div', { class: 'levels' });
  for (const L of LEVELS) {
    const items = L.items(k);
    const pages = Math.ceil(items.length / pageSize(p, L.n));
    const done = Math.min((p.readDone[L.n] || []).length, pages);
    const locked = !items.length;
    list.append(h('button', {
      class: 'level' + (locked ? ' locked' : '') + (pages && done >= pages ? ' complete' : ''),
      onclick: () => (locked ? toast(t('learnMore')) : go('readLevel', { pid, lv: L.n })),
    },
      h('span', { class: 'lv-n' }, String(L.n)),
      h('span', { class: 'lv-text' }, h('b', {}, t('level', { n: L.n })), h('small', {}, t(L.sub))),
      L.ex ? h('span', { class: 'ug lv-ex', dir: 'rtl', html: colorVowels(L.ex) }) : h('span', { class: 'lv-ex' }, '📖'),
      h('span', { class: 'lv-prog' }, locked ? '🔒' : pages && done >= pages ? '🏆' : `${done}/${pages}`)));
  }
  list.append(h('button', { class: 'level starred', onclick: () => go('readLevel', { pid, lv: 'star' }) },
    h('span', { class: 'lv-n' }, '⭐'),
    h('span', { class: 'lv-text' }, h('b', {}, t('practiceList')), h('small', {}, String(p.starred.length)))));
  root.append(list);
});

register('readLevel', (root, { pid, lv }) => {
  const p = profile(pid);
  const L = LEVELS.find(x => x.n === lv);
  if (!p || (!L && lv !== 'star')) return go('profiles', {}, { replace: true });
  const star = lv === 'star';
  const items = star ? p.starred.map(fromKey).filter(Boolean) : L.items(known(p));
  const per = star ? 8 : pageSize(p, lv);
  const pages = Math.max(1, Math.ceil(items.length / per));
  let page = star ? 0 : Math.min(p.read[lv] || 0, pages - 1);
  const title = star ? t('practiceList') : `${t('level', { n: lv })} · ${t(L.sub)}`;
  const count = h('span', { class: 'pill' });
  root.append(topbar({ title, onBack: back, right: count }));
  const body = h('div', { class: 'read-body' });
  root.append(body);

  function render() {
    if (!star) { p.read[lv] = page; save(); }
    count.textContent = `${page + 1} / ${pages}`;
    body.innerHTML = '';
    const slice = items.slice(page * per, page * per + per);
    if (!slice.length) {
      body.append(h('p', { class: 'muted center big-text' }, star ? t('practiceEmpty') : t('learnMore')));
      return;
    }
    const seen = new Set();
    const grid = h('div', { class: 'cards' + (lv === 7 ? ' wide' : ''), dir: 'rtl' });
    const nextBtn = h('button', { class: 'btn big', disabled: page >= pages - 1 ? true : null, onclick: () => { page++; render(); } }, t('next'), ' ', icon('next', 'flip'));
    slice.forEach((it, i) => grid.append(readCard(p, it, () => {
      seen.add(i);
      if (seen.size === slice.length) pageDone(nextBtn);
    })));
    body.append(grid, h('div', { class: 'row center pager' },
      h('button', { class: 'btn ghost', disabled: page === 0 ? true : null, onclick: () => { page--; render(); } }, icon('back', 'flip'), ' ', t('prev')),
      nextBtn));
  }
  function pageDone(nextBtn) {
    nextBtn.classList.add('pulse');
    if (star) return;
    const d = p.readDone[lv] || (p.readDone[lv] = []);
    if (d.includes(page)) return;
    d.push(page);
    addStars(p, 1);
    play('win');
    celebrate(14);
    if (d.length >= pages) toast('🏆 ' + t('gameDone'));
  }
  render();
});
