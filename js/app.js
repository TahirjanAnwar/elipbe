// Elipbe (ئېلىپبە): start-up, "Who is learning?", a child's home screen and the sticker book.
import { register, go, back, show, rerender } from './nav.js';
import { t, applyLang } from './i18n.js';
import { S, profile, weekStars, streak, learnedIds } from './store.js';
import { BY_ID, LETTERS, WORD } from './data.js';
import { colorSyllables, randomColors, setPiecesOK, ZWJ } from './uy.js';
import { h, icon, topbar, dual } from './ui.js';
import { loadVoiceKeys, anyVoice, playVoice, play } from './sound.js';
import { nextLetterId, wordKey } from './learn.js';
import { VERSION } from './version.js';
import { registerSW, autoCheck, updateButton, updateBanner } from './update.js';
import { editProfile, holdToOpen } from './parent.js';
import './games.js';
import './lesson.js';
import './read.js';

// ---------- who is learning? ----------
// The white crescent and star of the Kök Bayraq (the East Turkistan flag), left of the name.
const MOON = '<svg viewBox="0 0 96 68"><path d="M58.35 17.957A30 30 0 1 0 58.35 50.043A24 24 0 1 1 58.35 17.957Z"/>'
  + '<path d="M63.6 34L73.55 30.77L73.55 20.3L79.7 28.77L89.65 25.54L83.5 34L89.65 42.46L79.7 39.23L73.55 47.7L73.55 37.23Z"/></svg>';

register('profiles', root => {
  const kids = S().profiles;
  root.append(h('header', { class: 'hero' },
    h('div', { class: 'brand' },
      h('span', { class: 'moon', 'aria-hidden': 'true', html: MOON }),
      h('h1', { class: 'ug logo', dir: 'rtl', html: colorSyllables('ئېلىپبە') })),
    h('p', { class: 'sub' }, t('appSub'))));
  root.append(updateBanner());
  root.append(h('h2', { class: 'who center' }, t('who')));
  const top = Math.max(0, ...kids.map(weekStars));
  root.append(h('div', { class: 'kids' },
    kids.map(p => h('button', { class: 'kid', onclick: () => go('home', { pid: p.id }) },
      top > 0 && weekStars(p) === top ? h('span', { class: 'crown', 'aria-hidden': 'true' }, '👑') : null,
      h('span', { class: 'avatar' }, p.avatar),
      h('span', { class: 'kid-name' }, p.name),
      h('span', { class: 'kid-stars' }, `⭐ ${weekStars(p)} `, h('small', {}, t('thisWeek'))))),
    h('button', { class: 'kid add', onclick: () => editProfile(null, p => go('home', { pid: p.id })) },
      h('span', { class: 'avatar' }, icon('plus')),
      h('span', { class: 'kid-name' }, t('addChild')))));
  const gear = holdToOpen(h('button', { class: 'gear', 'aria-label': t('parents') }, icon('gear'), h('span', {}, t('parents'))), () => go('parent'));
  root.append(h('footer', { class: 'foot' },
    gear,
    h('span', { class: 'ver' }, `${t('version')} ${VERSION}`),
    updateButton({ small: true })));
});

// ---------- a child's home ----------
const tile = (emoji, ugText, key, badge, onclick) => h('button', { class: 'tile', onclick },
  h('span', { class: 'tile-emoji' }, emoji),
  h('span', { class: 'ug tile-ug' }, ugText),
  h('span', { class: 'tile-sub' }, t(key)),
  badge != null ? h('span', { class: 'badge' }, badge) : null);

register('home', (root, { pid }) => {
  const p = profile(pid);
  if (!p) return go('profiles', {}, { replace: true });
  const n = learnedIds(p).length;
  const days = streak(p);
  root.append(topbar({
    title: h('span', { class: 'kid-title' }, h('span', { class: 'avatar sm' }, p.avatar), ' ', p.name),
    onBack: back,
    right: h('span', { class: 'pill stars' }, '⭐ ', String(p.stars)),
  }));
  if (days > 1) root.append(h('div', { class: 'streak center' }, '🔥 ', t('streak', { n: days })));
  const nextId = nextLetterId(p);
  if (nextId) {
    const l = BY_ID[nextId];
    const [c] = randomColors(1);
    root.append(h('button', { class: 'next-card', onclick: () => go('lesson', { pid, id: nextId, from: 'home' }) },
      h('span', { class: 'next-label' }, t('nextLetter')),
      h('span', { class: 'ug next-letter', style: `color:${c}` }, l.alpha),
      h('span', { class: 'next-pic' }, WORD[l.word].e),
      h('span', { class: 'next-go' }, icon('play'))));
  } else {
    root.append(h('div', { class: 'next-card all' }, h('span', { class: 'next-pic' }, '🏆'), h('span', { class: 'next-label' }, t('allLearned'))));
  }
  root.append(h('div', { class: 'tiles' },
    tile('🔤', 'ھەرىپلەر', 'letters', `${n}/32`, () => go('map', { pid })),
    tile('📖', 'قوشۇپ ئوقۇش', 'read', null, () => go('read', { pid })),
    tile('🎮', 'ئويۇنلار', 'games', null, () => go('games', { pid })),
    tile('🏅', 'مۇكاپاتلار', 'stickers', n ? String(n) : null, () => go('stickers', { pid }))));
  if (!anyVoice()) root.append(h('p', { class: 'tip' }, '💡 ', t('parentTip')));
});

// ---------- the sticker book (in alphabet order) ----------
register('stickers', (root, { pid }) => {
  const p = profile(pid);
  if (!p) return go('profiles', {}, { replace: true });
  root.append(topbar({ title: dual('مۇكاپاتلار', 'myStickers'), onBack: back, right: h('span', { class: 'pill' }, `${learnedIds(p).length}/32`) }));
  root.append(h('p', { class: 'muted center' }, t('stickerHint')));
  root.append(h('div', { class: 'stickers', dir: 'rtl' }, LETTERS.map(l => {
    const w = WORD[l.word];
    const got = !!p.letters[l.id];
    const el = h('button', { class: 'sticker' + (got ? ' got' : '') },
      h('span', { class: 'st-pic' }, got ? w.e : '❔'),
      h('span', { class: 'ug st-letter' }, l.alpha),
      got ? h('span', { class: 'ug st-word' }, w.u) : null);
    el.addEventListener('click', () => {
      if (!got) return go('lesson', { pid, id: l.id, from: 'stickers' });
      play('pop');
      el.classList.remove('wiggle');
      void el.offsetWidth;
      el.classList.add('wiggle');
      playVoice(wordKey(w));
    });
    return el;
  })));
});

// ---------- start ----------
// Can this browser keep a word joined when it is cut into coloured pieces? The cut word must be
// as wide as the whole one (letters shown on their own are much wider). If not, show words whole.
async function checkPieces() {
  try { await document.fonts.load('700 40px "Elipbe Read"', 'ب'); } catch { return; }
  const probe = html => h('span', { class: 'ug', dir: 'rtl', 'aria-hidden': 'true', html,
    style: 'position:absolute;top:-999px;visibility:hidden;white-space:nowrap;font-size:40px' });
  const all = probe('ببب');
  const cut = probe(`<span>ب${ZWJ}</span><span style="color:#E53935">${ZWJ}ب${ZWJ}</span><span>${ZWJ}ب</span>`);
  document.body.append(all, cut);
  const a = all.getBoundingClientRect().width, b = cut.getBoundingClientRect().width;
  all.remove();
  cut.remove();
  if (a > 0 && Math.abs(b - a) > a * 0.15) { setPiecesOK(false); rerender(); }
}

async function boot() {
  applyLang();
  await loadVoiceKeys();
  history.replaceState({ name: 'profiles', params: {} }, '');
  show('profiles');
  checkPieces();
  registerSW();
  autoCheck();
}
boot();
