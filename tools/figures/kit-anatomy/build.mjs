// Схема «из чего состоит набор»: четыре слоя, по одному SVG на слой.
// Геометрия — набор Anatomy (MIT), см. tools/figures/README.md.
// Запуск: node tools/figures/kit-anatomy/build.mjs [папка]
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as k from '../vendor/iso-kit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.argv[2] ?? join(here, '../../../apps/web/public/landing/anatomy'));

const WIDTH = 480;
const HEIGHT = 600;
/** Высота низа каждого слоя в разобранном виде, снизу вверх. */
const LEVEL = { box: 0, notebook: 96, tumbler: 150, shirt: 296 };
const BOX = { x: -90, y: -66, w: 180, d: 132, r: 6 };
const P = k.fitProjection(
  [
    ...k.boxCorners(BOX, -2, 0),
    ...k.boxCorners({ ...BOX, x: -58, w: 116, y: -50, d: 100 }, 300, 314),
  ],
  WIDTH,
  HEIGHT,
  {
    pad: 34,
    azimuth: 42,
  },
);

const solid = (paths, style) => k.solidSvg(paths, style);
const line = (d, style) => k.lineSvg(d, style);
const at = (point) => k.iso(point, P);

// Токены QAJET: ink #14141A, purple #6C5DD3, purple-10 #EDEBFB. Градиентов и теней нет.
const CSS = `
.iso-fill,.iso-top{fill:#fff;stroke:none}.iso-shade{stroke:none}
.iso-shade[data-shade="0"]{fill:#d9d7ea}.iso-shade[data-shade="1"]{fill:#e4e2f2}
.iso-shade[data-shade="2"]{fill:#efeef8}.iso-shade[data-shade="3"]{fill:#f7f6fc}
.iso-line{fill:none;stroke:#14141a;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}
.iso-line[data-tone="mid"]{stroke:#14141a99}.iso-line[data-tone="lo"]{stroke:#14141a59}
.iso-line[data-tone="faint"]{stroke:#14141a2e}
.accent .iso-fill,.accent .iso-top{fill:#6c5dd3}
.accent .iso-shade[data-shade="0"]{fill:#4a3da8}.accent .iso-shade[data-shade="1"]{fill:#5547b8}
.accent .iso-shade[data-shade="2"]{fill:#6052c7}.accent .iso-shade[data-shade="3"]{fill:#6c5dd3}
.tint .iso-fill,.tint .iso-top{fill:#edebfb}
.mark{fill:none;stroke:#6c5dd3;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.accent .mark{stroke:#fff}`;

/** Знак логотипа на верхней грани: кольцо и хвостик буквы Q. */
function logo(x, y, r, z) {
  const tail = k.lineOnTop([x + r * 0.35, y + r * 0.35], [x + r * 1.1, y + r * 1.1], z, P);
  return `<path class="mark" d="${k.ring(x, y, r, z, P, 40)}${tail}"/>`;
}

function box() {
  const z = LEVEL.box;
  const wall = 5;
  const tall = 58;
  const { x, y, w, d } = BOX;
  const side = (plan) => solid(k.slabOf({ r: 0.6, ...plan }, z, tall, P, 2), { tone: 'hi' });
  const walls = [
    { x, y, w: wall, d },
    { x, y, w, d: wall },
    { x, y: y + d - wall, w, d: wall },
    { x: x + w - wall, y, w: wall, d },
  ].sort((a, b) => depth(a) - depth(b));
  const floor = k.insetPlan(BOX, 8);
  return [
    side(walls[0]),
    side(walls[1]),
    `<g class="tint">${solid(k.slabOf({ ...floor, r: 1 }, z, 2, P, 2), { tone: 'lo' })}</g>`,
    side(walls[2]),
    side(walls[3]),
  ].join('');
}
function depth(plan) {
  return k.depthOf([plan.x + plan.w / 2, plan.y + plan.d / 2, 0], P);
}

function notebook() {
  const z = LEVEL.notebook;
  const cover = { x: -62, y: -44, w: 124, d: 88, r: 5 };
  const pages = { x: -60, y: -42, w: 119, d: 84, r: 3 };
  const seams = [3, 5, 7].map((dz) => k.sideSeam(pages, z + 2 + dz, P, 3)).join('');
  const band = { x: 40, y: -44.4, w: 5, d: 88.8, r: 0.4 };
  return [
    `<g class="accent">${solid(k.slabOf(cover, z, 2.4, P, 4), { tone: 'hi' })}</g>`,
    solid(k.slabOf(pages, z + 2.4, 9, P, 3), {
      tone: 'mid',
      inner: line(seams, { tone: 'faint' }),
    }),
    `<g class="accent">${solid(k.slabOf(cover, z + 11.4, 2.4, P, 4), { tone: 'hi' })}${logo(-12, 0, 13, z + 13.8)}</g>`,
    solid(k.slabOf(band, z + 13.8, 0.8, P, 2), { tone: 'mid', flat: true }),
  ].join('');
}

function tumbler() {
  const z = LEVEL.tumbler;
  const [x, y] = [0, 0];
  const r = 23;
  const body = k.cylinder(x, y, r, z, 62, P, 60, 0.8);
  const seams = k.sideArc(x, y, r, z + 7, P, 40) + k.sideArc(x, y, r, z + 55, P, 40);
  const cap = k.cylinder(x, y, r - 2, z + 62, 10, P, 60, 0.8);
  const knob = k.cylinder(x, y, 8, z + 72, 4, P, 32, 0.4);
  // Гравировка лежит на видимой стороне цилиндра, поэтому строится по дуге.
  const face = (azimuth, height) => {
    const a = (azimuth * Math.PI) / 180;
    return at([x + r * Math.cos(a), y + r * Math.sin(a), height]);
  };
  const ringPoints = Array.from({ length: 41 }, (_, i) => {
    const t = (i / 40) * Math.PI * 2;
    return face(42 + Math.cos(t) * 21, z + 31 + Math.sin(t) * 8.4);
  });
  const tail = [face(42 - 9, z + 27), face(42 - 24, z + 20)];
  const path = (points) => `M${points.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`;
  return [
    solid(body, { tone: 'hi', inner: line(seams, { tone: 'lo' }) }),
    `<path class="mark" d="${path(ringPoints)}${path(tail)}"/>`,
    `<g class="accent">${solid(cap, { tone: 'hi', inner: line(k.knurl(x, y, r - 2, z + 63.5, z + 70.5, 44, P), { tone: 'faint' }) })}${solid(knob, { tone: 'hi' })}</g>`,
  ].join('');
}

function shirt() {
  const z = LEVEL.shirt;
  const neck = 20;
  // Сложенная футболка: прямоугольник с вырезом горловины на дальнем крае.
  const outline = (inset) => {
    const left = -58 + inset;
    const right = 58 - inset;
    const half = 48 - inset;
    const notch = Array.from({ length: 17 }, (_, i) => {
      const a = Math.PI * (i / 16);
      return [left + 1 + Math.sin(a) * 15, Math.cos(a) * neck];
    });
    const corner = (x, y, sx, sy) =>
      [0, 0.25, 0.5, 0.75, 1].map((t) => {
        const a = (Math.PI / 2) * t;
        return [x - sx * 7 * (1 - Math.sin(a)), y - sy * 7 * (1 - Math.cos(a))];
      });
    return [
      ...notch.reverse(),
      [left + 5, half],
      ...corner(right, half, 1, 1),
      ...corner(right, -half, 1, -1).reverse(),
      [left + 5, -half],
    ];
  };
  const fold = (inset, level, height) =>
    solid(k.extrude(outline(inset), level, height, P, { convex: false }), { tone: 'hi' });
  const top = z + 14;
  const collar = Array.from({ length: 25 }, (_, i) => {
    const a = Math.PI * (i / 24);
    return [-55.2 + Math.sin(a) * 18.5, Math.cos(a) * 25];
  });
  const sleeves = [-1, 1].map((s) => k.lineOnTop([-50, 34 * s], [56, 40 * s], top, P)).join('');
  return [
    fold(0, z, 6),
    fold(1, z + 7, 7),
    line(sleeves, { tone: 'lo' }),
    line(k.onTop(collar, top, P), { tone: 'mid' }),
    logo(14, 0, 14, top),
  ].join('');
}

const layers = { box, notebook, tumbler, shirt };
const TITLES = { box: 'Коробка', notebook: 'Блокнот', tumbler: 'Термокружка', shirt: 'Футболка' };
mkdirSync(out, { recursive: true });
for (const [name, draw] of Object.entries(layers)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}"><title>${TITLES[name]}</title><style>${CSS.replaceAll('\n', '')}</style>${draw()}</svg>\n`;
  if (/NaN|undefined/.test(svg)) throw new Error(`Слой ${name}: повреждённая геометрия`);
  writeFileSync(join(out, `${name}.svg`), svg);
  console.log(name, svg.length);
}
