import { Board, mk } from './board.js';
import { ChapterBoard } from '../boards/chapter-board.js';
import { setPalette } from './diagram-palette.js';
export { setPalette, glowDot } from './diagram-palette.js';

class DiagramBoard extends Board {
  handle(options) {
    const handle = super.handle({ ...options, r: options.thin ? 3.5 : 4.6 });
    handle.setAttribute('stroke', 'none');
    return handle;
  }
}

export function createDiagram(root, width, height, label) {
  root.classList.add('conic-board');
  const B = new DiagramBoard(root, width, height, { onAppearanceChange: setPalette });
  B.svg.setAttribute('role', 'group');
  B.svg.setAttribute('aria-label', label);
  return B;
}

const tone = name => 'var(--pj-' + name + ')';
export const plotInk = {
  ink: tone('ink'), blue: tone('blue'), teal: tone('mint'), amber: tone('gold'), gold: tone('gold'),
  copper: tone('orange'), green: tone('green'), rose: tone('pink'), violet: tone('violet'),
  guide: tone('guide'), axis: tone('axis'), rule: tone('rule'), paper: tone('paper'), accent: tone('accent'),
  soft: tone('soft'), tealWash: tone('tealWash'), goldWash: tone('goldWash'),
  ghost: tone('ghost'), pulse: tone('pulse'), pulseCore: tone('pulseCore'),
};

export function createConicLab(root, width, height, label, layout) {
  root.classList.add('conic-board', 'conic-instrument');
  const board = new ChapterBoard(root, width, height, layout);
  const title = label || root.closest('.conic-figure')?.querySelector('.conic-heading strong, .conic-cap-title')?.textContent;
  board.svg.setAttribute('role', 'group');
  if (title) board.svg.setAttribute('aria-label', title);
  return board;
}

// 在局部小窗画图时，长直线和轨迹都裁剪在各自的数据区域。
export function plotWindow(board, { x, y, width, height }, label) {
  const id = board.uid + '-' + label;
  const clip = mk('clipPath', { id }, board.svg.querySelector('defs'));
  mk('rect', { x, y, width, height }, clip);
  return draw => {
    mk('rect', { x, y, width, height, rx: 5, fill: plotInk.soft, stroke: plotInk.axis }, board.dyn);
    const group = board.dyn;
    board.dyn = mk('g', { 'clip-path': 'url(#' + id + ')' }, group);
    try { draw(); } finally { board.dyn = group; }
  };
}
