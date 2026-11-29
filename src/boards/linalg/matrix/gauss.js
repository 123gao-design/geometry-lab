/* 图 矩3 · 初等变换与高斯消元
   把增广矩阵 (A|b) 用三种初等行变换化成行阶梯形：换行、某行乘非零数、某行的倍数加到另一行。
   每按一次「下一步」走一步，主元格标金，正在被改的那一行标蓝。
   末态的秩决定解的个数：秩 (A) 与秩 (A|b) 不等则无解，相等且小于 3 则无穷多解，等于 3 则唯一。 */
import { V, fmt, mk } from '../../../lib/board.js';
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';

const CW = 83, CH = 54;
const SETS = [
  { nm: '① 唯一解', M: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]] },
  { nm: '② 无穷多解', M: [[1, 1, 1, 3], [1, -1, 2, 2], [2, 0, 3, 5]] },
  { nm: '③ 无解', M: [[1, 1, 1, 3], [1, -1, 2, 2], [2, 0, 3, 6]] },
];

const cp = M => M.map(r => r.slice());

export function createBoard(root) {
  const W = 490, H = 238;
  const B = new SidebarChapterBoard(root, W, H);
  B.setLegend([['gold', '主元'], ['blue', '当前变换行']]);
  const st = { set: 0, step: 0 };

  const chipR = B.readout('秩 (A)'), chipQ = B.readout('秩 (A|b)'), chipS = B.chipM('解的个数'), chipJ = B.chipM('判读');

  B.chipRow.classList.add('paired-notes');
  const current = B.sideFormula('当前步骤'), pivot = B.sideFormula('读主元');
  B.sideFormula('初等行变换')('换行、将一行乘以非零数、把一行的倍数加到另一行，都保留方程组的解。');

  const build = M0 => {
    const M = cp(M0);
    const steps = [{ txt: '竖线左侧是系数矩阵 $A$，右侧是常数列 $b$。', M: cp(M), piv: [], row: -1 }];
    const piv = [];
    let r = 0;
    for (let c = 0; c < 3 && r < 3; c++) {
      let p = -1, best = 1e-9;
      for (let i = r; i < 3; i++) if (Math.abs(M[i][c]) > best) { best = Math.abs(M[i][c]); p = i; }
      if (p < 0) continue;
      if (p !== r) {
        [M[p], M[r]] = [M[r], M[p]];
        steps.push({ txt: `$R_{${r + 1}}\\leftrightarrow R_{${p + 1}}$，将非零主元换到第 $${r + 1}$ 行。`, M: cp(M), piv: piv.slice(), row: r });
      }
      const pv = M[r][c];
      piv.push([r, c]);
      for (let i = r + 1; i < 3; i++) {
        const k = M[i][c] / pv;
        if (Math.abs(k) < 1e-9) continue;
        for (let j = c; j < 4; j++) M[i][j] -= k * M[r][j];
        for (let j = 0; j < 4; j++) if (Math.abs(M[i][j]) < 1e-10) M[i][j] = 0;
        steps.push({ txt: `$R_{${i + 1}}\\leftarrow R_{${i + 1}}- (${fmt(k, 2)})R_{${r + 1}}$，使第 $${c + 1}$ 列的这一项变为零。`, M: cp(M), piv: piv.slice(), row: i });
      }
      r++;
    }
    // 判型：系数部分全零而常数非零的行意味着矛盾
    let bad = -1;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(M[i][0]) < 1e-9 && Math.abs(M[i][1]) < 1e-9 && Math.abs(M[i][2]) < 1e-9 && Math.abs(M[i][3]) > 1e-9) bad = i;
    }
    const rankA = piv.length, rankB = bad >= 0 ? rankA + 1 : rankA;
    steps.push({ txt: bad >= 0 ? `末行 0=非零：方程组矛盾，无解` : rankA === 3 ? '已化成上三角形：三个主元，唯一解' : `只剩 ${rankA} 个主元：有 ${3 - rankA} 个自由未知量，无穷多解`, M: cp(M), piv: piv.slice(), row: -1 });
    return { steps, rankA, rankB, bad };
  };

  B.renderFn = () => {
    const data = build(SETS[st.set].M);
    const idx = Math.min(st.step, data.steps.length - 1);
    const S = data.steps[idx];
    const x0 = (W - 4 * CW - 16) / 2, y0 = (H - 3 * CH) / 2;

    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
      const x = x0 + j * CW + (j === 3 ? 16 : 0), y = y0 + i * CH;
      const isPiv = S.piv.some(([ii, jj]) => ii === i && jj === j);
      const isRow = S.row === i;
      B.dyn.appendChild(mk('rect', {
        x: x + 2, y: y + 2, width: CW - 4, height: CH - 4, rx: 5,
        fill: isPiv ? '#ffd166' : isRow ? '#5cadff' : '#8fa3bd',
        'fill-opacity': isPiv ? .24 : isRow ? .12 : .05,
        stroke: isPiv ? '#ffd166' : isRow ? '#5cadff' : '#5c6a80',
        'stroke-width': isPiv || isRow ? 1.5 : .8, 'stroke-opacity': isPiv || isRow ? .9 : .4,
      }, B.dyn));
      const v = S.M[i][j];
      const label = B.tex(V(x + CW / 2, y + CH / 2), `$${fmt(v, 2)}$`, {
        anchor: 'mid', size: 19, w: CW, color: isPiv ? B.diagramColors.gold : B.diagramColors.ink,
      });
      label.setAttribute('data-fixed-label', '');
      label.setAttribute('pointer-events', 'none');
    }
    // 增广竖线与两侧方括号
    const yb = y0 - 6, ye = y0 + 3 * CH + 6;
    B.seg(V(x0 + 3 * CW + 8, yb), V(x0 + 3 * CW + 8, ye), { stroke: '#8fa3bd', 'stroke-width': 1.1, 'stroke-dasharray': '5 4', 'stroke-opacity': .6 });
    [[x0 - 12, 1], [x0 + 4 * CW + 16 + 12, -1]].forEach(([x, s]) => {
      B.seg(V(x, yb), V(x, ye), { stroke: '#8fa3bd', 'stroke-width': 1.6, 'stroke-opacity': .75 });
      B.seg(V(x, yb), V(x + s * 9, yb), { stroke: '#8fa3bd', 'stroke-width': 1.6, 'stroke-opacity': .75 });
      B.seg(V(x, ye), V(x + s * 9, ye), { stroke: '#8fa3bd', 'stroke-width': 1.6, 'stroke-opacity': .75 });
    });

    const num = data.bad >= 0 ? '无解' : data.rankA === 3 ? '唯一解' : '无穷多解';
    current(`第 $${idx}$ 步（共 $${data.steps.length - 1}$ 步）。${S.txt}`);
    pivot(`已标出 $${S.piv.length}$ 个主元。` + (idx === data.steps.length - 1
      ? data.rankA === 3 ? '$A$ 满秩且可逆，此时唯一解为 $x=A^{-1}b$。' : '$r(A)<3$，系数矩阵不可逆。再比较增广矩阵的秩判断是否有解。'
      : '系数部分化成阶梯形后，主元数等于 $r(A)$。'));

    chipR(`$${data.rankA}$`);
    chipQ(`$${data.rankB}$`);
    chipS(num, data.bad >= 0 ? 'warn' : data.rankA === 3 ? 'ok' : '');
    chipJ(data.bad >= 0 ? '系数全零而常数非零：这一行要求 0 等于一个非零数，方程组无解'
      : data.rankA === 3 ? '秩等于未知量个数：三个主元各自定住一个未知量，解唯一'
        : '秩小于未知量个数：本例有一个自由未知量，解集是一条直线');
  };

  const next = B.btn('下一步', () => {
    st.step = Math.min(st.step + 1, build(SETS[st.set].M).steps.length - 1);
    B.render();
  }, { preset: false });
  const reset = B.btn('重置', () => { st.step = 0; B.render(); }, { preset: false });
  B.switchGroup.appendChild(next);
  B.switchGroup.appendChild(reset);
  const pre = SETS.map((s, i) => B.btn(s.nm, () => {
    st.set = i; st.step = 0;
    pre.forEach((b, j) => b.classList.toggle('on', j === i));
    B.render();
  }, { on: i === 0 }));
  B.hint('按「下一步」逐步消元：主元标金，正在改的行标蓝');
  B.render();
  return B;
}
