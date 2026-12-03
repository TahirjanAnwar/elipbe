// Sounds: little game effects (made in code, no files), playing the parent's recordings (built in,
// or made on this device), and recording new ones (cleaned up and saved as small WAV files).
import { S, voiceGet, voicePut, voiceDel, voiceKeys } from './store.js';

let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12, endFreq) {
  const a = ac();
  const o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime + at);
  if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, a.currentTime + at + dur);
  g.gain.setValueAtTime(0.0001, a.currentTime + at);
  g.gain.exponentialRampToValueAtTime(gain, a.currentTime + at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + at + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + at);
  o.stop(a.currentTime + at + dur + 0.05);
}

export const sfx = {
  ok() { tone(784, 0, 0.14); tone(1175, 0.1, 0.22); },
  bad() { tone(260, 0, 0.22, 'triangle', 0.1, 170); },
  pop() { tone(900, 0, 0.08, 'square', 0.06, 300); },
  tap() { tone(660, 0, 0.05, 'sine', 0.05); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.25, 'triangle', 0.1)); },
};
export function play(name) {
  if (!S().settings.sfx) return;
  try { sfx[name](); } catch { /* audio not ready yet */ }
}

// ---------- recordings ----------
// Two kinds: the voice that comes with the app (voices/, made from a parent's recordings with
// tools/voicepack.mjs) and recordings made on this device. A recording made here is played first.
let keys = new Set();
let pack = { items: {} };
let packAudio = null;
async function loadPack() {
  try {
    const r = await fetch('voices/voices.json');
    if (r.ok) pack = await r.json();
  } catch { /* first visit without internet: no built-in voice yet */ }
}
const packData = () => packAudio || (packAudio = fetch('voices/' + pack.file)
  .then(r => { if (!r.ok) throw new Error('voices ' + r.status); return r.arrayBuffer(); })
  .catch(e => { packAudio = null; throw e; }));
async function builtIn(key) {
  const at = pack.items[key];
  if (!at) return null;
  return new Blob([new Uint8Array(await packData(), at[0], at[1])], { type: pack.type || 'audio/mpeg' });
}

export async function loadVoiceKeys() {
  const own = (async () => { try { return new Set(await voiceKeys()); } catch { return new Set(); } })();
  [keys] = await Promise.all([own, pack.file ? null : loadPack()]);
  // When the app is on the device, get the built-in voice ready now, so the first tap plays at once.
  if (pack.file && navigator.serviceWorker && navigator.serviceWorker.controller) packData().catch(() => {});
}
export const hasVoice = key => keys.has(key) || !!pack.items[key];
export const ownVoice = key => keys.has(key);
export const builtInCount = () => Object.keys(pack.items).length;
export const anyVoice = () => keys.size > 0 || builtInCount() > 0;
export const voiceCount = list => list.filter(hasVoice).length;
export const allVoiceKeys = () => [...keys]; // only the recordings made on this device

let current = null;
export function stopVoice() {
  if (current) { current.pause(); current = null; }
}
// Plays a recording; resolves when it has finished (false when there is none).
export async function playVoice(key) {
  let blob = null;
  try { blob = (keys.has(key) && await voiceGet(key)) || await builtIn(key); } catch { blob = null; }
  if (!blob) return false;
  stopVoice();
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  current = audio;
  return new Promise(resolve => {
    const end = () => { URL.revokeObjectURL(url); if (current === audio) current = null; resolve(true); };
    audio.onended = end;
    audio.onerror = end;
    audio.play().catch(end);
  });
}

export async function saveVoice(key, wavBlob) {
  await voicePut(key, wavBlob);
  keys.add(key);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
export async function deleteVoice(key) {
  await voiceDel(key);
  keys.delete(key);
}

// Starts the microphone. Returns { stop(): Promise<Blob>, cancel() }.
export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  const mime = types.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  rec.start();
  const close = () => stream.getTracks().forEach(tr => tr.stop());
  return {
    stop: () => new Promise(resolve => {
      rec.onstop = () => { close(); resolve(new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' })); };
      rec.stop();
    }),
    cancel: () => { try { rec.stop(); } catch { /* already stopped */ } close(); },
  };
}

// Turns a raw recording into a short, clean WAV: silence cut off, mono, 22 kHz, even loudness.
export async function cleanRecording(blob) {
  const a = ac();
  const buf = await blob.arrayBuffer();
  const audio = await new Promise((resolve, reject) => {
    const p = a.decodeAudioData(buf, resolve, reject);
    if (p && p.then) p.then(resolve, reject);
  });
  const sr = audio.sampleRate;
  const n = audio.length;
  const mono = new Float32Array(n);
  for (let c = 0; c < audio.numberOfChannels; c++) {
    const d = audio.getChannelData(c);
    for (let i = 0; i < n; i++) mono[i] += d[i] / audio.numberOfChannels;
  }
  const win = Math.max(1, Math.floor(sr * 0.01));
  const rms = [];
  let peak = 0;
  for (let i = 0; i < n; i += win) {
    let s = 0;
    for (let j = i; j < Math.min(n, i + win); j++) { s += mono[j] * mono[j]; peak = Math.max(peak, Math.abs(mono[j])); }
    rms.push(Math.sqrt(s / win));
  }
  const maxRms = Math.max(...rms, 0);
  if (peak < 0.02 || maxRms < 0.008) throw new Error('quiet');
  const thr = Math.max(0.004, maxRms * 0.12);
  let first = rms.findIndex(v => v > thr);
  let last = rms.length - 1 - [...rms].reverse().findIndex(v => v > thr);
  let start = Math.max(0, first * win - Math.floor(sr * 0.08));
  let end = Math.min(n, (last + 1) * win + Math.floor(sr * 0.14));
  if (end - start < sr * 0.15) throw new Error('quiet');

  const outRate = 22050;
  const seg = mono.subarray(start, end);
  const len = Math.max(1, Math.ceil(seg.length * outRate / sr));
  const off = new OfflineAudioContext(1, len, outRate);
  const src = off.createBufferSource();
  const b = off.createBuffer(1, seg.length, sr);
  b.copyToChannel(seg, 0);
  src.buffer = b;
  src.connect(off.destination);
  src.start();
  const out = (await off.startRendering()).getChannelData(0);

  let pk = 0;
  for (const v of out) pk = Math.max(pk, Math.abs(v));
  const gain = pk > 0 ? 0.9 / pk : 1;
  const fade = Math.floor(outRate * 0.01);
  for (let i = 0; i < out.length; i++) {
    let g = gain;
    if (i < fade) g *= i / fade;
    if (i > out.length - fade) g *= (out.length - i) / fade;
    out[i] *= g;
  }
  return wav(out, outRate);
}

function wav(samples, rate) {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buf], { type: 'audio/wav' });
}

// ---------- voice file (move recordings between devices) ----------
const b64 = async blob => {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
export async function exportVoices() {
  const items = {};
  for (const k of keys) {
    const blob = await voiceGet(k);
    if (blob) items[k] = { type: blob.type || 'audio/wav', data: await b64(blob) };
  }
  return new Blob([JSON.stringify({ format: 'elipbe-voices', version: 1, items })], { type: 'application/json' });
}
export async function importVoices(file) {
  const data = JSON.parse(await file.text());
  if (!data || data.format !== 'elipbe-voices' || !data.items) throw new Error('format');
  let n = 0;
  for (const [k, it] of Object.entries(data.items)) {
    const bin = atob(it.data);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    await saveVoice(k, new Blob([bytes], { type: it.type || 'audio/wav' }));
    n++;
  }
  return n;
}
