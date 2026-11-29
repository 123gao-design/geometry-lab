import { FractalBoard } from '../fractal-board.js';
import { V, mk } from '../../../lib/board.js';

/* 谢尔宾斯基三角与地毯：每一步把每个保留块按固定的挖法再挖一次。
   三角挖中间倒三角（留 3 个，边长减半）；地毯挖中心方格（留 8 个，边长三等分）。
   暖色是当前层挖掉的部分，最终保留块涂蓝。 */
export function createBoard(root) {
  const W = 450, H = 320;
  const B = new FractalBoard(root, W, H);
  const st = { carpet: false, n: 2 };
  const cC = B.readout('保留块数', 'blue');
  const cA = B.readout('面积占比', 'mint');
  const cD = B.readout('极限集维数', 'gold');

  const rule = B.sideFormula('每步的保留比例'), judge = B.chipM('判读');
  let kept, removed;
  const triangle = (a, b, c) => `M${a.x},${a.y}L${b.x},${b.y}L${c.x},${c.y}Z`;
  const square = (x, y, s) => `M${x},${y}h${s}v${s}h${-s}Z`;
  function tri(a, b, c, lv) {
    if (lv === 0) {
      kept.push(triangle(a, b, c));
      return;
    }
    const ab = V((a.x + b.x) / 2, (a.y + b.y) / 2), bc = V((b.x + c.x) / 2, (b.y + c.y) / 2), ca = V((c.x + a.x) / 2, (c.y + a.y) / 2);
    if (lv === 1) removed.push(triangle(ab, bc, ca));
    tri(a, ab, ca, lv - 1);
    tri(ab, b, bc, lv - 1);
    tri(ca, bc, c, lv - 1);
  }
  function sq(x, y, s, lv) {
    if (lv === 0) {
      kept.push(square(x, y, s));
      return;
    }
    const d = s / 3;
    if (lv === 1) removed.push(square(x + d, y + d, d));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) sq(x + j * d, y + i * d, d, lv - 1);
  }

  B.renderFn = () => {
    const n = st.n;
    kept = [];
    removed = [];
    if (st.carpet) sq(77, 12, 296, n);
    else tri(V(54, 304), V(396, 304), V(225, 304 - 171 * Math.sqrt(3)), n);
    mk('path', { d: kept.join(''), fill: '#5cadff', 'fill-opacity': .58, stroke: 'none' }, B.dyn);
    if (removed.length) mk('path', { d: removed.join(''), fill: '#ff9e4a', 'fill-opacity': .28, stroke: 'none' }, B.dyn);
    B.setLegend(n ? [['blue', '保留块'], ['orange', '本层新挖去']] : [['blue', '初始整体']]);
    rule(st.carpet ? '$A_n/A_0=(8/9)^n$' : '$A_n/A_0=(3/4)^n$');
    judge('保留块越来越多，每一块的面积越来越小，总面积趋于零');
    cC(`${Math.pow(st.carpet ? 8 : 3, n)}`);
    cA(`$${Math.pow(st.carpet ? 8 / 9 : 3 / 4, n).toFixed(3)}$`);
    cD(st.carpet ? '$1.893$' : '$1.585$');
  };

  B.toggleBtn('画地毯', false, on => { st.carpet = on; B.render(); });
  B.slider('层数 n', 0, 4, 1, st.n, v => { st.n = v; B.render(); });
  B.hintM('比较两种挖法：每一步，三角形保留上一步面积的 $3/4$，地毯保留 $8/9$。');
  B.render();
  return B;
}
