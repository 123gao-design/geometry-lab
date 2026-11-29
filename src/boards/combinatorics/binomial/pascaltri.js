/* 图 项2 · 杨辉三角与系数性质
   每一行的第 k 个数是 C(n,k)，两端都是 1，中间每个数等于肩上两数之和。
   同一行里 C(n,k)=C(n,n−k) 成对相等，系数从两端向中间先增后减，中间一项（或两项）最大；
   整行系数相加得 2^n。画布把 0..6 行并排铺开，选中项与它的对称项分别标成金色与蓝色。 */
import { V, mk } from '../../../lib/board.js';
import { GroupedChapterBoard } from '../../grouped-chapter-board.js';

export function createBoard(root) {
  const W = 540, H = 370;
  const B = new GroupedChapterBoard(root, W, H);
  const st = { n: 5, k: 1 };
  const cR = B.readout('本行'), cK = B.readout('选中项'), cS = B.readout('对称项'), cJ = B.chipM('判读');

  const CN = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };

  B.renderFn = () => {
    const { n, k } = st, kk2 = n - k;
    const position = (row, col) => V(W / 2 + (col - row / 2) * 56, 36 + row * 48);
    const parents = n === 0 ? [] : [k - 1, k].filter(col => col >= 0 && col < n);
    const keys = k === kk2 ? [['gold', '所选项与对称项重合']] : [['gold', '所选项'], ['blue', '对称项']];
    if (parents.length) keys.push(['mint', '上一行的来源项']);
    B.setLegend(keys);

    const target = position(n, k);
    for (const col of parents) {
      const from = position(n - 1, col);
      const dx = target.x - from.x, dy = target.y - from.y, len = Math.hypot(dx, dy);
      B.arrow(V(from.x + 14 * dx / len, from.y + 14 * dy / len),
        V(target.x - 15 * dx / len, target.y - 15 * dy / len),
        { stroke: '#67e8f9', 'stroke-width': 1.6, head: 6, wide: 3 });
    }
    for (let row = 0; row <= 6; row++) {
      for (let col = 0; col <= row; col++) {
        const p = position(row, col);
        const selected = row === n && col === k;
        const symmetric = row === n && col === kk2;
        const parent = row === n - 1 && parents.includes(col);
        const tone = selected ? 'gold' : symmetric ? 'blue' : 'mint';
        const stroke = selected ? '#ffd166' : symmetric ? '#5cadff' : '#67e8f9';
        const marked = selected || symmetric || parent;
        if (marked) {
          mk('circle', { cx: p.x, cy: p.y, r: 13, fill: B.wash(tone, .15), stroke, 'stroke-width': 1.5 }, B.dyn);
        }
        B.text(V(p.x, p.y + 4), String(CN(row, col)), {
          fill: marked ? stroke : row === n ? '#c8d4e4' : '#5c6a80',
          'font-size': marked ? 13.5 : 12, 'font-weight': marked ? 700 : 400,
        });
      }
    }
    const left = k === 0 ? 0 : CN(n - 1, k - 1);
    const right = k === n ? 0 : CN(n - 1, k);
    const sum = n === 0 ? '顶端初值 $1$' : parents.length === 1
      ? `边外按 $0$ 计，$${left}+${right}=1$`
      : `肩上两数相加，$${left}+${right}=${CN(n, k)}$`;
    B.tex(V(W / 2, 352), sum, { anchor: 'mid', size: 14, color: '#ffd166' });

    const rowSum = 2 ** n;
    cR(`第 ${n} 行共 ${n + 1} 项，和 $2^{${n}}=${rowSum}$`);
    cK(`$\\mathrm{C}_{${n}}^{${k}}=${CN(n, k)}$`);
    cS(`$\\mathrm{C}_{${n}}^{${kk2}}=${CN(n, kk2)}$`);
    cJ(n === 0 ? '第零行只有一个初值，也是本行唯一的项。' : n % 2 ? 'n 为奇数：正中间两项并列最大，两端的 1 最小，系数先增后减'
      : 'n 为偶数：正中间一项最大，向两端逐项减小，两端都是 1');
  };

  const kS = B.slider('第几个系数 k', 0, 6, 1, st.k, v => { st.k = Math.min(v, st.n); if (v > st.n) kS.sync(st.n); B.render(); }, 'k');
  const nS = B.slider('行号 n', 0, 6, 1, st.n, v => { st.n = v; if (st.k > v) { st.k = v; kS.sync(v); } B.render(); }, 'n');

  B.hint('选中一项：与它对称的那一项相等，整行系数相加是 2 的 n 次方');
  B.render();
  return B;
}
