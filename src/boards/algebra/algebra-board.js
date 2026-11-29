import { V, mk } from '../../lib/board.js';
import { SidebarChapterBoard } from '../grouped-chapter-board.js';

export { presets, PairedPlotBoard } from '../grouped-chapter-board.js';

export class AlgebraBoard extends SidebarChapterBoard {
  constructor(root, height = 324) {
    super(root, 510, height);
    this.proof.classList.add('compact-calculus-notes');
    this.values.classList.add('short-calculus-readings', 'vertical-readings');
  }
}

export const indices = n => Array.from({ length: n }, (_, i) => i);
export const math = value => '$' + value + '$';
export const mod = (x, n) => ((x % n) + n) % n;
export const tones = ['gold', 'blue', 'mint', 'violet', 'orange', 'red'];
export const ring = (n, radius = 122, cx = 255, cy = 162) => indices(n).map(i =>
  V(cx + radius * Math.sin(2 * Math.PI * i / n), cy - radius * Math.cos(2 * Math.PI * i / n)));

export function label(B, p, value, tone = 'ink', size = 15, w = 80) {
  B.tex(p, math(value), { size, anchor: 'mid', w, color: B.diagramColors[tone] });
}

export function edge(B, p, q, tone = 'blue', width = 2, dashed = false) {
  B.seg(p, q, { stroke: B.diagramColors[tone], 'stroke-width': width, ...(dashed && { 'stroke-dasharray': '5 4' }) });
}

// 顶点圆盘承载数字，重点用外圈和同色光点标出；底层边线不穿过数字。
export function vertex(B, p, value, tone = 'blue', active = false) {
  const c = B.diagramColors;
  mk('circle', { cx: p.x, cy: p.y, r: 15, fill: c.paper, stroke: c[tone], 'stroke-width': active ? 2.3 : 1.4 }, B.dyn);
  mk('circle', { cx: p.x, cy: p.y, r: 14, fill: c[tone], 'fill-opacity': .12 }, B.dyn);
  label(B, p, value, tone, 14, 38);
  if (active) B.dot(V(p.x + 11, p.y - 11), 5, { fill: c[tone] });
}

// 三张凯莱表使用相同的行列顺序和居中取景，长轮换符号也保留完整括号。
export function table(B, names, op, toneAt, symbol) {
  const n = names.length, side = Math.min(66, (B.h - 52) / n);
  const x0 = (B.w - n * side) / 2 + 12, y0 = (B.h - n * side) / 2 + 12;
  const size = n > 9 ? 12 : 15;
  label(B, V(x0 - 25, y0 - 16), symbol, 'guide');
  names.forEach((name, i) => {
    label(B, V(x0 + (i + .5) * side, y0 - 17), name, 'mint', size);
    label(B, V(x0 - 25, y0 + (i + .5) * side), name, 'mint', size);
  });
  for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) {
    const value = op(row, col), tone = toneAt(row, col, value);
    const x = x0 + col * side, y = y0 + row * side;
    mk('rect', { x, y, width: side - 2, height: side - 2, rx: 4, fill: B.wash(tone, tone === 'blue' ? .06 : .17),
      stroke: B.wash(tone, tone === 'blue' ? .28 : .78) }, B.dyn);
    label(B, V(x + side / 2 - 1, y + side / 2 - 1), names[value], tone === 'blue' ? 'ink' : tone, size);
  }
}

export function residueMap(B, xs, n) {
  const position = (i, len, y) => V(28 + i * (B.w - 56) / (len - 1), y);
  const dest = r => position(r, n, B.h - 49);
  xs.forEach((x, i) => {
    const r = mod(x, n), p = position(i, xs.length, 53);
    const tone = r === 0 ? 'gold' : 'blue';
    B.arrow(V(p.x, p.y + 8), V(dest(r).x, dest(r).y - 8), { stroke: B.wash(tone, r ? .42 : .83), 'stroke-width': r ? 1 : 1.8, head: 7, wide: 3 });
    B.dot(p, r === 0 ? 5 : 3, { fill: B.diagramColors[tone] });
    label(B, V(p.x, p.y - 17), x, tone);
  });
  for (let r = 0; r < n; r++) {
    const p = dest(r), tone = r ? 'mint' : 'gold';
    B.dot(p, r ? 4 : 5, { fill: B.diagramColors[tone] });
    label(B, V(p.x, p.y + 18), r, tone);
  }
  B.setLegend([['blue', '原像'], ['mint', '余数类', 'point'], ['gold', '映到零的元素', 'point']]);
}
