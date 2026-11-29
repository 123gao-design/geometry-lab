/* 图 级2 · 比值判别机：相邻两项的比值有没有极限，极限落在 1 的哪一侧
   四档通项：1/n²（ρ=1 失效）、2ⁿ/n!（ρ=0）、n!/10ⁿ（ρ=∞）、n/2ⁿ（ρ=1/2）。
   蓝点是比值数列，红线 y=1 是分界，绿虚线是极限。
 */
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt, mk } from '../../../lib/board.js';
import { probeLabel } from '../probe-view.js';

const fact = n => { let s = 1; for (let i = 2; i <= n; i++) s *= i; return s; };

const F = [
  { t: '$\\sum\\dfrac{1}{n^2}$', a: n => 1 / (n * n), rho: 1, read: '比值趋于 1，判别法在这条线上失效，须改用 p 级数的结论（p=2 收敛）' },
  { t: '$\\sum\\dfrac{2^n}{n!}$', a: n => Math.pow(2, n) / fact(n), rho: 0, read: '阶乘涨得比指数快，比值一路压到零，级数收敛' },
  { t: '$\\sum\\dfrac{n!}{10^n}$', a: n => fact(n) / Math.pow(10, n), rho: Infinity, read: '分母的指数追不上阶乘，比值无限增大，级数发散' },
  { t: '$\\sum\\dfrac{n}{2^n}$', a: n => n / Math.pow(2, n), rho: 0.5, read: '比值趋于 1/2，落在 1 的左侧，级数收敛' },
];
const N = 30;

export function createBoard(root) {
  const W = 645, H = 383;
  const B = new SidebarChapterBoard(root, W, H);
  B.proof.classList.add('compact-calculus-notes');
  const seriesFormula = B.sideFormula('当前级数');
  const ratioRule = B.sideFormula('比值判别');
  const st = { k: 0, n: 6 };
  const cR = B.readout('比值'), cL = B.readout('极限 ρ'), cJ = B.chipM('判读');

  B.setLegend([['blue', '相邻项比值', 'point'], ['red', '分界线', 'dashed'], ['gold', '当前比值', 'point']]);

  B.renderFn = () => {
    const S = F[st.k];
    const m = B.mapFit(0, N + 1, 0, 3.2, [40, 28, 572, 326], 14);
    B.grid({ ...m, sx: 5, sy: 1, lx: 5, ly: 1, xt: [5, 10, 15, 20, 25], yt: [1, 2] });
    B.seg(V(m.px(0), m.py(1)), V(m.px(N + 1), m.py(1)), { stroke: '#ff7b8a', 'stroke-width': 1.4, 'stroke-dasharray': '6 5' });
    B.textM(V(m.px(N + 1) - 4, m.py(1) - 10), 'ρ=1 分界', { 'font-size': 11, fill: '#ff7b8a', 'text-anchor': 'end' });

    const rs = [];
    for (let n = 1; n <= N; n++) rs.push([n, S.a(n + 1) / S.a(n)]);
    rs.forEach(([n, r]) => {
      if (!(r >= 0) || r > 3.2) return;
      mk('circle', { cx: m.px(n).toFixed(1), cy: m.py(r).toFixed(1), r: 3, fill: '#5cadff' }, B.dyn);
    });
    const pts = rs.filter(([, r]) => r >= 0 && r <= 3.2);
    if (pts.length > 1) mk('polyline', {
      points: pts.map(p => `${m.px(p[0]).toFixed(1)},${m.py(p[1]).toFixed(1)}`).join(' '),
      fill: 'none', stroke: '#5cadff', 'stroke-width': 1.2, 'stroke-opacity': .45,
    }, B.dyn);
    if (isFinite(S.rho) && S.rho <= 3) {
      B.seg(V(m.px(0), m.py(S.rho)), V(m.px(N + 1), m.py(S.rho)), { stroke: '#4ade80', 'stroke-width': 1.3, 'stroke-dasharray': '6 5' });
      B.textM(V(m.px(N + 1) - 4, m.py(S.rho) + 14), 'ρ', { 'font-size': 11.5, fill: '#4ade80', 'text-anchor': 'end' });
    }
    const cur = rs[st.n - 1][1];
    B.dot(V(m.px(st.n), m.py(cur)), 5, { fill: '#ffd166' });
    probeLabel(B, V(m.px(st.n), m.py(cur) - 12), `$${fmt(cur, 3)}$`, { size: 11.5, color: '#ffd166' });

    seriesFormula(S.t);
    ratioRule(S.read);

    cR(`$=${fmt(cur, 3)}$`);
    cL(isFinite(S.rho) ? `$=${fmt(S.rho, 2)}$` : '$=\\infty$');
    if (S.rho < 1) cJ('极限比值小于 1：越往后项缩得越快，级数收敛', 'ok');
    else if (S.rho > 1) cJ('极限比值大于 1：后项不比前项小，级数发散');
    else cJ('极限比值恰为 1：这条判别法给不出结论，要换别的办法');
  };

  const bts = F.map((S, i) => B.btnM('①②③④'[i] + ' ' + S.t, () => {
    st.k = i; bts.forEach((b, j) => b.classList.toggle('on', j === i)); B.render();
  }, { on: i === 0 }));
  B.slider('n =', 1, N, 1, st.n, v => { st.n = v; B.render(); }, 'n');
  B.hintM('拖 $n$：比值的极限落在 $1$ 的左侧就收敛，右侧就发散，正落在 $1$ 上判别法失效');
  B.render();
  return B;
}
