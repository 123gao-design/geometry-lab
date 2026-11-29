import { V, mk } from '../../../lib/board.js';
import { AlgebraBoard, indices, label, math, ring, tones } from '../algebra-board.js';

export function createBoard(root) {
  const B = new AlgebraBoard(root), pts = ring(12, 116);
  let k = 3;
  const order = B.readout('子群阶', 'gold'), index = B.readout('陪集数', 'violet');
  const rule = B.sideFormula('拉格朗日等式'), verdict = B.chipM('生成子群');
  B.renderFn = () => {
    const H = [0];
    for (let x = k; x !== 0; x = (x + k) % 12) H.push(x);
    const d = 12 / H.length;
    for (let c = 0; c < d; c++) {
      const tone = d === 12 && c ? 'blue' : tones[c % tones.length];
      const points = H.map(x => pts[(x + c) % 12]);
      if (points.length > 1) mk('polygon', { points: points.map(p => p.x + ',' + p.y).join(' '),
        fill: B.wash(tone, .04), stroke: B.diagramColors[tone], 'stroke-width': c ? 1.4 : 2 }, B.dyn);
      points.forEach(p => B.dot(p, c ? 3.7 : 5, { fill: B.diagramColors[tone] }));
    }
    ring(12, 136).forEach((p, i) => label(B, p, i, H.includes(i) ? 'gold' : 'ink'));
    label(B, V(255, 162), '\\mathbb Z_{12}', 'ink', 17);
    B.setLegend([['gold', '子群 $H$'], ...(d === 1 ? [] : [['blue', d === 12 ? '其余单点陪集' : '其余陪集各自连线']])]);
    order(math(H.length));
    index(math(d));
    rule(`$12=${H.length}\\times ${d}$`);
    verdict(`$\\langle ${k}\\rangle=\\{${[...H].sort((a, b) => a - b).join(',')}\\}$`);
  };
  B.slider('生成元 k', 0, 11, 1, k, v => { k = v; B.render(); });
  B.hintM('从零开始反复加 $k$，直到回到零。从另一余数出发，得到它所在的陪集。');
  B.render();
  return B;
}
