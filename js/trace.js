// Tracing: a dotted letter (UKIJ Elipbe Chekitlik) that the child draws over with a finger.
// The solid UKIJ Elipbe letter has the same shape; it is used to check how well the finger followed it.
import { h, icon } from './ui.js';
import { t } from './i18n.js';

const DOTTED = '"Elipbe Dotted"';
const SOLID = '"Elipbe Solid"';

export function traceBoard(text, { big = false, onDone } = {}) {
  const wrap = h('div', { class: 'trace' });
  const canvas = h('canvas', { class: 'trace-canvas', 'aria-label': t('traceHint') });
  const hint = h('p', { class: 'muted center' }, t('traceHint'));
  const clearBtn = h('button', { class: 'btn ghost' }, icon('eraser'), ' ', t('clear'));
  wrap.append(hint, h('div', { class: 'trace-box' }, canvas, h('div', { class: 'trace-arrow', 'aria-hidden': 'true' }, '←')), h('div', { class: 'row center' }, clearBtn));

  const ctx = canvas.getContext('2d');
  let size = 0, dpr = 1, mask = null, fat = null, maskCount = 0, drawing = false, last = null, done = false;
  let strokes = [];

  // Size and place the letter so it fills the board (measured on the solid letter, used for both fonts).
  let L = { px: 100, x: 0, y: 0 };
  function layout() {
    const c = document.createElement('canvas').getContext('2d');
    font(c, SOLID, 100);
    const m = c.measureText(text);
    const w = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) || 60;
    const hh = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) || 80;
    const k = Math.min((size * 0.72) / hh, (size * 0.8) / w);
    L = {
      px: 100 * k,
      x: size / 2 - ((m.actualBoundingBoxRight - m.actualBoundingBoxLeft) * k) / 2,
      y: size / 2 + ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * k) / 2,
    };
  }
  function font(c, family, px) {
    c.font = `${px}px ${family}`;
    c.direction = 'rtl';
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
  }

  function setup() {
    const cssSize = Math.min(420, wrap.clientWidth || 340, Math.max(240, window.innerHeight * 0.48));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    size = Math.round(cssSize * dpr);
    canvas.width = canvas.height = size;
    canvas.style.width = canvas.style.height = cssSize + 'px';
    layout();
    // what the finger has to cover (the solid letter) and where it may go (the letter plus a margin)
    const mk = pad => {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const g = c.getContext('2d');
      font(g, SOLID, L.px);
      g.fillStyle = '#000';
      g.fillText(text, L.x, L.y);
      if (pad) { g.lineWidth = pad; g.strokeStyle = '#000'; g.lineJoin = 'round'; g.strokeText(text, L.x, L.y); }
      return g.getImageData(0, 0, size, size).data;
    };
    mask = mk(0);
    fat = mk(size * 0.16);
    maskCount = 0;
    for (let i = 3; i < mask.length; i += 16) if (mask[i] > 100) maskCount++;
    redraw();
  }

  function redraw() {
    ctx.clearRect(0, 0, size, size);
    font(ctx, DOTTED, L.px);
    ctx.fillStyle = '#9AA7B8';
    ctx.fillText(text, L.x, L.y);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = done ? '#22B573' : '#FF7A2E';
    ctx.lineWidth = size * 0.07;
    for (const s of strokes) {
      ctx.beginPath();
      s.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      if (s.length === 1) ctx.lineTo(s[0].x + 0.1, s[0].y);
      ctx.stroke();
    }
  }

  function check() {
    const d = ctx.getImageData(0, 0, size, size).data;
    let covered = 0, ink = 0, outside = 0;
    for (let i = 0; i < d.length; i += 16) {
      const orange = d[i] > 200 && d[i + 1] > 90 && d[i + 1] < 160 && d[i + 2] < 90;
      if (!orange) continue;
      ink++;
      if (mask[i + 3] > 100) covered++;
      if (fat[i + 3] < 50) outside++;
    }
    const cover = maskCount ? covered / maskCount : 0;
    const spill = ink ? outside / ink : 1;
    return cover >= (big ? 0.78 : 0.68) && spill <= (big ? 0.3 : 0.4);
  }

  const pos = e => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr };
  };
  canvas.addEventListener('pointerdown', e => {
    if (done) return;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    drawing = true;
    last = pos(e);
    strokes.push([last]);
    redraw();
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    const p = pos(e);
    if (Math.hypot(p.x - last.x, p.y - last.y) < 2) return;
    strokes.at(-1).push(p);
    last = p;
    redraw();
  });
  const up = () => {
    if (!drawing) return;
    drawing = false;
    if (check()) {
      done = true;
      redraw();
      onDone && onDone();
    }
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  clearBtn.addEventListener('click', () => { if (done) return; strokes = []; redraw(); });

  // wait for the fonts, then draw at the size the screen allows
  Promise.all([document.fonts.load(`40px ${DOTTED}`, text), document.fonts.load(`40px ${SOLID}`, text)])
    .catch(() => {})
    .then(() => requestAnimationFrame(setup));
  const onResize = () => { if (!done) { strokes = []; setup(); } };
  window.addEventListener('resize', onResize);
  wrap.cleanup = () => window.removeEventListener('resize', onResize);
  return wrap;
}
