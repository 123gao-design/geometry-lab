import { AlgebraBoard, indices, presets, residueMap } from '../algebra-board.js';

export function createBoard(root) {
  const B = new AlgebraBoard(root, 215);
  const moduli = [2, 3, 4, 6, 12];
  let m = 3;
  const select = presets(B, moduli.map(n => '$m=' + n + '$'), i => { m = moduli[i]; });
  const kernel = B.readout('核的阶', 'gold'), image = B.readout('像的阶', 'mint');
  const rule = B.sideFormula('取余同态'), verdict = B.chipM('核与同构');
  B.renderFn = () => {
    residueMap(B, indices(12), m);
    select(moduli.indexOf(m));
    kernel(`$${12 / m}$`);
    image(`$${m}$`);
    rule(`$\\mathbb Z_{12}\\to\\mathbb Z_{${m}}$`);
    const set = indices(12 / m).map(i => i * m).join(',');
    verdict(`$\\ker\\varphi=\\{${set}\\}$。` + (m === 12 ? '核平凡，此满同态是同构' : `每个余数类都有 $${12 / m}$ 个原像`));
  };
  B.hintM('比较哪些箭头汇入零，以及每个像点接收多少条箭头。');
  B.render();
  return B;
}
