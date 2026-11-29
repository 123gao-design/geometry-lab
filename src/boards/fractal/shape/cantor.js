import { FractalBoard, cantorIntervals } from '../fractal-board.js';
import { V } from '../../../lib/board.js';

export function createBoard(root) {
  const B = new FractalBoard(root, 490, 248);
  let n = 3;
  const rule = B.sideFormula('每步留下两端'), count = B.readout('区间数', 'blue');
  const length = B.readout('总长度', 'mint'), dim = B.readout('极限集维数', 'gold');
  const judge = B.chipM('判读');
  B.setLegend([['blue', '保留区间'], ['red', '本层删去的中段', 'dashed']]);
  B.renderFn = () => {
    const px = x => 56 + 410 * x;
    for (let j = 0; j <= n; j++) {
      const y = B.h / 2 + (j - n / 2) * 40;
      B.tex(V(12, y), `$n=${j}$`, { size: 13, w: 40 });
      if (j) for (const [a, b] of cantorIntervals(j - 1)) {
        const d = (b - a) / 3;
        B.seg(V(px(a + d), y), V(px(b - d), y), { stroke: '#ff7b8a', 'stroke-dasharray': '3 3', 'stroke-opacity': .65 });
      }
      for (const [a, b] of cantorIntervals(j)) B.seg(V(px(a), y), V(px(b), y), { stroke: '#5cadff', 'stroke-width': j === n ? 6 : 3 });
    }
    rule(`$L_{${n}}=(2/3)^{${n}}$，$D=\\ln2/\\ln3$`);
    count(`$${2 ** n}$`);
    length(`$${((2 / 3) ** n).toFixed(3)}$`);
    dim('$0.631$');
    judge('每步保留上一层总长度的 $2/3$，极限集的长度为零');
  };
  B.slider('层数 n', 0, 5, 1, n, v => { n = v; B.render(); });
  B.hintM('逐行比较同一段的两个端点，观察它们在后续各层的位置。');
  B.render();
  return B;
}
