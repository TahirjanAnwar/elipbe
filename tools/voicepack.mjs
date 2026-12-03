// Builds the voice that comes with the app (the voices/ folder) from voice files saved in the app
// (Parents → Save voice file). When a recording is in more than one file, the last file wins.
//
//   node tools/voicepack.mjs <voice file> [<voice file> ...]
//
// Needs ffmpeg. Keeps only the recordings the app plays, turns them into small MP3s and puts
// them in one file whose name holds a hash of its content (so phones download it again only
// when it changes), writes voices/voices.json (where each recording is in that file), and puts
// the new file name into sw.js. Then release as usual: new version number, check, push.
import { readFileSync, writeFileSync, readdirSync, unlinkSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { usedVoiceKeys } from './voicekeys.mjs';

const run = promisify(execFile);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const inputs = process.argv.slice(2);
if (!inputs.length) {
  console.log('Usage: node tools/voicepack.mjs <voice file> [<voice file> ...]');
  process.exit(1);
}

const items = {};
for (const f of inputs) {
  const d = JSON.parse(readFileSync(f, 'utf8'));
  if (!d || d.format !== 'elipbe-voices' || !d.items) throw new Error(`${f} is not an Elipbe voice file`);
  Object.assign(items, d.items);
}
const used = usedVoiceKeys();
const keep = used.filter(k => items[k]);
const leftOut = Object.keys(items).filter(k => !used.includes(k));
const missing = used.filter(k => !items[k]);

// Recording → MP3: mono, 22 kHz, 48 kbit/s (clear speech, about 6 KB a second), no tags.
const tmp = mkdtempSync(join(tmpdir(), 'elipbe-voicepack-'));
const mp3 = new Array(keep.length);
try {
  let next = 0;
  const worker = async () => {
    while (next < keep.length) {
      const i = next++;
      const src = join(tmp, `${i}.in`), out = join(tmp, `${i}.mp3`);
      writeFileSync(src, Buffer.from(items[keep[i]].data, 'base64'));
      await run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-map_metadata', '-1',
        '-ac', '1', '-ar', '22050', '-c:a', 'libmp3lame', '-b:a', '48k', '-id3v2_version', '0', '-write_id3v1', '0', out]);
      mp3[i] = readFileSync(out);
    }
  };
  await Promise.all([1, 2, 3, 4].map(worker));
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

const pack = Buffer.concat(mp3);
const name = `voices-${createHash('sha256').update(pack).digest('hex').slice(0, 8)}.mp3`;
const dir = join(ROOT, 'voices');
mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir)) if (/^voices-[0-9a-f]{8}\.mp3$/.test(f) && f !== name) unlinkSync(join(dir, f));
writeFileSync(join(dir, name), pack);

// voices.json: one recording per line, so changes are easy to see.
let at = 0;
const lines = keep.map((k, i) => { const line = `    ${JSON.stringify(k)}: [${at}, ${mp3[i].length}]`; at += mp3[i].length; return line; });
writeFileSync(join(dir, 'voices.json'),
  `{\n  "file": ${JSON.stringify(name)},\n  "type": "audio/mpeg",\n  "items": {\n${lines.join(',\n')}\n  }\n}\n`);

const swPath = join(ROOT, 'sw.js');
const sw = readFileSync(swPath, 'utf8');
const packLine = /^(\s+)'voices\/voices-[0-9a-f]{8}\.mp3',$/m;
const jsonLine = /^(\s+)'voices\/voices\.json',$/m;
const newSw = packLine.test(sw) ? sw.replace(packLine, `$1'voices/${name}',`)
  : jsonLine.test(sw) ? sw.replace(jsonLine, `$1'voices/voices.json',\n$1'voices/${name}',`) : null;
if (newSw === null) console.log(`! Add 'voices/voices.json' and 'voices/${name}' to FILES in sw.js.`);
else writeFileSync(swPath, newSw);

console.log(`${keep.length} recordings → voices/${name} (${(pack.length / 1048576).toFixed(2)} MB)`);
if (leftOut.length) console.log(`Left out (the app does not use them): ${leftOut.join('  ')}`);
if (missing.length) console.log(`Still without a built-in voice (${missing.length}): ${missing.join('  ')}`);
