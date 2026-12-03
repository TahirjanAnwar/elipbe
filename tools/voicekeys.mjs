// The recordings the app plays: letter names, words, syllables, sentences and praise.
// Keep in step with CATS in js/parent.js (what the parents' recorder asks for).
import { LETTERS, WORDS, SENTENCES, PRAISE, TRY_AGAIN, VOWEL_ORDER, CONSONANT_ORDER } from '../js/data.js';
import { HAMZA } from '../js/uy.js';

export function usedVoiceKeys() {
  const keys = [];
  LETTERS.forEach(l => keys.push('L:' + l.id));
  WORDS.forEach(w => keys.push('W:' + w.u));
  for (const c of CONSONANT_ORDER) for (const v of VOWEL_ORDER) keys.push('S:' + c + v, 'S:' + HAMZA + v + c);
  SENTENCES.forEach(s => keys.push('T:' + s.u));
  [...PRAISE, TRY_AGAIN].forEach(x => keys.push(x.k));
  return keys;
}
