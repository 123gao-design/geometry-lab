import { V, mk } from '../../../lib/board.js';
import { PairedPlotBoard, indices, label, math, presets } from '../algebra-board.js';
import { cycles, compose } from './s3.js';

export function createBoard(root) {
  const B = new PairedPlotBoard(root);
  let mode = 0;
  const select = presets(B, ['$H=\\langle(12)\\rangle$', '$H=A_3$'], i => { mode = i; });
  const size = B.readout('子群阶', 'blue'), quotient = B.readout('商群阶', 'violet'), verdict = B.chipM('正规性');
  B.setLegend([['mint', '同一代表元的左右陪集相等'], ['orange', '左右陪集不同']]);
  B.renderFn = () => {
    const H = mode ? [0, 4, 5] : [0, 1];
    let normal = true;
    for (const g of indices(6)) {
      const left = H.map(h => compose(g, h)).sort(), right = H.map(h => compose(h, g)).sort();
      const same = left.join() === right.join(), tone = same ? 'mint' : 'orange';
      normal = normal && same;
      [left, right].forEach((set, side) => {
        const [x, y, w] = side ? B.rightPlot : B.leftPlot;
        const top = y + 3 + 49 * g;
        mk('rect', { x: x + 5, y: top, width: w - 10, height: 40, rx: 6, fill: B.wash(tone, .09) }, B.dyn);
        const term = side ? 'H' + cycles[g] : cycles[g] + 'H';
        label(B, V(x + w / 2, top + 20), term + '=\\{' + set.map(i => cycles[i]).join(',') + '\\}', tone, 16, w);
      });
    }
    B.plotTitles('左陪集 $gH$', '右陪集 $Hg$');
    select(mode);
    size(math(H.length));
    quotient(normal ? math(6 / H.length) : '未定义');
    verdict(normal ? '六个代表元逐一核对，左右陪集均相等，子群正规' : '例如 $g=(13)$ 时 $gH\\ne Hg$，子群不正规');
  };
  B.hintM('横向比较同一行。不同代表元可能给出同一个陪集。');
  B.render();
  return B;
}
