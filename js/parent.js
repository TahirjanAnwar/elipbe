// The parents' corner (hold the gear to open): language, children, your voice, the voice file,
// progress, sound effects, and the app's version with the update button.
import { register, go, back, rerender } from './nav.js';
import { t, LANGS, lang, applyLang } from './i18n.js';
import { S, save, addProfile, removeProfile, resetProfile, learnedIds, streak } from './store.js';
import { BY_ID, BY_CH, ORDER, WORDS, SENTENCES, PRAISE, TRY_AGAIN, AVATARS, VOWEL_ORDER, CONSONANT_ORDER } from './data.js';
import { latin, lettersOf, HAMZA } from './uy.js';
import { h, icon, iconBtn, topbar, toast, modal, confirmBox, add } from './ui.js';
import { play, playVoice, hasVoice, ownVoice, builtInCount, voiceCount, allVoiceKeys, startRecording, cleanRecording, saveVoice, deleteVoice, exportVoices, importVoices, stopVoice } from './sound.js';
import { letterKey, wordKey, sylKey } from './learn.js';
import { sentKey } from './read.js';
import { VERSION } from './version.js';
import { updateButton, netStatus, installButton } from './update.js';

// ---------- the gear you have to hold (so little fingers do not open it by accident) ----------
export function holdToOpen(btn, onOpen, ms = 1500) {
  let timer = 0, opened = false;
  btn.style.setProperty('--hold', ms + 'ms');
  btn.addEventListener('pointerdown', () => {
    opened = false;
    btn.classList.add('holding');
    timer = setTimeout(() => { opened = true; btn.classList.remove('holding'); play('tap'); onOpen(); }, ms);
  });
  const stop = () => { clearTimeout(timer); btn.classList.remove('holding'); };
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
  btn.addEventListener('click', () => { if (!opened) toast(t('holdOpen')); });
  btn.addEventListener('contextmenu', e => e.preventDefault());
  return btn;
}

// ---------- add or change a child ----------
export function editProfile(p, onDone) {
  const isNew = !p;
  let age = p ? p.age : 6;
  let avatar = p ? p.avatar : AVATARS[S().profiles.length % AVATARS.length];
  let latinTouched = !isNew;
  const nameIn = h('input', { class: 'input', type: 'text', maxlength: '24', autocomplete: 'off', placeholder: t('name') });
  nameIn.value = p ? p.name : '';
  const latinBox = h('input', { type: 'checkbox' });
  latinBox.checked = p ? !!p.latin : age >= 9;
  latinBox.addEventListener('change', () => { latinTouched = true; });
  const ages = h('div', { class: 'chips' });
  const avs = h('div', { class: 'chips avatars' });
  const paint = () => {
    ages.replaceChildren(...[4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(a =>
      h('button', { class: 'chip' + (a === age ? ' on' : ''), onclick: () => { age = a; if (!latinTouched) latinBox.checked = a >= 9; paint(); } }, String(a))));
    avs.replaceChildren(...AVATARS.map(a =>
      h('button', { class: 'chip av' + (a === avatar ? ' on' : ''), onclick: () => { avatar = a; paint(); } }, a)));
  };
  paint();
  function saveIt() {
    const name = nameIn.value.trim();
    if (!name) { toast(t('nameNeeded')); nameIn.focus(); return; }
    const q = isNew ? addProfile({ name, avatar, age }) : Object.assign(p, { name, avatar, age });
    q.latin = latinBox.checked;
    save();
    close();
    onDone && onDone(q);
  }
  nameIn.addEventListener('keydown', e => { if (e.key === 'Enter') saveIt(); });
  const close = modal(h('div', { class: 'stack' },
    h('h2', {}, isNew ? t('addChild') : t('edit')),
    h('label', { class: 'field' }, h('span', {}, t('name')), nameIn),
    h('div', { class: 'field' }, h('span', {}, t('age')), ages),
    h('div', { class: 'field' }, h('span', {}, t('picture')), avs),
    h('label', { class: 'check' }, latinBox, h('span', {}, h('b', {}, t('latinHelp')), h('br'), h('small', { class: 'muted' }, t('latinHelpNote')))),
    h('div', { class: 'row end' },
      h('button', { class: 'btn ghost', onclick: () => close() }, t('cancel')),
      h('button', { class: 'btn', onclick: saveIt }, icon('check'), ' ', t('save')))));
  setTimeout(() => nameIn.focus(), 60);
}

// ---------- what to record ----------
const rank = u => Math.max(0, ...[...lettersOf(u)].map(c => ORDER.indexOf(BY_CH[c].id)));
function syllableList() {
  const out = [];
  for (const c of CONSONANT_ORDER) for (const v of VOWEL_ORDER) out.push(c + v, HAMZA + v + c);
  return out.map((u, i) => ({ u, i, r: rank(u) })).sort((a, b) => a.r - b.r || a.i - b.i).map(x => x.u);
}
export const CATS = [
  { id: 'letters', title: 'recLetters', max: 4000, items: () => ORDER.map(id => BY_ID[id]).map(l => ({ key: letterKey(l), u: l.name, show: l.alpha, lat: latin(l.name) })) },
  { id: 'words', title: 'recWords', max: 5000, items: () => [...WORDS].sort((a, b) => rank(a.u) - rank(b.u)).map(w => ({ key: wordKey(w), u: w.u, pic: w.e, lat: latin(w.u) })) },
  { id: 'syl', title: 'recSyl', max: 4000, items: () => syllableList().map(u => ({ key: sylKey(u), u, lat: latin(u) })) },
  { id: 'sent', title: 'recSent', max: 10000, items: () => SENTENCES.map(s => ({ key: sentKey(s), u: s.u, pic: s.e, lat: latin(s.u) })) },
  { id: 'praise', title: 'recPraise', max: 4000, items: () => [...PRAISE, TRY_AGAIN].map(x => ({ key: x.k, u: x.u, lat: x.lat })) },
];

// ---------- the recorder ----------
// Goes through the items one by one (only the missing ones), or records a single item.
export function recordWizard(items, { single = false, max = 5000, onClose } = {}) {
  const queue = single ? items : items.filter(it => !hasVoice(it.key));
  if (!queue.length) { toast(t('allRecorded')); return; }
  let i = 0, rec = null, busy = false, autoStop = 0, last = -1;
  const box = h('div', { class: 'recorder' });
  const close = modal(box, {
    wide: true,
    onClose: () => { clearTimeout(autoStop); if (rec) rec.cancel(); rec = null; stopVoice(); onClose && onClose(); },
  });

  function render() {
    box.replaceChildren();
    if (i >= queue.length) {
      box.append(h('p', { class: 'big-text center' }, '✅ ' + t('allRecorded')),
        h('div', { class: 'row center' }, h('button', { class: 'btn', onclick: () => close() }, t('done'))));
      return;
    }
    const it = queue[i];
    const mic = h('button', { class: 'mic-btn' + (rec ? ' on' : ''), 'aria-label': rec ? t('recording') : t('record'), onclick: toggle }, icon(rec ? 'stop' : 'mic'));
    add(box,
      single ? null : h('div', { class: 'muted center' }, `${i + 1} / ${queue.length}`),
      h('div', { class: 'rec-say' }, t('say')),
      it.pic ? h('div', { class: 'rec-pic' }, /^\d+$/.test(it.pic) ? h('span', { class: 'num' }, it.pic) : it.pic) : null,
      h('div', { class: 'ug rec-text', dir: 'rtl' }, it.show || it.u),
      it.show && it.show !== it.u ? h('div', { class: 'ug rec-name', dir: 'rtl' }, it.u) : null,
      h('div', { class: 'lat center' }, it.lat),
      h('div', { class: 'center' }, mic),
      h('p', { class: 'muted center' }, rec ? t('recording') : t('recHint')),
      h('div', { class: 'row center' },
        last >= 0 && !rec ? h('button', { class: 'btn ghost', onclick: () => { i = last; last = -1; render(); } }, icon('refresh'), ' ', t('redo')) : null,
        !single && !rec ? h('button', { class: 'btn ghost', onclick: () => { i++; last = -1; render(); } }, t('skip')) : null,
        rec ? null : h('button', { class: 'btn ghost', onclick: () => close() }, t('done'))));
  }

  async function toggle() {
    if (busy) return;
    busy = true;
    if (!rec) {
      try {
        stopVoice();
        rec = await startRecording();
        autoStop = setTimeout(() => { if (rec) toggle(); }, max);
      } catch { rec = null; toast(t('micError')); }
      busy = false;
      render();
      return;
    }
    clearTimeout(autoStop);
    const r = rec;
    rec = null;
    render();
    try {
      const wav = await cleanRecording(await r.stop());
      const it = queue[i];
      await saveVoice(it.key, wav);
      last = i;
      i++;
      busy = false;
      if (single) { await playVoice(it.key); close(); return; }
      render();
      playVoice(it.key);
    } catch (e) {
      busy = false;
      toast(e && e.message === 'quiet' ? t('tooQuiet') : t('micError'));
      render();
    }
  }
  render();
}

register('voice', (root, { cat }) => {
  const C = CATS.find(c => c.id === cat);
  if (!C) return go('parent', {}, { replace: true });
  const items = C.items();
  const count = h('span', { class: 'pill' });
  root.append(topbar({ title: t(C.title), onBack: back, right: count }));
  const list = h('div', { class: 'vlist' });
  root.append(h('div', { class: 'stack pad' },
    h('p', { class: 'muted' }, t('voiceIntro')),
    h('button', { class: 'btn big', onclick: () => recordWizard(items, { max: C.max, onClose: refresh }) }, icon('mic'), ' ', t('recMissing'))), list);
  function refresh() {
    count.textContent = t('recCount', { n: voiceCount(items.map(x => x.key)), m: items.length });
    list.replaceChildren(...items.map(it => {
      const has = hasVoice(it.key);
      return h('div', { class: 'vrow' + (has ? ' has' : '') },
        h('span', { class: 'vstate' }, has ? '✓' : '·'),
        it.pic ? h('span', { class: 'vpic' }, it.pic) : null,
        h('span', { class: 'ug vtext', dir: 'rtl' }, it.show || it.u),
        h('span', { class: 'vlat' }, it.lat),
        h('span', { class: 'vbtns' },
          has ? iconBtn('play', t('hear'), () => playVoice(it.key)) : null,
          iconBtn('mic', t('record'), () => recordWizard([it], { single: true, max: C.max, onClose: refresh }), 'rec'),
          ownVoice(it.key) ? iconBtn('trash', t('del'), async () => { await deleteVoice(it.key); refresh(); }) : null));
    }));
  }
  refresh();
});

// ---------- the parents' screen ----------
const section = (title, ...kids) => h('section', { class: 'psec card' }, h('h2', {}, title), ...kids);

function kidRow(p) {
  return h('div', { class: 'kid-row' },
    h('span', { class: 'avatar sm' }, p.avatar),
    h('span', { class: 'kid-info' }, h('b', {}, p.name), h('small', { class: 'muted' }, `${t('age')}: ${p.age} · ${t('lettersOf', { n: learnedIds(p).length })}`)),
    h('span', { class: 'kid-btns' },
      iconBtn('edit', t('edit'), () => editProfile(p, rerender)),
      iconBtn('refresh', t('reset'), async () => {
        if (await confirmBox(t('confirmReset', { name: p.name }), t('reset'))) { resetProfile(p); rerender(); }
      }),
      iconBtn('trash', t('del'), async () => {
        if (await confirmBox(t('confirmDelete', { name: p.name }), t('del'))) { removeProfile(p.id); rerender(); }
      })));
}

function progressCard(p) {
  const n = learnedIds(p).length;
  const score = s => s.bad - s.ok / 2;
  const weak = Object.entries(p.stats).filter(([, s]) => s.bad >= 2 && score(s) > 0)
    .sort((a, b) => score(b[1]) - score(a[1])).slice(0, 8).map(([k]) => k);
  const label = k => (k.startsWith('L:') ? (BY_ID[k.slice(2)] || {}).alpha || '?' : k.slice(2));
  return h('div', { class: 'prog' },
    h('div', { class: 'prog-head' }, h('span', { class: 'avatar sm' }, p.avatar), h('b', {}, p.name),
      h('span', { class: 'muted' }, `⭐ ${p.stars}`), streak(p) > 1 ? h('span', { class: 'muted' }, '🔥 ' + t('streak', { n: streak(p) })) : null),
    h('div', { class: 'bar', title: t('lettersOf', { n }) }, h('span', { style: `width:${(n / 32) * 100}%` })),
    h('small', { class: 'muted' }, t('lettersOf', { n })),
    weak.length ? h('div', { class: 'weak' }, h('small', { class: 'muted' }, t('practiceMore')), ...weak.map(k => h('span', { class: 'ug chip-s', dir: 'rtl' }, label(k)))) : null);
}

register('parent', root => {
  root.append(topbar({ title: t('parents'), onBack: back }));
  const page = h('div', { class: 'parent' });
  root.append(page);

  page.append(section(t('language'), h('div', { class: 'seg' }, LANGS.map(L =>
    h('button', { class: 'seg-btn' + (L.id === lang() ? ' on' : ''), onclick: () => { S().settings.lang = L.id; save(); applyLang(); rerender(); } }, L.name)))));

  const kids = S().profiles;
  page.append(section(t('children'),
    h('div', { class: 'kid-list' }, kids.map(kidRow)),
    h('button', { class: 'btn', onclick: () => editProfile(null, () => rerender()) }, icon('plus'), ' ', t('addChild'))));

  page.append(section(t('voice'),
    h('p', { class: 'muted' }, t('voiceIntro')),
    builtInCount() ? h('p', { class: 'muted' }, t('voiceBuiltIn', { n: builtInCount() })) : null,
    h('div', { class: 'vcats' }, CATS.map(C => {
      const keys = C.items().map(x => x.key);
      const n = voiceCount(keys);
      return h('button', { class: 'vcat' + (n === keys.length ? ' full' : ''), onclick: () => go('voice', { cat: C.id }) },
        h('b', {}, t(C.title)), h('small', { class: 'muted' }, t('recCount', { n, m: keys.length })), icon('next', 'flip'));
    }))));

  const fileIn = h('input', { type: 'file', accept: '.json,application/json', hidden: true });
  fileIn.addEventListener('change', async () => {
    const f = fileIn.files && fileIn.files[0];
    fileIn.value = '';
    if (!f) return;
    try { const n = await importVoices(f); toast(t('imported', { n })); rerender(); } catch { toast(t('badFile')); }
  });
  const doExport = async () => {
    if (!allVoiceKeys().length) return toast(t('noRecordings'));
    const blob = await exportVoices();
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: `elipbe-voices-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };
  page.append(section(t('voiceFile'),
    h('p', { class: 'muted' }, t('voiceFileNote')),
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost', onclick: doExport }, icon('download'), ' ', t('exportVoice')),
      h('button', { class: 'btn ghost', onclick: () => fileIn.click() }, icon('upload'), ' ', t('importVoice')),
      fileIn)));

  if (kids.length) page.append(section(t('progress'), h('div', { class: 'progs' }, kids.map(progressCard))));

  const sfxBtn = h('button', { class: 'switch' + (S().settings.sfx ? ' on' : ''), role: 'switch', 'aria-checked': String(!!S().settings.sfx) },
    h('span', { class: 'knob' }), h('span', {}, S().settings.sfx ? t('on') : t('off')));
  sfxBtn.addEventListener('click', () => { S().settings.sfx = !S().settings.sfx; save(); rerender(); play('ok'); });
  page.append(section(t('sfx'), sfxBtn));

  page.append(section(t('app'),
    h('div', { class: 'app-line' }, h('b', {}, 'Elipbe · ', h('span', { class: 'ug' }, 'ئېلىپبە')), h('span', { class: 'muted' }, ` ${t('version')} ${VERSION}`)),
    netStatus(),
    h('div', { class: 'row' }, updateButton(), installButton())));
});

