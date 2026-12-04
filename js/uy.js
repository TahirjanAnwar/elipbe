// Uyghur script helpers: letter joining, the four letter shapes, syllables, Latin (ULY) and coloured pieces.

export const ZWJ = '‍';
export const HAMZA = 'ئ';

// Letters that join to the next letter (dual-joining) and letters that never do (right-joining).
const DUAL = new Set([...'ئبپتجچخسشغفقكگڭلمنھېىي']);
const RIGHT = new Set([...'اەدرزژوۇۆۈۋ']);
export const VOWELS = new Set([...'اەوۇۆۈېى']);

const LAT = {
  'ا': 'a', 'ە': 'e', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ج': 'j', 'چ': 'ch', 'خ': 'x', 'د': 'd', 'ر': 'r',
  'ز': 'z', 'ژ': 'zh', 'س': 's', 'ش': 'sh', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'گ': 'g', 'ڭ': 'ng',
  'ل': 'l', 'م': 'm', 'ن': 'n', 'ھ': 'h', 'و': 'o', 'ۇ': 'u', 'ۆ': 'ö', 'ۈ': 'ü', 'ۋ': 'w', 'ې': 'é',
  'ى': 'i', 'ي': 'y', '،': ',', '؟': '?', '؛': ';',
};

export const isLetter = c => DUAL.has(c) || RIGHT.has(c);
export const isVowel = c => VOWELS.has(c);
export const chars = s => [...s];

// The four shapes of a letter, built with zero-width joiners so every browser shows them.
export function forms(ch) {
  if (DUAL.has(ch)) return { alone: ch, start: ch + ZWJ, middle: ZWJ + ch + ZWJ, end: ZWJ + ch };
  return { alone: ch, start: ch, middle: ZWJ + ch, end: ZWJ + ch };
}

// A vowel's shapes in words, as the Uyghur first-reading books show them, with and without the
// chair ئ (a vowel that starts a word or a syllable sits on it: ئالما، ئۈنئالغۇ). In groups:
// ا ە و ۇ ۆ ۈ never join the next letter, so they have 4 shapes: ئا ا ـا ـئا.
// ې ى do, so they have 8, in pairs: ئىـ ىـ | ـىـ ـئىـ | ـى ى | ـئى ئى.
export function vowelForms(ch) {
  const H = HAMZA, J = ZWJ;
  if (!DUAL.has(ch)) return [[['start', H + ch], ['alone', ch], ['joined', J + ch], ['middle', J + H + ch]]];
  return [
    [['start', H + ch + J], ['start', ch + J]],
    [['middle', J + ch + J], ['middle', J + H + ch + J]],
    [['end', J + ch], ['alone', ch]],
    [['end', J + H + ch], ['alone', H + ch]],
  ];
}

// Uyghur Latin (ULY) for a word or sentence.
export function latin(text) {
  const cs = chars(text);
  let out = '';
  cs.forEach((c, i) => {
    if (c === HAMZA) { if (i > 0 && isLetter(cs[i - 1])) out += "'"; return; }
    out += LAT[c] ?? c;
  });
  return out;
}

// Split a word into syllables. Every syllable has one vowel (all vowels are written in Uyghur),
// and the consonant just before a vowel starts that vowel's syllable: ئال·ما, كى·تاب, سا·ئەت.
export function syllables(word) {
  const cs = chars(word);
  const v = [];
  cs.forEach((c, i) => { if (VOWELS.has(c)) v.push(i); });
  if (v.length <= 1) return [word];
  const out = [];
  let start = 0;
  for (let k = 1; k < v.length; k++) {
    const cut = v[k] - v[k - 1] > 1 ? v[k] - 1 : v[k];
    out.push(cs.slice(start, cut).join(''));
    start = cut;
  }
  out.push(cs.slice(start).join(''));
  return out;
}

export const isOpen = syl => VOWELS.has(chars(syl).at(-1));

// The letters a word is made of (the hamza chair does not count as a letter to learn).
export const lettersOf = word => new Set(chars(word).filter(c => isLetter(c) && c !== HAMZA));

export function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// One coloured piece of a word, glued to its neighbours with joiners so the letters stay connected
// even though the piece is a separate <span>.
function piece(cs, a, b, cls, style) {
  let s = cs.slice(a, b).join('');
  if (a > 0 && DUAL.has(cs[a - 1]) && isLetter(cs[a])) s = ZWJ + s;
  if (b < cs.length && DUAL.has(cs[b - 1]) && isLetter(cs[b])) s += ZWJ;
  return `<span class="${cls}"${style ? ` style="${style}"` : ''}>${esc(s)}</span>`;
}

// Coloured pieces only work where the browser keeps a word joined across <span>s. app.js checks
// this once at start; where it does not, words are shown whole, in one colour, so they stay readable.
let piecesOK = true;
export const setPiecesOK = ok => { piecesOK = ok; };
const whole = (word, color) => `<span class="pc"${color ? ` style="color:${color}"` : ''}>${esc(word)}</span>`;

// Colours for the pieces: picked at random for every card. Neighbours are always clearly
// different colours (far apart on the colour wheel), so the pieces stand out.
export const PALETTE = ['#E53935', '#1E6FD9', '#2E9E44', '#8E24AA', '#EF6C00', '#00897B', '#D81B60', '#6D4C41', '#3949AB'];
function hue(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  if (!d) return 0;
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
const far = (a, b) => { const d = Math.abs(hue(a) - hue(b)); return Math.min(d, 360 - d) >= 60; };
export function randomColors(n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const pool = [...PALETTE].sort(() => Math.random() - 0.5);
    const prev = out[i - 1];
    out.push(pool.find(c => !prev || (far(c, prev) && !out.slice(-3).includes(c))) || pool.find(c => c !== prev));
  }
  return out;
}

// ل followed by ا is written as one joined shape: لا. A coloured piece must never cut between the two,
// or the browser draws two loose letters instead of لا.
const lamAlef = (cs, i) => cs[i] === 'ل' && cs[i + 1] === 'ا';

// Groups of letter indexes for a word: each run of vowel (with its chair) or consonants.
// The ل of لا goes with its vowel, so لا stays one piece.
function vowelRuns(cs) {
  const kind = cs.map((c, i) => (VOWELS.has(c) || (c === HAMZA && VOWELS.has(cs[i + 1])) || lamAlef(cs, i)) ? 'v' : 'c');
  const runs = [];
  kind.forEach((k, i) => {
    if (runs.length && runs.at(-1).k === k) runs.at(-1).b = i + 1;
    else runs.push({ k, a: i, b: i + 1 });
  });
  return runs;
}

// A word with vowels in one colour and consonants in another (Join & read levels 1 to 3).
export function colorVowels(word, colors = randomColors(2)) {
  if (!piecesOK) return whole(word, colors[0]);
  const cs = chars(word);
  return vowelRuns(cs).map(r => piece(cs, r.a, r.b, 'pc', `color:${r.k === 'v' ? colors[0] : colors[1]}`)).join('');
}

// A word with every syllable in its own colour (levels 4 to 6 and sentences).
export function colorSyllables(word, colors) {
  if (!piecesOK) return whole(word, (colors || randomColors(1))[0]);
  const cs = chars(word);
  const syl = syllables(word);
  colors = colors || randomColors(syl.length);
  let a = 0;
  return syl.map((s, i) => {
    const b = a + chars(s).length;
    const html = piece(cs, a, b, 'pc', `color:${colors[i % colors.length]}`);
    a = b;
    return html;
  }).join('');
}

// A sentence: each word coloured by syllables, spaces and punctuation kept.
export function colorSentence(text) {
  return text.split(/(\s+|[.،؟!])/).map(part => {
    if (!part) return '';
    if (/^\s+$/.test(part)) return ' ';
    if (/^[.،؟!]$/.test(part)) return esc(part);
    return colorSyllables(part);
  }).join('');
}

// A word with one letter highlighted (for a vowel, its chair ئ is highlighted too;
// in لا both letters light up, because لا is one shape).
export function highlight(word, ch, cls = 'hl') {
  if (!piecesOK) return whole(word);
  const cs = chars(word);
  const hit = cs.map((c, i) => c === ch || (c === HAMZA && cs[i + 1] === ch && VOWELS.has(ch)));
  cs.forEach((c, i) => { if (lamAlef(cs, i) && (hit[i] || hit[i + 1])) hit[i] = hit[i + 1] = true; });
  const runs = [];
  hit.forEach((on, i) => {
    if (runs.length && runs.at(-1).on === on) runs.at(-1).b = i + 1;
    else runs.push({ on, a: i, b: i + 1 });
  });
  return runs.map(r => piece(cs, r.a, r.b, r.on ? cls : '')).join('');
}

// Plain Uyghur text in a right-to-left span.
export const ug = (text, cls = '') => `<span class="ug ${cls}" dir="rtl">${esc(text)}</span>`;
