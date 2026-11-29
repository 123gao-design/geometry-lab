import { SidebarChapterBoard } from '../grouped-chapter-board.js';
import { V, mk } from '../../lib/board.js';

export class FractalBoard extends SidebarChapterBoard {
  constructor(root, width = 480, height = 310) {
    super(root, width, height);
    this.proof.classList.add('compact-calculus-notes');
    this.values.classList.add('short-calculus-readings');
  }
}

export function presets(board, names, select) {
  const numbers = ['①', '②', '③', '④'];
  const buttons = names.map((name, i) => board.btnM(numbers[i] + ' ' + name, () => {
    select(i);
    board.render();
  }));
  return index => buttons.forEach((button, i) => {
    button.classList.toggle('on', i === index);
    button.setAttribute('aria-pressed', String(i === index));
  });
}

export function polyline(board, pts, map, attrs) {
  const points = pts.map(p => `${map.px(p.x).toFixed(2)},${map.py(p.y).toFixed(2)}`).join(' ');
  return mk('polyline', { points, fill: 'none', 'stroke-linejoin': 'round', ...attrs }, board.dyn);
}

export function cantorIntervals(n) {
  let a = [[0, 1]];
  for (let l = 0; l < n; l++) {
    const b = [];
    for (const [x, y] of a) { const d = (y - x) / 3; b.push([x, x + d], [y - d, y]); }
    a = b;
  }
  return a;
}

function kochSeg(a, b, sign) {
  const dx = (b.x - a.x) / 3, dy = (b.y - a.y) / 3;
  const c = Math.cos(Math.PI / 3), s = sign * Math.sin(Math.PI / 3);
  const p1 = V(a.x + dx, a.y + dy), p3 = V(a.x + 2 * dx, a.y + 2 * dy);
  const p2 = V(p1.x + dx * c - dy * s, p1.y + dx * s + dy * c);
  return [p1, p2, p3, b];
}
export function buildKoch(pts, n, sign = 1) {
  let cur = pts;
  for (let l = 0; l < n; l++) {
    const out = [cur[0]];
    for (let i = 0; i < cur.length - 1; i++) out.push(...kochSeg(cur[i], cur[i + 1], sign));
    cur = out;
  }
  return cur;
}
