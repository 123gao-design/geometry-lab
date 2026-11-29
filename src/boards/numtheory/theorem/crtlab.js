import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { box, gcd, integerSlider, label } from '../number-board.js';

export function createBoard(root) {
  const B = new PairedPlotBoard(root), st = { m1: 3, m2: 5, x: 7 };
  const r1 = B.readout('第一余数', 'blue'), r2 = B.readout('第二余数', 'violet');
  const period = B.readout('解的周期', 'mint'), representative = B.readout('最小非负解', 'gold');
  const equation = B.sideFormula('同余方程组'), judge = B.chipM('判读');
  B.setLegend([['blue', '列余数 $r_1$'], ['violet', '行余数 $r_2$'], ['gold', '当前余数组合']]);
  B.renderFn = () => {
    const { m1, m2, x } = st, a = x % m1, b = x % m2, lcm = m1 * m2 / gcd(m1, m2);
    const [lx, ly, lw, lh] = B.leftPlot, [rx, ry, rw, rh] = B.rightPlot;
    for (const [i, mod, residue, color] of [[1, m1, a, '#5cadff'], [2, m2, b, '#c084fc']]) {
      const y = ly + lh / 2 + (i - 1.5) * 107, step = (lw - 16) / mod;
      label(B, lx + lw / 2, y - 28, `$${x}\\bmod ${mod}=${residue}$`, color, 16, lw);
      for (let k = 0; k < mod; k++) {
        const left = lx + 8 + k * step, selected = k === residue;
        box(B, left + 2, y - 3, step - 4, 35, color, selected);
        label(B, left + step / 2, y + 14, `$${k}$`, selected ? color : '#93a1b5', 15, step);
      }
    }
    const grid = Array.from({ length: m2 }, () => Array(m1).fill(null));
    for (let k = 0; k < lcm; k++) grid[k % m2][k % m1] = k;
    const step = Math.min(61, (rw - 24) / m1, (rh - 28) / m2);
    const left = rx + (rw - m1 * step) / 2 + 8, top = ry + (rh - m2 * step) / 2 + 10;
    for (let j = 0; j < m1; j++) label(B, left + (j + .5) * step, top - 11, `$${j}$`, '#5cadff', 13, step);
    grid.forEach((row, i) => {
      label(B, left - 12, top + (i + .5) * step, `$${i}$`, '#c084fc', 13, 24);
      row.forEach((v, j) => {
        const cellX = left + j * step, cellY = top + i * step, selected = i === b && j === a;
        const color = selected ? '#ffd166' : v === null ? '#93a1b5' : '#67e8f9';
        box(B, cellX + 2, cellY + 2, step - 4, step - 4, color, selected);
        label(B, cellX + step / 2, cellY + step / 2, v === null ? '—' : `$${v}$`, color, 16, step);
      });
    });
    B.plotTitles('同一个整数的两个余数', '每组余数对应的最小非负解');
    r1(`$${a}$`); r2(`$${b}$`); period(`$${lcm}$`); representative(`$${x % lcm}$`);
    equation(`$x\\equiv ${a}\\pmod{${m1}}$，$x\\equiv ${b}\\pmod{${m2}}$`);
    judge(lcm === m1 * m2 ? `模数互素，每格都有解，模 $${lcm}$ 唯一` : `横线表示无解的组合。选中格的全部解为 $x=${x % lcm}+${lcm}t$，$t\\in\\mathbb Z$`);
  };
  integerSlider(B, '模 m₁', st, 'm1', 3, 6, 'm_1');
  integerSlider(B, '模 m₂', st, 'm2', 3, 6, 'm_2');
  integerSlider(B, 'x', st, 'x', 0, 35, 'x');
  B.hintM('沿滑块逐步增加 $x$，观察高亮格何时第一次回到原位。');
  B.render();
  return B;
}
