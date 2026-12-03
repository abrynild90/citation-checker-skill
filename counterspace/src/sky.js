// ============================================================================
// sky.js: one deep-space backdrop behind the whole page, so the chapters read as one journey through space instead of separate bands (dark theme only; the light
// page hides it in CSS). Two tileable star layers are drawn once on canvases and scroll at different slow rates for depth: a transform on a fixed layer, so only the
// compositor works on scroll. Still when motion is reduced. Decorative: aria-hidden, no pointer events.
// Needs: app.js (REDUCED). Provides: mountSky().
// ============================================================================
import { REDUCED } from './app.js';

function tile(size, count, big, seed) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < count; i++) {
    const x = rnd() * size,
      y = rnd() * size,
      m = rnd(),
      r = big ? (m > 0.92 ? 1.6 : 1.1) : m > 0.97 ? 1 : 0.6,
      a = (big ? 0.45 : 0.22) + rnd() * 0.5,
      t = rnd();
    g.fillStyle = t > 0.86 ? `rgba(255,214,170,${a})` : t > 0.6 ? `rgba(184,212,255,${a})` : `rgba(236,241,255,${a})`;
    // drawn again across each edge it touches, so the tile repeats without a seam
    for (const dx of [0, -size, size]) for (const dy of [0, -size, size]) {
      if (x + dx < -3 || x + dx > size + 3 || y + dy < -3 || y + dy > size + 3) continue;
      g.beginPath();
      g.arc(x + dx, y + dy, r, 0, Math.PI * 2);
      g.fill();
    }
  }
  return c.toDataURL('image/png');
}

export function mountSky() {
  if (document.getElementById('sky')) return;
  const sky = document.createElement('div');
  sky.id = 'sky';
  sky.setAttribute('aria-hidden', 'true');
  const layers = [
    { size: 900, count: 520, big: false, seed: 11, rate: 0.03 },
    { size: 1400, count: 70, big: true, seed: 29, rate: 0.09 },
  ].map((l) => {
    const i = document.createElement('i');
    i.style.backgroundImage = `url(${tile(l.size, l.count, l.big, l.seed)})`;
    i.style.backgroundSize = `${l.size}px ${l.size}px`;
    i.style.height = `calc(100% + ${l.size}px)`;
    sky.append(i);
    return { el: i, ...l };
  });
  document.body.prepend(sky);
  if (REDUCED) return;
  let ticking = false;
  const move = () => {
    ticking = false;
    const y = scrollY;
    for (const l of layers) l.el.style.transform = `translate3d(0,${-((y * l.rate) % l.size)}px,0)`;
  };
  addEventListener('scroll', () => !ticking && ((ticking = true), requestAnimationFrame(move)), { passive: true });
  move();
}
