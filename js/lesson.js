// Letters: the letter map (6 groups) and one lesson per letter: Listen → Trace → Play → Read → sticker.
import { register, go, back } from './nav.js';
import { t, meaning } from './i18n.js';
import { profile, isBig, markLearned, addStars, learnedIds } from './store.js';
import { BY_ID, GROUPS, WORDS, WORD } from './data.js';
import { forms, vowelForms, latin, highlight, colorSyllables, randomColors, esc, lettersOf, chars, HAMZA, VOWELS } from './uy.js';
import { h, icon, topbar, celebrate, shuffle, pick, dual, sleep, add } from './ui.js';
import { play, playVoice, hasVoice } from './sound.js';
import { traceBoard } from './trace.js';
import { quiz, roundFindLetter, roundFirstLetter, roundJoin, speakerBtn, praise } from './games.js';
import { letterKey, wordKey, sylKey, practiceLetters, nextLetterId, firstLetter, pic } from './learn.js';
import { readCard } from './read.js';

// ---------- the letter map ----------
register('map', (root, { pid }) => {
  const p = profile(pid);
  if (!p) return go('profiles', {}, { replace: true });
  const nextId = nextLetterId(p);
  root.append(topbar({ title: dual('ھەرىپلەر', 'letters'), onBack: back, right: h('span', { class: 'pill' }, `${learnedIds(p).length}/32`) }));
  const wrap = h('div', { class: 'map' });
  GROUPS.forEach((g, gi) => {
    const done = g.ids.every(id => p.letters[id]);
    const w = WORD[g.word];
    const row = h('div', { class: 'letter-row', dir: 'rtl' });
    for (const id of g.ids) {
      const l = BY_ID[id];
      const got = !!p.letters[id];
      row.append(h('button', {
        class: 'letter-tile' + (got ? ' done' : '') + (id === nextId ? ' next' : ''),
        onclick: () => go('lesson', { pid, id, from: 'map' }),
      },
        h('span', { class: 'ug letter' }, l.alpha),
        p.latin ? h('small', { class: 'lat' }, l.lat) : null,
        got ? h('span', { class: 'tick' }, WORD[l.word].e) : null));
    }
    wrap.append(h('section', { class: 'group' + (done ? ' done' : '') },
      h('div', { class: 'group-head' },
        h('span', { class: 'group-n' }, t('group', { n: gi + 1 })),
        h('span', { class: 'group-word' + (done ? ' open' : '') },
          done ? h('span', { class: 'ug', dir: 'rtl', html: colorSyllables(g.word) }) : h('span', { class: 'ug faint' }, g.word),
          ' ', done ? w.e : '🔒')),
      row));
  });
  root.append(wrap);
});

// ---------- one lesson ----------
// Example words with the letter at the start, in the middle and at the end.
function examples(l) {
  const at = { start: [], middle: [], end: [] };
  for (const w of WORDS) {
    if (!w.e || w.u === l.word) continue;
    const cs = chars(w.u);
    const i = cs.indexOf(l.ch);
    if (i < 0) continue;
    const pos = i === 0 || (i === 1 && cs[0] === HAMZA) ? 'start' : i === cs.length - 1 ? 'end' : 'middle';
    at[pos].push(w);
  }
  return ['start', 'middle', 'end'].map(k => (at[k].length ? pick(at[k]) : null)).filter(Boolean);
}

// What to read at the end of a lesson: words made only of letters the child has learned plus this one;
// early on, when there are not enough words yet, little syllables like نا and ئان.
function readItems(p, l) {
  const known = new Set([...learnedIds(p).map(id => BY_ID[id].ch), l.ch]);
  const ok = u => [...lettersOf(u)].every(c => known.has(c)) && chars(u).includes(l.ch);
  let ws = shuffle(WORDS.filter(w => ok(w.u)));
  ws = [...ws.filter(w => w.e), ...ws.filter(w => !w.e)].slice(0, 4);
  const items = ws.map(w => ({ kind: 'word', u: w.u, w, key: wordKey(w) }));
  if (items.length < 3) {
    const vs = [...known].filter(c => VOWELS.has(c));
    const cs = [...known].filter(c => !VOWELS.has(c));
    const syl = [];
    if (l.v) cs.forEach(c => syl.push(c + l.ch, HAMZA + l.ch + c));
    else vs.forEach(v => syl.push(l.ch + v, HAMZA + v + l.ch));
    shuffle(syl).slice(0, 4 - items.length).forEach(u => items.push({ kind: 'syl', u, key: sylKey(u) }));
  }
  return items;
}

register('lesson', (root, { pid, id, from }) => {
  const p = profile(pid);
  const l = BY_ID[id];
  if (!p || !l) return go('profiles', {}, { replace: true });
  const big = isBig(p);
  const w = WORD[l.word];
  const STEPS = [['hear', '👂'], ['trace', '✏️'], ['play', '🎮'], ['readStep', '📖']];
  let cleanup = null, tok = 0;

  const title = h('span', { class: 'lesson-title' }, h('span', { class: 'ug' }, l.alpha), p.latin ? h('small', { class: 'lat' }, l.lat) : null);
  const steps = h('div', { class: 'steps' });
  const body = h('div', { class: 'lesson-body' });
  root.append(topbar({ title, onBack: back }), steps, body);

  function show(n) {
    if (cleanup) { cleanup(); cleanup = null; }
    tok++;
    steps.replaceChildren(...STEPS.map(([key, emo], i) =>
      h('span', { class: 'step' + (i < n ? ' done' : i === n ? ' cur' : '') }, h('span', { class: 'step-emo' }, i < n ? '✅' : emo), h('small', {}, t(key)))));
    body.innerHTML = '';
    window.scrollTo(0, 0);
    [hear, traceStep, playStep, readStep, doneStep][n]();
  }
  const nextBtn = (n, extra = {}) => h('button', { class: 'btn big', onclick: () => show(n), ...extra }, t('next'), ' ', icon('next', 'flip'));

  // 1. Listen: the letter, its picture word and its shapes.
  function hear() {
    const [c1] = randomColors(1);
    // The letter's shapes; a vowel's come in groups (see vowelForms), ې and ى in pairs.
    const f = forms(l.ch);
    const groups = l.v ? vowelForms(l.ch) : [[['alone', f.alone], ['start', f.start], ['middle', f.middle], ['end', f.end]]];
    const name = at => ({ alone: t('fAlone'), start: t('fStart'), middle: t('fMiddle'), end: t('fEnd'), joined: t('fJoined') })[at];
    const card = ([at, s]) => h('div', { class: 'form' }, h('span', { class: 'ug letter', html: esc(s) }), h('small', {}, name(at)));
    const shapes = groups.length > 1
      ? h('div', { class: 'forms pairs', dir: 'rtl' }, groups.map(g => h('div', { class: 'pair' }, g.map(card))))
      : h('div', { class: 'forms', dir: 'rtl' }, groups[0].map(card));
    add(body,
      h('div', { class: 'meet' },
        h('button', { class: 'big-letter', style: `color:${c1}`, onclick: () => playVoice(letterKey(l)), 'aria-label': l.lat },
          h('span', { class: 'ug' }, l.alpha)),
        hasVoice(letterKey(l)) ? speakerBtn(letterKey(l), 'big') : null),
      h('button', { class: 'key-word card', onclick: () => playVoice(wordKey(w)) },
        h('span', { class: 'pic-big', html: pic(w) }),
        h('span', { class: 'ug word big', dir: 'rtl', html: highlight(w.u, l.ch) }),
        p.latin ? h('small', { class: 'lat' }, latin(w.u)) : null,
        meaning(w) ? h('small', { class: 'muted' }, meaning(w)) : null),
      h('h3', { class: 'center' }, t('forms')),
      shapes,
      l.v ? h('p', { class: 'chair-note' }, t('chair')) : null,
      l.ch === 'ل' ? lamAlef() : null,
      big ? h('div', { class: 'examples' }, examples(l).map(x =>
        h('button', { class: 'example card', onclick: () => playVoice(wordKey(x)) },
          h('span', { class: 'pic', html: pic(x) }),
          h('span', { class: 'ug word', dir: 'rtl', html: highlight(x.u, l.ch) }),
          p.latin ? h('small', { class: 'lat' }, latin(x.u)) : null))) : null,
      h('div', { class: 'row center' }, nextBtn(1)));
    const me = tok;
    (async () => {
      await sleep(300);
      if (me !== tok) return;
      if (await playVoice(letterKey(l))) await sleep(350);
      if (me === tok) playVoice(wordKey(w));
    })();
  }

  // ل and ا make one special shape, لا (ا is learned before ل). Tap it to hear لا.
  function lamAlef() {
    const [cv, cc] = randomColors(2);
    return h('button', { class: 'lam-alef card', onclick: () => playVoice(sylKey('لا')) },
      h('span', {}, t('lamAlef')),
      h('span', { class: 'join-eq', dir: 'rtl' },
        h('span', { class: 'ug letter', style: `color:${cc}` }, 'ل'),
        h('span', { class: 'op' }, '+'),
        h('span', { class: 'ug letter', style: `color:${cv}` }, 'ا'),
        h('span', { class: 'op' }, '='),
        h('span', { class: 'ug letter', style: `color:${cv}` }, 'لا')));
  }

  // 2. Trace the letter with a finger.
  function traceStep() {
    const go2 = nextBtn(2, { disabled: true });
    const board = traceBoard(l.alpha, {
      big,
      onDone: () => {
        play('ok');
        praise(p);
        addStars(p, 1);
        go2.disabled = false;
        go2.classList.add('pulse');
      },
    });
    body.append(board, h('div', { class: 'row center' }, h('button', { class: 'btn ghost', onclick: () => show(2) }, t('skip')), go2));
    cleanup = () => board.cleanup();
  }

  // 3. A short game with this letter.
  function playStep() {
    const box = h('div', { class: 'game-box' });
    body.append(box);
    const pool = [...new Map([...practiceLetters(p), l].map(x => [x.id, x])).values()];
    const hasFirst = WORDS.some(x => x.e && firstLetter(x.u) === l);
    const kinds = big ? ['find', 'first', 'join', 'find', 'first'] : ['find', 'first', 'join', 'find'];
    const make = i => {
      const k = kinds[i];
      if (k === 'first' && hasFirst) return roundFirstLetter(p, l);
      if (k === 'join') return roundJoin(p, l);
      return roundFindLetter(p, l, pool);
    };
    cleanup = quiz(box, p, { make, rounds: kinds.length, onFinish: ({ correct }) => { addStars(p, correct); show(3); } });
  }

  // 4. Read words (or syllables) that use this letter.
  function readStep() {
    const items = readItems(p, l);
    if (!items.length) return show(4);
    const go4 = nextBtn(4);
    let seen = 0;
    const grid = h('div', { class: 'cards', dir: 'rtl' });
    items.forEach(it => grid.append(readCard(p, it, () => { if (++seen === items.length) go4.classList.add('pulse'); })));
    body.append(h('p', { class: 'muted center' }, t('readHint')), grid, h('div', { class: 'row center' }, go4));
  }

  // 5. Done: the letter's sticker, and the group's word when the whole group is learned.
  function doneStep() {
    steps.replaceChildren();
    const first = markLearned(p, l.id);
    addStars(p, first ? 3 : 1);
    play('win');
    celebrate();
    const g = GROUPS.find(x => x.ids.includes(l.id));
    const groupDone = first && g.ids.every(x => p.letters[x]);
    const gw = WORD[g.word];
    const nextId = nextLetterId(p);
    const [c1] = randomColors(1);
    body.append(h('div', { class: 'result' },
      h('div', { class: 'sticker-big' }, w.e),
      h('div', { class: 'result-title' }, first ? t('newSticker') : t('learned')),
      h('div', { class: 'ug letter huge', style: `color:${c1}` }, l.alpha),
      groupDone ? h('button', { class: 'can-read card', onclick: () => playVoice(wordKey(gw)) },
        h('div', {}, t('canRead')),
        h('div', { class: 'ug word big', dir: 'rtl', html: colorSyllables(gw.u) }),
        h('div', { class: 'pic-big', html: pic(gw) })) : null,
      h('div', { class: 'row center' },
        h('button', { class: 'btn ghost', onclick: () => (from === 'map' ? back() : go('map', { pid }, { replace: true })) }, t('toMap')),
        nextId
          ? h('button', { class: 'btn big', onclick: () => go('lesson', { pid, id: nextId, from }, { replace: true }) }, t('nextLetter'), ' ', icon('next', 'flip'))
          : h('div', { class: 'big-text' }, '🏆 ' + t('allLearned')))));
    if (groupDone) setTimeout(() => playVoice(wordKey(gw)), 900);
  }

  show(0);
  return () => { tok++; if (cleanup) cleanup(); };
});
