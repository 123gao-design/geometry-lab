/* 图 矩2 · 从一个结果格读出左矩阵的行与右矩阵的列。 */
import { V } from '../../../lib/board.js';
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { drawMatrix } from './matrix-grid.js';

const EXAMPLES = [
  { name: '① 一般', a: [[2, 1], [-1, 3]], b: [[1, 4], [2, 1]] },
  { name: '② 可交换', a: [[1, 1], [0, 1]], b: [[1, 2], [0, 1]] },
  { name: '③ 单位阵', a: [[2, 1], [-1, 3]], b: [[1, 0], [0, 1]] },
];

const transpose = m => m[0].map((_, j) => m.map(row => row[j]));
const multiply = (a, b) => a.map(row => b[0].map((_, j) => row.reduce((s, x, k) => s + x * b[k][j], 0)));
const matrixTex = m => `$\\begin{bmatrix}${m.map(row => row.join('&')).join('\\\\')}\\end{bmatrix}$`;
const factor = n => n < 0 ? `(${n})` : String(n);

export function createBoard(root) {
  const B = new SidebarChapterBoard(root, 528, 181);
  B.chipRow.classList.add('paired-notes');
  const st = { mode: 0, k: 0, transposed: false };
  const rule = B.sideFormula('行乘列'), product = B.sideFormula('高亮元素的计算'), order = B.formula('乘积的转置');
  const forward = B.readout('正序 $AB$'), reverse = B.readout('换序 $BA$'), judge = B.chipM('换序判读');
  B.setLegend([['blue', '左矩阵的行'], ['orange', '右矩阵的列'], ['green', '乘积中的元素']]);

  // k 始终指向原乘积 AB 的一格；取转置后，同一格从 (i,j) 移到 (j,i)。
  function pickResult(row, col) {
    scan.value = st.transposed ? col * 2 + row : row * 2 + col;
    scan.dispatchEvent(new Event('input'));
  }

  B.renderFn = () => {
    const { a, b } = EXAMPLES[st.mode];
    const ab = multiply(a, b), ba = multiply(b, a);
    const i = Math.floor(st.k / 2), j = st.k % 2;
    const t = st.transposed;
    const row = t ? j : i, col = t ? i : j;
    const left = t ? transpose(b) : a, right = t ? transpose(a) : b;
    const leftName = t ? 'B^T' : 'A', rightName = t ? 'A^T' : 'B';
    const result = t ? transpose(ab) : ab;
    const cij = `c_{${i + 1}${j + 1}}`;
    const target = t ? `(C^T)_{${row + 1}${col + 1}}` : cij;

    drawMatrix(B, { cx: 76, title: `$${leftName}$`, entries: left, tone: 'blue', active: r => r === row,
      caption: `第 $${row + 1}$ 行` });
    drawMatrix(B, { cx: 264, title: `$${rightName}$`, entries: right, tone: 'orange', active: (_, c) => c === col,
      caption: `第 $${col + 1}$ 列`, captionCol: col });
    drawMatrix(B, { cx: 452, title: t ? '$C^T$' : '$C$', entries: result, tone: 'green',
      active: (r, c) => r === row && c === col, caption: `$${target}$`, captionCol: col, select: pickResult });
    B.tex(V(170, 92), '$\\times$', { anchor: 'mid', size: 21, w: 40 });
    B.tex(V(358, 92), '$=$', { anchor: 'mid', size: 21, w: 40 });

    rule(`取 $${leftName}$ 的第 $${row + 1}$ 行与 $${rightName}$ 的第 $${col + 1}$ 列，对应元素相乘后求和。`
      + (t ? '' : `$${cij}=a_{${i + 1}1}b_{1${j + 1}}+a_{${i + 1}2}b_{2${j + 1}}$`));
    const terms = left[row].map((v, k) => `${factor(v)}\\times${factor(right[k][col])}`);
    product(`$${target}=${terms[0]}+${terms[1]}=${result[row][col]}$`);
    order(t ? `$(AB)^T=B^T A^T$。原来的 $${cij}$ 移到第 $${row + 1}$ 行、第 $${col + 1}$ 列，值仍为 $${ab[i][j]}$。`
      : '$(AB)^T=B^T A^T$。打开“看转置”，观察同一元素在转置后的位置。');
    forward(matrixTex(ab));
    reverse(matrixTex(ba));
    judge([
      `比较同一位置，$(AB)_{${i + 1}${j + 1}}=${ab[i][j]}$，$(BA)_{${i + 1}${j + 1}}=${ba[i][j]}$，所以 $AB\\ne BA$。`,
      '这两个剪切矩阵相乘，上三角的两个剪切量相加。交换次序仍得到相同的矩阵。',
      '$B$ 是单位矩阵，左乘或右乘都保留 $A$，因此 $AB=BA=A$。',
    ][st.mode]);
  };

  const buttons = EXAMPLES.map(({ name }, index) => B.btn(name, () => {
    st.mode = index;
    buttons.forEach((button, k) => button.classList.toggle('on', k === index));
    B.render();
  }));
  buttons[0].classList.add('on');
  const scan = B.slider('观察元素', 0, 3, 1, st.k, k => { st.k = k; B.render(); }, 'k',
    (_, k) => `观察 $c_{${Math.floor(k / 2) + 1}${k % 2 + 1}}$`);
  B.toggleBtn('看转置', false, on => { st.transposed = on; B.render(); });
  B.hint('点选结果矩阵中的一格，或移动滑块，观察这一格由哪一行、哪一列算出。');
  B.render();
  return B;
}
