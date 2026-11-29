import { V, mk } from '../../lib/board.js';
import { SidebarChapterBoard } from '../grouped-chapter-board.js';

export class NumberBoard extends SidebarChapterBoard {
  constructor(root, width = 500, height = 320) {
    super(root, width, height);
    this.proof.classList.add('compact-calculus-notes');
    this.values.classList.add('short-calculus-readings');
  }
}

export function integerSlider(board, label, state, field, min, max, symbol, choices) {
  const prefix = label.replace(/[a-zA-Z₁₂]+$/, '').trim();
  return board.slider(label, min, max, 1, state[field], value => {
    state[field] = Math.round(value);
    board.render();
  }, undefined, (_, value) => `${prefix} $${symbol}=${choices ? choices[value] : value}$`);
}

export function box(board, x, y, w, h, color, active = true) {
  return mk('rect', { x, y, width: w, height: h, rx: 5, fill: color,
    'fill-opacity': active ? .13 : .035, stroke: color,
    'stroke-opacity': active ? .68 : .28, 'stroke-width': active ? 1.5 : 1 }, board.dyn);
}

export function label(board, x, y, value, color, size = 14, width = 80) {
  board.tex(V(x, y), value, { size, color, w: width, anchor: 'mid' });
}

export function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}

export function factors(n) {
  const result = [];
  for (let p = 2; p * p <= n; p++) {
    let e = 0;
    while (n % p === 0) { n /= p; e++; }
    if (e) result.push([p, e]);
  }
  if (n > 1) result.push([n, 1]);
  return result;
}

export function factorTex(fac) {
  return fac.map(([p, e]) => e === 1 ? String(p) : `${p}^{${e}}`).join('\\cdot ');
}

export function totient(n) {
  return factors(n).reduce((v, [p]) => v / p * (p - 1), n);
}

// 所有单元格共用等宽列，小上界时也让数表保持居中。
export function cells(board, count, draw) {
  const cols = Math.ceil(Math.sqrt(count * 1.45)), rows = Math.ceil(count / cols);
  const w = (board.w - 30) / cols, h = Math.min(w * .85, (board.h - 22) / rows);
  for (let i = 0; i < count; i++) {
    const x = (board.w - cols * w) / 2 + (i % cols) * w;
    const y = (board.h - rows * h) / 2 + Math.floor(i / cols) * h;
    draw(i + 1, x + 2, y + 2, w - 4, h - 4);
  }
}

export function dial(board, modulus) {
  const cx = board.w / 2, cy = board.h / 2, radius = Math.min(cx, cy) - 28;
  const at = (k, offset = 0) => {
    const a = -Math.PI / 2 - k * Math.PI * 2 / modulus;
    return V(cx + (radius + offset) * Math.cos(a), cy + (radius + offset) * Math.sin(a));
  };
  mk('circle', { cx, cy, r: radius, fill: 'none', stroke: '#8fa3bd', 'stroke-dasharray': '4 5' }, board.dyn);
  for (let k = 0; k < modulus; k++) {
    board.seg(at(k, -4), at(k, 5), { stroke: '#93a1b5' });
    const p = at(k, 17);
    label(board, p.x, p.y, `$${k}$`, '#aebdd2', 13, 29);
  }
  return at;
}

// 最后一个值是首次重复的余数，保留它以便画出真正的闭合边。
export function orbit(board, base, modulus) {
  const at = dial(board, modulus), seq = [];
  let v = 1;
  while (!seq.includes(v)) { seq.push(v); v = v * base % modulus; }
  const path = [...seq, v];
  for (let i = 1; i < path.length; i++) {
    if (path[i] === path[i - 1]) {
      const p = at(v, -9);
      mk('circle', { cx: p.x, cy: p.y, r: 9, fill: 'none', stroke: '#67e8f9', 'stroke-dasharray': '3 3' }, board.dyn);
      continue;
    }
    board.seg(at(path[i - 1]), at(path[i]), { stroke: '#67e8f9', 'stroke-width': 2,
      'stroke-dasharray': i === seq.length ? '4 4' : 'none', 'stroke-opacity': .75 });
  }
  for (const k of seq) board.dot(at(k), 5, { fill: k === 1 ? '#ffd166' : '#67e8f9' });
  return path;
}

export function orbitTex(path) {
  return path.map((v, i) => i ? `$\\to ${v}$` : `$${v}$`).join(' ');
}
