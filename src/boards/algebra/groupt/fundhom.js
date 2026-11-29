import { AlgebraBoard, indices, math, residueMap } from '../algebra-board.js';

export function createBoard(root) {
  const B = new AlgebraBoard(root, 215);
  let n = 3;
  const kernel = B.readout('核', 'gold'), image = B.readout('像', 'mint'), size = B.readout('商群阶', 'blue');
  const verdict = B.chipM('同构对应');
  B.renderFn = () => {
    residueMap(B, indices(15).map(i => i - 7), n);
    kernel(math(n + '\\mathbb Z'));
    image(math('\\mathbb Z_' + n));
    size(math(n));
    verdict(`$x+${n}\\mathbb Z\\longmapsto [x]_{${n}}$，每个陪集恰好对应一个余数类`);
  };
  B.slider('模数 n', 2, 6, 1, n, v => { n = v; B.render(); });
  B.hintM('上排截取整数轴的一段；相差模数的整数沿箭头落到同一余数类。');
  B.render();
  return B;
}
