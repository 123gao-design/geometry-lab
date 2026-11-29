import { hEl, mk } from './board.js';
import { paperStars, starPhases } from './paper-stars.js';

// 整板与 PNG 复用一份底纹。外层画板可随控件换行改变比例，星点随之铺开。
export function paperHalo(board) {
  const width = board.w;
  const id = board.uid + '-paper-halo';
  const defs = board.svg.querySelector('defs');
  const gradient = mk('radialGradient', { id, cx: '.42', cy: '.48', r: '.77' }, defs);
  const stops = [[0, 1], [.16, .94], [.28, .77], [.35, .79], [.49, .54],
    [.56, .56], [.72, .27], [.79, .28], [.94, .06], [1, 0]]
    .map(([offset, opacity]) => mk('stop', { offset, 'stop-opacity': opacity }, gradient));

  const view = { viewBox: `0 0 ${width} ${board.h}`, preserveAspectRatio: 'none' };
  const pattern = mk('symbol', { ...view, id: id + '-sheet' }, defs);
  const backdrop = hEl('div', { class: 'diagram-backdrop', 'aria-hidden': 'true' }, board.root);
  const screen = mk('svg', view, backdrop);
  // Animate the visible circles directly. The export symbol keeps their resting geometry.
  const layers = [pattern, screen].map(root => {
    const field = mk('rect', { width, height: board.h, fill: `url(#${id})` }, root);
    const stars = mk('g', root === screen ? { class: 'paper-star-field' } : {}, root);
    const groups = root === screen
      ? starPhases.map(phase => mk('g', { class: 'paper-star-phase star-' + phase }, stars))
      : [stars];
    paperStars.forEach(([x, y, r], i) => {
      mk('circle', { cx: width * x, cy: board.h * y, r }, groups[i % groups.length]);
    });
    return { field, stars };
  });

  const sheet = { href: '#' + id + '-sheet', width: '100%', height: '100%' };
  // 页面只画整板背景；独立 SVG 没有页面样式，导出时这份引用铺满主图。
  const exportLayer = mk('use', { ...sheet, class: 'diagram-export-halo', 'pointer-events': 'none' });
  board.svg.insertBefore(exportLayer, board.dyn);
  let previous;
  board.syncPaperHalo = () => {
    const ink = board.diagramColors;
    if (ink === previous) return;
    previous = ink;
    const light = board._famLight ?? document.documentElement.classList.contains('light');
    for (const stop of stops) stop.setAttribute('stop-color', ink.accent);
    for (const { field, stars } of layers) {
      field.setAttribute('opacity', light ? .13 : .26);
      stars.setAttribute('fill', ink.ink);
      stars.setAttribute('color', ink.ink);
      stars.setAttribute('data-star-paper', light ? 'light' : 'dark');
      stars.setAttribute('opacity', light ? .24 : .40);
    }
  };
  return exportLayer;
}
