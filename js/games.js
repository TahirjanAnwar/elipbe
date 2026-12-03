// The games, and the question engine the lessons use too.
import { register, go, back } from './nav.js';
import { t } from './i18n.js';
import { profile, isBig, stat, addStars, save } from './store.js';
import { BY_CH, VOWEL_ORDER, CONSONANT_ORDER, PRAISE, TRY_AGAIN, WORDS } from './data.js';
import { forms, latin, colorVowels, colorSyllables, randomColors, esc } from './uy.js';
import { h, icon, topbar, bubble, celebrate, shuffle, pick, dual } from './ui.js';
import { play, playVoice, hasVoice } from './sound.js';
import {
  practiceLetters, pictureWords, pickLetter, pickWord, wrongLetters, wrongWords, firstLetter,
  letterKey, wordKey, sylKey, units, pic, charsOf,
} from './learn.js';

// ---------- small pieces ----------
const letterHTML = l => `<span class="ug letter">${esc(l.alpha)}</span>`;

export function speakerBtn(key, cls = '') {
  return h('button', { class: 'speaker ' + cls, 'aria-label': 'play', onclick: e => { e.stopPropagation(); playVoice(key); } }, icon('speaker'));
}
const promptBox = (label, ...content) => h('div', { class: 'prompt' }, h('div', { class: 'q' }, label), ...content);

export function praise(p, quiet = false) {
  const pr = pick(PRAISE);
  bubble(`<span class="ug">${esc(pr.u)}</span>`, 'good');
  if (!quiet && hasVoice(pr.k) && (!isBig(p) || Math.random() < 0.3)) playVoice(pr.k);
}
export function oops(p) {
  bubble(`<span class="ug">${esc(TRY_AGAIN.u)}</span>`, 'oops');
  if (!isBig(p) && hasVoice(TRY_AGAIN.k)) playVoice(TRY_AGAIN.k);
}

// ---------- the question engine ----------
// make(i) returns { prompt, choices: [{ html, ok }], layout, key, voice, after }.
export function quiz(box, p, { make, rounds = 6, timed = 0, onFinish }) {
  let i = 0, correct = 0, ended = false, timer = 0;
  const start = Date.now();
  const head = h('div', { class: 'quiz-head' });
  const body = h('div', { class: 'quiz-body' });
  box.append(head, body);

  function renderHead() {
    head.innerHTML = '';
    if (timed) {
      const left = Math.max(0, timed - Math.floor((Date.now() - start) / 1000));
      head.append(h('div', { class: 'timer' + (left <= 10 ? ' low' : '') }, '⏱ ' + left), h('div', { class: 'score' }, '⭐ ' + correct));
    } else {
      head.append(h('div', { class: 'dots' }, Array.from({ length: rounds }, (_, k) => h('span', { class: 'dot' + (k < i ? ' on' : k === i ? ' cur' : '') }))));
    }
  }

  function next() {
    if (ended) return;
    if (!timed && i >= rounds) return finish();
    const r = make(i);
    renderHead();
    body.innerHTML = '';
    let wrongOnce = false, answered = false;
    const list = h('div', { class: 'choices ' + (r.layout || 'letters') });
    r.choices.forEach((c, k) => {
      const b = h('button', { class: 'choice' + (r.layout === 'balloons' ? ` balloon c${k % 5}` : ''), html: c.html });
      b.addEventListener('click', () => {
        if (answered || b.disabled || ended) return;
        if (c.ok) {
          answered = true;
          b.classList.add('right');
          play(r.layout === 'balloons' ? 'pop' : 'ok');
          if (!wrongOnce) correct++;
          if (r.key) stat(p, r.key, !wrongOnce);
          if (!timed) praise(p, !!r.after);
          if (r.after) setTimeout(() => playVoice(r.after), 200);
          i++;
          setTimeout(next, timed ? 420 : 1150);
        } else {
          b.classList.add('wrong');
          b.disabled = true;
          play('bad');
          if (!wrongOnce && r.key) stat(p, r.key, false);
          wrongOnce = true;
          if (timed) {
            answered = true;
            [...list.children].forEach((x, k2) => r.choices[k2].ok && x.classList.add('right'));
            i++;
            setTimeout(next, 750);
          } else oops(p);
        }
      });
      list.append(b);
    });
    body.append(r.prompt, list);
    if (r.voice) setTimeout(() => { if (!ended) playVoice(r.voice); }, 350);
  }

  function finish() {
    if (ended) return;
    ended = true;
    clearInterval(timer);
    onFinish && onFinish({ correct, total: i });
  }
  if (timed) timer = setInterval(() => { renderHead(); if (Date.now() - start >= timed * 1000) finish(); }, 250);
  next();
  return () => { ended = true; clearInterval(timer); };
}

// ---------- rounds ----------
export function roundFindLetter(p, target, pool) {
  pool = pool || practiceLetters(p);
  target = target || pickLetter(p, pool);
  const n = isBig(p) ? 4 : 3;
  const opts = shuffle([target, ...wrongLetters(target, pool, n - 1, p)]);
  let prompt, voice = null;
  if (hasVoice(letterKey(target))) {
    voice = letterKey(target);
    prompt = promptBox(t('qLetter'), speakerBtn(voice, 'big'));
  } else if (isBig(p) && p.latin && Math.random() < 0.6) {
    prompt = promptBox(t('qLetter'), h('div', { class: 'latin-big' }, target.lat));
  } else {
    let shown = target.alpha;
    if (isBig(p)) { const f = forms(target.ch); shown = pick([f.start, f.middle, f.end, target.alpha]); }
    prompt = promptBox(t('qSame'), h('div', { class: 'ug letter huge', html: esc(shown) }));
  }
  return { layout: 'balloons', key: letterKey(target), voice, prompt, choices: opts.map(l => ({ html: letterHTML(l), ok: l === target })) };
}

export function roundPicture(p, w) {
  const big = isBig(p);
  const pool = pictureWords(p, 4);
  w = w || pickWord(p, pool);
  const n = big ? 4 : 3;
  const all = shuffle([w, ...wrongWords(w, pool, n - 1)]);
  const voice = hasVoice(wordKey(w)) ? wordKey(w) : null;
  if (big && Math.random() < 0.5) {
    const prompt = promptBox(t('qWord'), h('div', { class: 'pic-big', html: pic(w) }), voice ? speakerBtn(voice) : null);
    return { layout: 'words', key: wordKey(w), voice, prompt, choices: all.map(x => ({ html: `<span class="ug word">${colorSyllables(x.u)}</span>`, ok: x === w })) };
  }
  const prompt = promptBox(t('qPicture'), h('div', { class: 'ug word big', html: colorSyllables(w.u) }), voice ? speakerBtn(voice) : null);
  return { layout: 'pics', key: wordKey(w), voice, prompt, choices: all.map(x => ({ html: `<span class="pic">${pic(x)}</span>`, ok: x === w })) };
}

export function roundFirstLetter(p, letter) {
  const letters = practiceLetters(p);
  const pool0 = letter ? [...letters, letter] : letters;
  const known = charsOf(pool0);
  let pool = letter
    ? WORDS.filter(w => w.e && firstLetter(w.u) === letter)
    : pictureWords(p).filter(w => known.has(firstLetter(w.u)?.ch));
  if (!pool.length) pool = WORDS.filter(w => w.e && known.has(firstLetter(w.u)?.ch));
  if (!pool.length) return roundFindLetter(p, letter);
  const w = pickWord(p, pool);
  const target = firstLetter(w.u);
  const n = isBig(p) ? 4 : 3;
  const opts = shuffle([target, ...wrongLetters(target, pool0, n - 1, p)]);
  const voice = hasVoice(wordKey(w)) ? wordKey(w) : null;
  const prompt = promptBox(t('qFirst'), h('div', { class: 'pic-big', html: pic(w) }),
    h('div', { class: 'ug word', html: colorSyllables(w.u) }), voice ? speakerBtn(voice) : null);
  return { layout: 'letters', key: letterKey(target), voice, prompt, choices: opts.map(l => ({ html: letterHTML(l), ok: l === target })) };
}

export function roundJoin(p, letter) {
  const letters = letter ? [...practiceLetters(p), letter] : practiceLetters(p);
  let cons = [...new Set(letters.filter(l => !l.v).map(l => l.ch))];
  let vows = [...new Set(letters.filter(l => l.v).map(l => l.ch))];
  if (letter && !letter.v) cons = [letter.ch];
  if (letter && letter.v) vows = [letter.ch];
  if (!cons.length) cons = ['ن'];
  if (!vows.length) vows = ['ا'];
  const c = pick(cons), v = pick(vows);
  const syl = c + v;
  const big = isBig(p);
  const voice = hasVoice(sylKey(syl)) ? sylKey(syl) : null;
  const moreC = shuffle((cons.length > 1 ? cons : CONSONANT_ORDER.slice(0, 8)).filter(x => x !== c));
  const moreV = shuffle(VOWEL_ORDER.filter(x => x !== v));
  if (big && p.latin && Math.random() < 0.4) {
    const right = latin(syl);
    const alts = new Set([right]);
    for (let k = 0; alts.size < 4 && k < 30; k++) alts.add(latin(k % 2 ? moreC[k % moreC.length] + v : c + moreV[k % moreV.length]));
    const prompt = promptBox(t('qLatin'), h('div', { class: 'ug word huge', html: colorVowels(syl) }));
    return { layout: 'words', key: sylKey(syl), after: voice, prompt, choices: shuffle([...alts]).map(s => ({ html: `<span class="latin">${esc(s)}</span>`, ok: s === right })) };
  }
  const n = big ? 4 : 3;
  const alts = new Set([syl]);
  for (let k = 0; alts.size < n && k < 30; k++) alts.add(k % 2 ? moreC[k % moreC.length] + v : c + moreV[k % moreV.length]);
  const colors = randomColors(2);
  const prompt = promptBox(t('qJoin'), h('div', { class: 'join-eq', dir: 'rtl' },
    h('span', { class: 'ug letter', style: `color:${colors[1]}` }, c),
    h('span', { class: 'op' }, '+'),
    h('span', { class: 'ug letter', style: `color:${colors[0]}` }, v),
    h('span', { class: 'op' }, '='),
    h('span', { class: 'op q' }, '?')));
  return { layout: 'words', key: sylKey(syl), after: voice, prompt, choices: shuffle([...alts]).map(s => ({ html: `<span class="ug word">${colorVowels(s, colors)}</span>`, ok: s === syl })) };
}

function roundSpeed(p) {
  const kinds = [roundFindLetter, roundPicture, roundJoin, roundFirstLetter];
  return pick(kinds)(p);
}

// ---------- build the word ----------
function buildGame(box, p, { rounds, onFinish }) {
  const big = isBig(p);
  let i = 0, correct = 0, ended = false;
  const head = h('div', { class: 'quiz-head' });
  const body = h('div', { class: 'quiz-body' });
  box.append(head, body);
  const pool = pictureWords(p, 4, { maxLetters: big ? 8 : 4 });

  function next() {
    if (ended) return;
    if (i >= rounds) { ended = true; return onFinish({ correct, total: i }); }
    head.innerHTML = '';
    head.append(h('div', { class: 'dots' }, Array.from({ length: rounds }, (_, k) => h('span', { class: 'dot' + (k < i ? ' on' : k === i ? ' cur' : '') }))));
    body.innerHTML = '';
    const w = pickWord(p, pool);
    const us = units(w.u);
    const voice = hasVoice(wordKey(w)) ? wordKey(w) : null;
    const known = practiceLetters(p).map(l => l.ch).filter(ch => !us.includes(ch));
    const extra = shuffle(known).slice(0, big ? 2 : 1);
    const tiles = shuffle([...us, ...extra]);
    let pos = 0, wrongOnce = false;
    const slots = h('div', { class: 'slots', dir: 'rtl' }, us.map(u => h('span', { class: 'slot' + (big ? '' : ' ghost'), 'data-ghost': u })));
    const tray = h('div', { class: 'tray' });
    tiles.forEach(u => {
      const b = h('button', { class: 'choice piece' }, h('span', { class: 'ug letter' }, u));
      b.addEventListener('click', () => {
        if (ended || b.classList.contains('used')) return;
        if (u === us[pos]) {
          play('tap');
          const s = slots.children[pos];
          s.textContent = u;
          s.classList.add('filled');
          b.classList.add('used');
          pos++;
          if (pos === us.length) {
            if (!wrongOnce) correct++;
            stat(p, wordKey(w), !wrongOnce);
            setTimeout(() => {
              slots.replaceWith(h('div', { class: 'ug word built', html: colorSyllables(w.u) }));
              play('ok');
              praise(p, !!voice);
              if (voice) playVoice(voice);
            }, 250);
            i++;
            setTimeout(next, 1700);
          }
        } else {
          b.classList.add('shake');
          setTimeout(() => b.classList.remove('shake'), 450);
          play('bad');
          if (!wrongOnce) oops(p);
          wrongOnce = true;
        }
      });
      tray.append(b);
    });
    const help = big && p.latin ? h('div', { class: 'latin-hint' }, latin(w.u)) : null;
    body.append(promptBox(t('qBuild'), h('div', { class: 'pic-big', html: pic(w) }), help, voice ? speakerBtn(voice) : null), slots, tray);
    if (voice) setTimeout(() => playVoice(voice), 350);
  }
  next();
  return () => { ended = true; };
}

// ---------- the games screen ----------
export const GAMES = [
  { id: 'balloon', title: 'gBalloon', ug: 'شار پارتلات', emoji: '🎈', make: p => roundFindLetter(p) },
  { id: 'picture', title: 'gPicture', ug: 'رەسىم تاپ', emoji: '🖼️', make: p => roundPicture(p) },
  { id: 'first', title: 'gFirst', ug: 'بىرىنچى ھەرىپ', emoji: '🔤', make: p => roundFirstLetter(p) },
  { id: 'build', title: 'gBuild', ug: 'سۆز ياسا', emoji: '🧩' },
  { id: 'join', title: 'gJoin', ug: 'ھەرىپ قوش', emoji: '🔗', make: p => roundJoin(p) },
  { id: 'speed', title: 'gSpeed', ug: 'تېز ئويۇن', emoji: '⚡', make: p => roundSpeed(p), bigOnly: true },
];

register('games', (root, { pid }) => {
  const p = profile(pid);
  if (!p) return go('profiles', {}, { replace: true });
  root.append(topbar({ title: dual('ئويۇنلار', 'games'), onBack: back }));
  const grid = h('div', { class: 'tiles' });
  GAMES.filter(g => !g.bigOnly || isBig(p)).forEach(g => grid.append(
    h('button', { class: 'tile game', onclick: () => go('game', { pid, id: g.id }) },
      h('span', { class: 'tile-emoji' }, g.emoji),
      h('span', { class: 'ug tile-ug' }, g.ug),
      h('span', { class: 'tile-sub' }, t(g.title)),
      g.id === 'speed' && p.best.speed ? h('span', { class: 'badge' }, `${t('best')}: ${p.best.speed}`) : null)));
  root.append(grid);
});

register('game', (root, { pid, id }) => {
  const p = profile(pid);
  const g = GAMES.find(x => x.id === id);
  if (!p || !g) return go('profiles', {}, { replace: true });
  const big = isBig(p);
  root.append(topbar({ title: dual(g.ug, g.title), onBack: back }));
  const box = h('div', { class: 'game-box' });
  root.append(box);
  let stop = null;
  const end = ({ correct }) => {
    box.innerHTML = '';
    const timed = id === 'speed';
    let newBest = false;
    if (timed && correct > (p.best.speed || 0)) { p.best.speed = correct; newBest = true; save(); }
    const stars = timed ? Math.ceil(correct / 2) : correct;
    addStars(p, stars);
    play('win');
    celebrate();
    box.append(h('div', { class: 'result' },
      h('div', { class: 'ug result-title' }, timed ? 'ۋاقىت توشتى!' : 'بارىكاللا!'),
      h('div', { class: 'result-sub' }, timed ? `${t('timeUp')} ${t('score')}: ${correct}` : t('gameDone')),
      timed ? h('div', { class: 'muted' }, `${t('best')}: ${p.best.speed}${newBest ? ' 🏆' : ''}`) : null,
      h('div', { class: 'result-stars' }, '⭐'.repeat(Math.min(stars, 10)) || '⭐'),
      h('div', { class: 'muted' }, t('youGot', { n: stars })),
      h('div', { class: 'row center' },
        h('button', { class: 'btn ghost', onclick: back }, t('back')),
        h('button', { class: 'btn', onclick: () => { box.innerHTML = ''; start(); } }, icon('refresh'), ' ', t('again')))));
  };
  const start = () => {
    stop = id === 'build'
      ? buildGame(box, p, { rounds: big ? 6 : 4, onFinish: end })
      : quiz(box, p, { make: () => g.make(p), rounds: big ? 8 : 6, timed: id === 'speed' ? 60 : 0, onFinish: end });
  };
  start();
  return () => stop && stop();
});
