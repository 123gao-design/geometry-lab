/* 图 和2 · 等差乘等比机
   a_k=kq^{k−1}。S_n 与 qS_n 逐列摆在同一基线上：第 j 列左边是 a_j（蓝），右边是 q a_{j−1}（橙），
   两者高度差恰好是 q^{j−1}（绿色竖段）。相减后这些差拼成一段等比数列，末列再减去 nq^n。 */
import { ChapterBoard } from '../../chapter-board.js';
import { mk, V, fmt } from '../../../lib/board.js';

export function createBoard(root) {
  const W = 680, H = 346;
  const B = new ChapterBoard(root, W, H, { proof: true });
  B.setLegend([['blue', '$S_n$'], ['orange', '$qS_n$'], ['green', '同列之差']]);
  const st = { q: 2, n: 4 };
  const PRE = [{ nm: '① q=2', q: 2 }, { nm: '② q=3', q: 3 }];
  const cA = B.readout('通项'), cD = B.formula('相减结果'), cS = B.readout('Sₙ');

  const step = B.sideFormula('错位相减');
  const residual = B.sideFormula('中间各列'), tail = B.sideFormula('末列只减不加');
  B.renderFn = () => {
    const q = st.q, n = st.n;
    const a = k => k * q ** (k - 1);
    const difference = (q ** n - 1) / (q - 1) - n * q ** n;
    const S = difference / (1 - q);
    const maxV = Math.max(a(n), n * q ** n);
    const X0 = 36, BW = 590, cw = BW / (n + 1);
    const yB = 307, HH = 245;
    const sc = HH / maxV;
    B.seg(V(X0, yB), V(X0 + BW, yB), { stroke: '#2b4260', 'stroke-width': 1.4 });
    const bar = (x, w, v, col, op, stroke, dash) => mk('rect',
      { x, y: yB - v * sc, width: w, height: Math.max(v * sc, 1.2), fill: col, 'fill-opacity': op,
        stroke, 'stroke-width': 1.2, ...(dash ? { 'stroke-dasharray': dash } : {}) }, B.dyn);
    for (let j = 1; j <= n + 1; j++) {
      const xc = X0 + (j - 1) * cw;
      if (j <= n) {
        const w = cw * .34;
        bar(xc + cw * .1, w, a(j), '#5cadff', .36, '#5cadff');
        if (j === 1) B.tex(V(xc + cw * .27, yB - a(1) * sc - 12), `$a_1=${fmt(a(1), 0)}$`, { size: 10.5, anchor: 'mid', color: '#ffd166', w: 90 });
        if (j > 1) {
          // 绿色竖段：本列相减的剩余量
          const v2 = q * a(j - 1);
          const y1 = yB - v2 * sc, y0 = yB - a(j) * sc;
          if (y1 - y0 > 6)
            B.seg(V(xc + cw * .62, y0), V(xc + cw * .62, y1), { stroke: '#4ade80', 'stroke-width': 3 });
        }
      }
      if (j >= 2) {
        const w = cw * .34, v = q * a(j - 1);
        bar(xc + cw * .56, w, v, '#ff9e4a', .32, j === n + 1 ? '#ff7b8a' : '#ff9e4a', j === n + 1 ? '5 4' : '');
        if (j === n + 1) B.tex(V(xc + cw * .73, yB - v * sc - 12), `$-${n}q^{${n}}$`, { size: 10.5, anchor: 'mid', color: '#ff7b8a', w: 100 });
      }
      B.text(V(xc + cw / 2, yB + 18), String(j), { 'font-size': 11.5, fill: '#93a1b5' });
    }
    step('将橙柱右移一列。对第 $2$ 至 $n$ 列，蓝柱减橙柱，留下绿色竖段。');
    residual('$a_k-qa_{k-1}=q^{k-1}$');
    tail(`$-qa_{${n}}=-${n}q^{${n}}$`);
    // 徽章
    cA(`$a_k=k\\cdot${fmt(q, 1)}^{\\,k-1}$`);
    cD(`$S_n-qS_n=\\dfrac{${fmt(q, 1)}^{${n}}-1}{${fmt(q, 1)}-1}-${n}\\cdot${fmt(q, 1)}^{${n}}=${difference}$`);
    cS(`$S_{${n}}=${S}$`);
  };

  const slQ = B.slider('公比 q', 2, 3, 0.5, 2, v => { st.q = v; B.render(); });
  B.slider('n =', 2, 6, 1, 4, v => { st.n = v; B.render(); });
  const btns = PRE.map((p, i) => B.btn(p.nm, () => {
    st.q = p.q;
    slQ.sync(st.q);
    btns.forEach((b, j) => b.classList.toggle('on', j === i));
    B.render();
  }, { on: i === 0 }));

  B.hint('第 $2$ 至 $n$ 列的高差是 $q^{k-1}$，最右列只有橙柱，须单独减去');
  B.render();
  return B;
}
