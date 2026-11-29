// 两张矩阵画板共用同一套行列中心。标题和格内数字随矩阵定位。
import { V, mk } from '../../../lib/board.js';

export function drawMatrix(board, { cx, title, entries, tone, active, caption, captionCol, select }) {
  const cellW = 46, cellH = 38, top = 54;
  const ink = board.diagramColors[tone];
  const colCenter = col => cx + (col - .5) * cellW;

  function label(x, y, text, size, width, color) {
    const node = board.tex(V(x, y), text, { anchor: 'mid', size, w: width, color });
    node.setAttribute('data-fixed-label', '');
    node.setAttribute('pointer-events', 'none');
  }

  label(cx, 25, title, 20, 130, ink);
  entries.forEach((line, row) => line.forEach((value, col) => {
    const x = colCenter(col) - cellW / 2, y = top + row * cellH;
    const highlighted = active(row, col);
    mk('rect', { x: x + 2, y: y + 2, width: cellW - 4, height: cellH - 4, rx: 6,
      fill: board.wash(tone, highlighted ? .22 : .045), stroke: highlighted ? ink : 'none', 'stroke-width': 1.6 }, board.dyn);
    label(colCenter(col), y + cellH / 2, `$${value}$`, 18, cellW, highlighted ? ink : board.diagramColors.ink);
    if (select) {
      const hit = mk('rect', { x, y, width: cellW, height: cellH, fill: 'transparent', cursor: 'pointer',
        'aria-hidden': 'true' }, board.dyn);
      hit.addEventListener('click', () => { if (!board._inkOn) select(row, col); });
    }
  }));
  for (const side of [-1, 1]) {
    const edge = cx + side * (cellW + 5), cap = edge - side * 7;
    mk('path', { d: `M${cap} 51 H${edge} V133 H${cap}`, fill: 'none', stroke: ink,
      'stroke-width': 2.2, 'stroke-linecap': 'round' }, board.dyn);
  }
  label(captionCol == null ? cx : colCenter(captionCol), 156, caption, 15, 100, ink);
}
