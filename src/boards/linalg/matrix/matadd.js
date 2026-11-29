/* 图 矩1 · 对照一个输入元素在加减、数乘和转置中的去向。 */
import { V } from '../../../lib/board.js';
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { drawMatrix } from './matrix-grid.js';

const MODES = ['$A+B$', '$A-B$', '$\\lambda A$', '$A^T$'];
const RULES = [
  '两个矩阵须同型。对应位置相加，$r_{ij}=a_{ij}+b_{ij}$。',
  '两个矩阵须同型。对应位置相减，$r_{ij}=a_{ij}-b_{ij}$。',
  '各项同乘一个数，$r_{ij}=\\lambda a_{ij}$。',
  '行与列互换，$r_{ji}=a_{ij}$。',
];
const PROPERTIES = [
  '$A+B=B+A$，$(A+B)+C=A+(B+C)$。',
  '$A-B=-(B-A)$，交换顺序会改变差的符号。',
  '$\\lambda(A+B)=\\lambda A+\\lambda B$。',
  '主对角线上的元素位置固定，两次转置得到 $(A^T)^T=A$。',
];

export function createBoard(root) {
  const W = 528, H = 194;
  const B = new SidebarChapterBoard(root, W, H);
  const st = { mode: 0, lam: 2, a11: 2, b21: -1, slot: 0 };
  const chipOp = B.readout('运算'), chipR = B.readout('结果');
  const rule = B.sideFormula('运算规则'), example = B.sideFormula('高亮元素的计算'), property = B.formula('性质');
  const operand = value => value < 0 ? `(${value})` : String(value);

  function pickEntry(row, col) {
    position.value = 2 * row + col + 1;
    position.dispatchEvent(new Event('input'));
  }

  B.renderFn = () => {
    const a = [[st.a11, -1], [3, 2]], b = [[1, 4], [st.b21, 0]];
    const binary = st.mode < 2, transpose = st.mode === 3;
    const arithmetic = ['+', '-'][st.mode];
    const row = Math.floor(st.slot / 2), col = st.slot % 2;
    const rr = transpose ? col : row, rc = transpose ? row : col;
    const result = a.map((line, i) => line.map((v, j) => {
      if (binary) return st.mode === 0 ? v + b[i][j] : v - b[i][j];
      return transpose ? a[j][i] : st.lam * v;
    }));

    const keys = [['blue', '输入 $A$']];
    if (binary) keys.push(['orange', '输入 $B$']);
    B.setLegend([...keys, ['green', '结果 $R$']]);
    const inputCell = (i, j) => i === row && j === col;
    const indices = `${row + 1}${col + 1}`;
    drawMatrix(B, { cx: binary ? 76 : 126, title: '$A$', entries: a, tone: 'blue', active: inputCell,
      caption: `$a_{${indices}}$`, captionCol: col, select: pickEntry });
    if (binary) {
      drawMatrix(B, { cx: 264, title: '$B$', entries: b, tone: 'orange', active: inputCell,
        caption: `$b_{${indices}}$`, captionCol: col });
      B.tex(V(170, 92), `$${arithmetic}$`, { anchor: 'mid', size: 22, w: 40 });
      B.tex(V(358, 92), '$=$', { anchor: 'mid', size: 22, w: 40 });
    } else {
      B.arrow(V(201, 92), V(327, 92), { stroke: '#8fa3bd', 'stroke-width': 1.6, head: 8, wide: 4 });
      B.tex(V(264, 68), transpose ? '行列互换' : `乘 $${st.lam}$`, { anchor: 'mid', size: 15, w: 125 });
    }
    drawMatrix(B, { cx: binary ? 452 : 402, title: '$R$', entries: result, tone: 'green',
      active: (i, j) => i === rr && j === rc, caption: `$r_{${rr + 1}${rc + 1}}$`, captionCol: rc });
    const r = `r_{${rr + 1}${rc + 1}}`, v = a[row][col], other = b[row][col];
    const calc = binary ? `${v}${arithmetic}${operand(other)}` : `${st.lam}\\times${operand(v)}`;
    rule(RULES[st.mode]);
    example(transpose ? `$${r}=a_{${row + 1}${col + 1}}=${v}$` : `$${r}=${calc}=${result[rr][rc]}$`);
    property(PROPERTIES[st.mode]);
    chipOp(st.mode === 2 ? `$R=${st.lam}A$` : `$R=${MODES[st.mode].slice(1, -1)}$`);
    chipR(`$\\begin{bmatrix}${result.map(line => line.join('&')).join('\\\\')}\\end{bmatrix}$`);
  };

  function select(slot) {
    st.slot = slot;
    position.sync(slot + 1);
  }
  const scalar = B.slider('λ', -2, 3, .5, st.lam, v => { st.lam = v; B.render(); }, 'la');
  B.slider('a₁₁', -3, 3, .5, st.a11, v => { st.a11 = v; select(0); B.render(); }, 'a11');
  const second = B.slider('b₂₁', -3, 3, .5, st.b21, v => { st.b21 = v; select(2); B.render(); }, 'b21');
  const position = B.slider('观察元素', 1, 4, 1, 1, v => { st.slot = v - 1; B.render(); }, 'entry',
    (_, value) => `观察 $a_{${Math.floor((value - 1) / 2) + 1}${(value - 1) % 2 + 1}}$`);
  function setMode(i) {
    st.mode = i;
    if (i === 3 && (st.slot === 0 || st.slot === 3)) select(1);
    scalar.parentElement.style.display = i === 2 ? '' : 'none';
    second.parentElement.style.display = i < 2 ? '' : 'none';
    buttons.forEach((button, k) => button.classList.toggle('on', i === k));
    B.render();
  }
  const buttons = MODES.map((op, i) => B.btnM('①②③④'[i] + ' ' + op, () => setMode(i)));
  B.hint('点选矩阵 $A$ 中的元素，或移动“观察元素”滑块，在右栏核对这一格的计算。');
  setMode(0);
  return B;
}
