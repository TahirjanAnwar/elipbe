// What a child can practise now: learned letters, words they can already read, good wrong answers.
import { LETTERS, BY_ID, BY_CH, ORDER, WORDS, SIMILAR } from './data.js';
import { lettersOf, chars, HAMZA } from './uy.js';
import { learnedIds, isBig, weight } from './store.js';
import { pickWeighted, shuffle } from './ui.js';

export const letterKey = l => 'L:' + l.id;
export const wordKey = w => 'W:' + w.u;
export const sylKey = s => 'S:' + s;

// The letter a word starts with (for "ئالما" that is ا: the chair is not a letter of its own).
export function firstLetter(word) {
  const cs = chars(word);
  return BY_CH[cs[0] === HAMZA ? cs[1] : cs[0]];
}

export function nextLetterId(p) {
  return ORDER.find(id => !p.letters[id]) || null;
}

// The letters to practise with: the learned ones, or the first group when fewer than 3 are learned.
export function practiceLetters(p) {
  const ids = learnedIds(p);
  const list = ids.length >= 3 ? ids : [...new Set([...ids, ...ORDER.slice(0, 6)])];
  return ORDER.filter(id => list.includes(id)).map(id => BY_ID[id]);
}
export const charsOf = letters => new Set(letters.map(l => l.ch));

export function readableWords(p, { extra = [], withPic = false, maxLetters = 99 } = {}) {
  const known = charsOf([...practiceLetters(p), ...extra]);
  return WORDS.filter(w => {
    if (withPic && !w.e) return false;
    const ls = lettersOf(w.u);
    if ([...ls].some(c => !known.has(c))) return false;
    return units(w.u).length <= maxLetters;
  });
}

// Words with pictures for picture games: readable ones first, else the key words of known letters.
export function pictureWords(p, n = 1, opts = {}) {
  let pool = readableWords(p, { withPic: true, ...opts });
  if (pool.length < Math.max(n, 4)) {
    const extra = practiceLetters(p).map(l => WORDS.find(w => w.u === l.word)).filter(w => w && w.e);
    pool = [...new Map([...pool, ...extra].map(w => [w.u, w])).values()];
  }
  if (pool.length < 4) pool = WORDS.filter(w => w.e && (!opts.maxLetters || units(w.u).length <= opts.maxLetters));
  return pool;
}

export const pickLetter = (p, letters) => pickWeighted(letters, l => weight(p, letterKey(l)));
export const pickWord = (p, words) => pickWeighted(words, w => weight(p, wordKey(w)));

// Wrong answers: for the big children, letters that look like the right one.
export function wrongLetters(target, pool, n, p) {
  let cands = pool.filter(l => l.id !== target.id);
  if (p && isBig(p)) {
    const sim = SIMILAR.filter(g => g.includes(target.ch)).flat().filter(c => c !== target.ch).map(c => BY_CH[c]).filter(Boolean);
    cands = [...new Set([...shuffle(sim), ...shuffle(cands)])];
  } else cands = shuffle(cands);
  if (cands.length < n) cands = [...cands, ...shuffle(LETTERS.filter(l => l.id !== target.id && !cands.includes(l)))];
  return cands.slice(0, n);
}
export function wrongWords(target, pool, n) {
  let cands = shuffle(pool.filter(w => w.u !== target.u && w.e !== target.e));
  if (cands.length < n) cands = [...cands, ...shuffle(WORDS.filter(w => w.e && w.u !== target.u && w.e !== target.e && !cands.includes(w)))];
  return cands.slice(0, n);
}

// The pieces you tap to build a word: a vowel with its chair (ئا) counts as one piece.
export function units(word) {
  const cs = chars(word);
  const out = [];
  for (let i = 0; i < cs.length; i++) {
    if (cs[i] === HAMZA && cs[i + 1]) { out.push(cs[i] + cs[i + 1]); i++; } else out.push(cs[i]);
  }
  return out;
}

// A picture: an emoji, or a big number.
export function pic(w) {
  if (!w.e) return '';
  return /^\d+$/.test(w.e) ? `<span class="num">${w.e}</span>` : w.e;
}
