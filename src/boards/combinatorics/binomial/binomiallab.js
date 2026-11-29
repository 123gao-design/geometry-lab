/* 图 项1 · 展开式与通项
   (a+b)^n 是 n 个 (a+b) 相乘。每个括号里取 a 或 b，取到 k 个 b 的取法有 C(n,k) 种，
   所以含 a^(n−k)b^k 的项共 C(n,k) 个，这就是通项 T(k+1)=C(n,k)a^(n−k)b^k。
   画布把 n 对括号并排画出：前 k 个取 b 并以金色标出，其余取 a 并以蓝色标出。 */
import { V, mk } from '../../../lib/board.js';
import { GroupedChapterBoard } from '../../grouped-chapter-board.js';

export function createBoard(root) {
  const W = 640, H = 322;
  const B = new GroupedChapterBoard(root, W, H);
  B.values.classList.add('single-reading-row');
  const keys = [['blue', '取 $a$'], ['gold', '取 $b$']];
  const st = { n: 5, k: 2 };
  const cT = B.readout('通项', 'gold'), cC = B.readout('系数', 'blue'), cJ = B.chipM('判读');

  const CN = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };

  B.renderFn = () => {
    const { n, k } = st;
    const C = CN(n, k);
    B.setLegend(k === 0 ? [keys[0]] : k === n ? [keys[1]] : keys);

    B.tex(V(W / 2, 56), `$(a+b)^{${n}}$`, { size: 16, anchor: 'mid', color: '#e8eef7', w: 200 });

    const sp = 84, x0 = W / 2 - (n - 1) * sp / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * sp, takeB = i < k;
      // 每个括号从上方 a 框延伸到下方 b 框，表示同一因子的两种选择。
      for (const side of [-1, 1]) {
        const outer = x + side * 37, inner = x + side * 26;
        mk('path', {
          d: `M ${inner} 118 C ${outer} 133 ${outer} 189 ${inner} 204`,
          fill: 'none', stroke: '#8fa3bd', 'stroke-width': 2.2, 'stroke-linecap': 'round',
        }, B.dyn);
      }
      const box = (y, on, color, ch) => {
        B.dyn.appendChild(mk('rect', {
          x: x - 20, y, width: 40, height: 32, rx: 8,
          fill: on ? color : B.wash('guide', .05), 'fill-opacity': on ? .22 : 1,
          stroke: on ? color : '#3f5f8f', 'stroke-width': on ? 1.7 : 1,
        }, B.dyn));
        B.text(V(x, y + 23), ch, { fill: on ? color : '#5c6a80', 'font-size': 15, 'font-weight': on ? 700 : 400 });
      };
      box(124, !takeB, '#5cadff', 'a');
      box(166, takeB, '#ffd166', 'b');
    }

    B.tex(V(W / 2, 245), `取 $${n - k}$ 个 $a$，取 $${k}$ 个 $b$`, { size: 14, anchor: 'mid' });
    B.tex(V(W / 2, 292), `$\\mathrm{C}_{${n}}^{${k}}=${C}$ 种取法，合并成一项`, { size: 14, anchor: 'mid', color: '#ffd166', w: 420 });

    cT(`$T_{${k + 1}}=\\mathrm{C}_{${n}}^{${k}}a^{${n - k}}b^{${k}}=${C}a^{${n - k}}b^{${k}}$`);
    cC(`$\\mathrm{C}_{${n}}^{${k}}=${C}$`);
    cJ(`从 ${n} 个括号里挑 ${k} 个取 b，剩下的取 a，共 ${C} 种挑法，同类项合并后系数为 ${C}`);
  };

  const kS = B.slider('取 b 的个数 k', 0, 6, 1, st.k, v => { st.k = Math.min(v, st.n); if (v > st.n) kS.sync(st.n); B.render(); }, 'k');
  const nS = B.slider('指数 n', 2, 6, 1, st.n, v => { st.n = v; if (st.k > v) { st.k = v; kS.sync(v); } B.render(); }, 'n');

  const PRE = [
    { nm: '① $n=5$，$k=2$', n: 5, k: 2 },
    { nm: '② 末项 $n=6$，$k=6$', n: 6, k: 6 },
    { nm: '③ 首项 $k=0$', n: 5, k: 0 },
  ];
  const btns = PRE.map((p, i) => B.btnM(p.nm, () => {
    st.n = p.n; st.k = p.k;
    nS.sync(p.n); kS.sync(p.k);
    btns.forEach((b, j) => b.classList.toggle('on', j === i));
    B.render();
  }, { on: i === 0 }));

  B.hint('每对括号必取一个字母：数一数取到的 b 有几个，就锁定通项的下标');
  B.render();
  return B;
}
