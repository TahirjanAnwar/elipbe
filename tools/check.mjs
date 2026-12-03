// Checks Elipbe before a release: the Uyghur data, the UI texts, and that the version
// and the offline file list in sw.js match the files in the folder.  Run: node tools/check.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(ROOT, f), 'utf8');
let errors = 0;
const bad = msg => { errors++; console.log('  ✗ ' + msg); };
const warn = msg => console.log('  ! ' + msg);

// i18n.js reads saved settings when it loads; give it an empty store.
const mem = {};
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } } });

const D = await import('../js/data.js');
const { usedVoiceKeys } = await import('./voicekeys.mjs');
const U = await import('../js/uy.js');
const I = await import('../js/i18n.js');

console.log('Letters and words');
const ids = D.GROUPS.flatMap(g => g.ids);
if (ids.length !== 32 || new Set(ids).size !== 32) bad(`the groups must hold the 32 letters once each (${ids.length})`);
for (const l of D.LETTERS) {
  if (!ids.includes(l.id)) bad(`letter ${l.id} is in no group`);
  if (![...l.word].includes(l.ch)) bad(`key word ${l.word} does not contain ${l.ch}`);
  if (!D.WORD[l.word]) bad(`key word ${l.word} is not in the word list`);
  if (l.v && l.alpha !== U.HAMZA + l.ch) bad(`vowel ${l.id} should be written ${U.HAMZA + l.ch}`);
}
const okChar = c => U.isLetter(c);
const seen = new Set();
for (const w of D.WORDS) {
  if (seen.has(w.u)) bad(`word twice: ${w.u}`);
  seen.add(w.u);
  for (const c of w.u) if (!okChar(c)) bad(`word ${w.u}: not a Uyghur letter: U+${c.codePointAt(0).toString(16)}`);
  const syl = U.syllables(w.u);
  if (syl.join('') !== w.u) bad(`syllables of ${w.u} do not join back`);
  for (const s of syl) if ([...s].filter(c => U.isVowel(c)).length !== 1) bad(`syllable ${s} of ${w.u} must have one vowel`);
  if (!w.m || !w.m.en || !w.m.nl || !w.m.tr || !w.m.ar) bad(`word ${w.u} needs all 4 meanings`);
}
for (const s of D.SENTENCES) for (const c of s.u) if (!okChar(c) && !' .،؟!'.includes(c)) bad(`sentence "${s.u}": odd character U+${c.codePointAt(0).toString(16)}`);
let known = new Set();
D.GROUPS.forEach((g, i) => {
  g.ids.forEach(id => known.add(D.BY_ID[id].ch));
  for (const c of U.lettersOf(g.word)) if (!known.has(c)) bad(`group ${i + 1} word ${g.word} uses ${c}, not learned yet`);
});
console.log(`  ${D.LETTERS.length} letters, ${D.WORDS.length} words (${D.WORDS.filter(w => w.e).length} with pictures), ${D.SENTENCES.length} sentences`);

console.log('UI texts');
const keys = Object.keys(I.T);
for (const k of keys) if (I.T[k].length !== 5 || I.T[k].some(s => !s)) bad(`text "${k}" needs 5 languages`);
const used = new Set();
for (const f of readdirSync(join(ROOT, 'js'))) {
  const src = read('js/' + f);
  for (const m of src.matchAll(/\bt\('(\w+)'/g)) used.add(m[1]);
  for (const m of src.matchAll(/dual\('[^']*', '(\w+)'\)/g)) used.add(m[1]);
  for (const m of src.matchAll(/\b(?:title|sub): '(\w+)'/g)) used.add(m[1]);
  for (const m of src.matchAll(/tile\('[^']*', '[^']*', '(\w+)'/g)) used.add(m[1]);
  for (const m of src.matchAll(/\['(\w+)', '[^']{1,3}'\]/g)) used.add(m[1]);
}
for (const k of used) if (!I.T[k]) bad(`text "${k}" is used but missing in i18n.js`);
console.log(`  ${keys.length} texts, ${used.size} used`);

console.log('Version and offline files');
const v1 = read('js/version.js').match(/VERSION = '([\d.]+)'/)[1];
const v2 = JSON.parse(read('version.json')).version;
const sw = read('sw.js');
const v3 = sw.match(/VERSION = '([\d.]+)'/)[1];
if (v1 !== v2 || v1 !== v3) bad(`versions differ: version.js ${v1}, version.json ${v2}, sw.js ${v3}`);
const files = [...sw.matchAll(/^\s+'([^']+)',$/gm)].map(m => m[1]);
for (const f of files) if (f !== './' && !existsSync(join(ROOT, f))) bad(`sw.js lists a missing file: ${f}`);
const need = [
  'index.html', 'manifest.webmanifest',
  ...readdirSync(join(ROOT, 'js')).map(f => 'js/' + f),
  ...readdirSync(join(ROOT, 'css')).map(f => 'css/' + f),
  ...readdirSync(join(ROOT, 'fonts')).filter(f => f.endsWith('.ttf')).map(f => 'fonts/' + f),
  ...readdirSync(join(ROOT, 'icons')).map(f => 'icons/' + f),
  ...(existsSync(join(ROOT, 'voices')) ? readdirSync(join(ROOT, 'voices')).map(f => 'voices/' + f) : []),
];
for (const f of need) if (!files.includes(f)) bad(`sw.js does not keep ${f} for offline use`);
console.log(`  version ${v1}, ${files.length} files kept offline`);

console.log('Built-in voice');
if (existsSync(join(ROOT, 'voices/voices.json'))) {
  const vj = JSON.parse(read('voices/voices.json'));
  const packFile = join(ROOT, 'voices', vj.file || '-');
  const size = existsSync(packFile) ? statSync(packFile).size : -1;
  if (size < 0) bad(`voices.json names a missing file: ${vj.file}`);
  const usedKeys = new Set(usedVoiceKeys());
  const unused = [];
  for (const [k, [a, n]] of Object.entries(vj.items)) {
    if (!usedKeys.has(k)) unused.push(k);
    if (!(a >= 0 && n > 0 && a + n <= size)) bad(`built-in voice ${k} lies outside ${vj.file}`);
  }
  if (unused.length) warn(`not used by the app any more (run tools/voicepack.mjs again): ${unused.join('  ')}`);
  const without = [...usedKeys].filter(k => !vj.items[k]);
  console.log(`  ${Object.keys(vj.items).length} recordings in ${vj.file} (${(size / 1048576).toFixed(1)} MB)`);
  if (without.length) console.log(`  without a built-in voice (${without.length}): ${without.join('  ')}`);
} else console.log('  none (the app asks the parents to record)');

console.log(errors ? `\n${errors} problem(s) found.` : '\nAll good.');
process.exit(errors ? 1 : 0);
