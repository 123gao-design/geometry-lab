/* 图 级4a · 幂级数收敛半径机：数轴上标出收敛区间，再取一点看部分和靠不靠得住
   四档：Σxⁿ/n（R=1）、Σxⁿ/n!（R=∞）、Σn!xⁿ（R=0）、Σxⁿ（R=1）。
   上条是数轴与收敛带，下框画部分和随 n 的变化。滑块的 x 是取点，金点为当前点。
 */
import { SidebarChapterBoard } from '../../grouped-chapter-board.js';
import { V, fmt, mk } from '../../../lib/board.js';

const fact = n => { let s = 1; for (let i = 2; i <= n; i++) s *= i; return s; };

const F = [
  { t: '$\\sum\\dfrac{x^n}{n}$', term: (x, n) => Math.pow(x, n) / n, R: 1, xr: [-3, 3], rad: '收敛半径 $R=1$', read: '$x=-1$ 条件收敛，$x=1$ 发散。' },
  { t: '$\\sum\\dfrac{x^n}{n!}$', term: (x, n) => Math.pow(x, n) / fact(n), R: Infinity, xr: [-3, 3], rad: '收敛半径 $R=\\infty$', read: '对每个实数 $x$，级数都绝对收敛。' },
  { t: '$\\sum n!\\,x^n$', term: (x, n) => fact(n) * Math.pow(x, n), R: 0, xr: [-3, 3], rad: '收敛半径 $R=0$', read: '只有 $x=0$ 时通项趋于零。' },
  { t: '$\\sum x^n$', term: (x, n) => Math.pow(x, n), R: 1, xr: [-3, 3], rad: '收敛半径 $R=1$', read: '$x=\\pm1$ 时通项均不趋于零。' },
];
const N = 30;

export function createBoard(root) {
  const W = 650, H = 394;
  const B = new SidebarChapterBoard(root, W, H);
  B.proof.classList.add('compact-calculus-notes');
  const seriesFormula = B.sideFormula('当前幂级数');
  const partialSum = B.sideFormula('部分和');
  const endpointRule = B.sideFormula('端点判别');
  const st = { k: 0, x: 0.6 };
  const cR = B.readout('收敛半径'), cD = B.readout('收敛域'), cJ = B.chipM('判读');

  B.setLegend([['green', '收敛域'], ['gold', '取样位置', 'point'], ['blue', '部分和', 'point']]);

  B.renderFn = () => {
    const S = F[st.k];
    // 数轴与收敛带
    const m1 = B.mapFit(S.xr[0], S.xr[1], -1, 1, [42, 20, 572, 80], 4);
    const yA = m1.py(0);
    B.seg(V(m1.px(S.xr[0]), yA), V(m1.px(S.xr[1]), yA), { stroke: '#93a1b5', 'stroke-width': 1.1 });
    if (S.R === 1) {
      const lo = Math.max(S.xr[0], -S.R), hi = Math.min(S.xr[1], S.R);
      mk('rect', { x: m1.px(lo), y: yA - 12, width: Math.max(2, m1.px(hi) - m1.px(lo)), height: 24, fill: '#4ade80', 'fill-opacity': .16, stroke: '#4ade80', 'stroke-opacity': .5, rx: 5 }, B.dyn);
      [-S.R, S.R].forEach(r => {
        mk('circle', { cx: m1.px(r), cy: yA, r: 4, fill: st.k === 0 && r === -1 ? '#4ade80' : '#0a0d14', stroke: '#4ade80', 'stroke-width': 1.4 }, B.dyn);
      });
    } else if (S.R === Infinity) {
      mk('rect', { x: m1.px(S.xr[0]) + 4, y: yA - 12, width: m1.px(S.xr[1]) - m1.px(S.xr[0]) - 8, height: 24, fill: '#4ade80', 'fill-opacity': .16, stroke: '#4ade80', 'stroke-opacity': .5, rx: 5 }, B.dyn);
    } else {
      mk('circle', { cx: m1.px(0), cy: yA, r: 4.5, fill: '#4ade80' }, B.dyn);
    }
    [-2, -1, 0, 1, 2].forEach(t => {
      B.textM(V(m1.px(t), yA + 20), fmt(t, 0), { 'font-size': 10.5, fill: '#8fa3bd', 'text-anchor': 'middle' });
    });
    B.textM(V(m1.px(S.xr[1]) , yA - 22), '收敛域', { 'font-size': 11, fill: '#4ade80', 'text-anchor': 'end' });
    B.seg(V(m1.px(st.x), yA - 10), V(m1.px(st.x), yA - 3), { stroke: '#ffd166' });
    B.dot(V(m1.px(st.x), yA - 12), 5, { fill: '#ffd166' });

    // 部分和
    const m = B.mapFit(0, N + 1, -4, 4, [42, 110, 572, 264], 12);
    B.grid({ ...m, sx: 5, sy: 1, lx: 5, ly: 2, xt: [5, 10, 15, 20, 25], yt: [-2, 2] });
    let s = 0;
    const pts = [];
    for (let n = 1; n <= N; n++) { s += S.term(st.x, n); pts.push([n, s]); }
    pts.forEach(([n, v]) => {
      if (!(v >= -4) || v > 4) return;
      mk('circle', { cx: m.px(n).toFixed(1), cy: m.py(v).toFixed(1), r: 2.6, fill: '#5cadff' }, B.dyn);
    });
    const inside = pts.filter(([, v]) => v >= -4 && v <= 4);
    if (inside.length > 1) mk('polyline', {
      points: inside.map(p => `${m.px(p[0]).toFixed(1)},${m.py(p[1]).toFixed(1)}`).join(' '),
      fill: 'none', stroke: '#5cadff', 'stroke-width': 1.4, 'stroke-opacity': .55,
    }, B.dyn);
    const last = pts[pts.length - 1][1];

    cR(isFinite(S.R) ? `$=${S.R}$` : '$=\\infty$');
    cD(S.R === 0 ? '$x=0$' : st.k === 0 ? '$[-1,1)$' : S.R === 1 ? '$(-1,1)$' : '$(-\\infty,+\\infty)$');
    if (S.R === Infinity) cJ('整条数轴都收敛，取多大的 x 都行', 'ok');
    else if (S.R === 0) cJ('只有 $x=0$ 时收敛，此处各项都为零');
    else if (Math.abs(st.x) < S.R) cJ('x 落在收敛区间内：部分和越来越稳', 'ok');
    else if (st.k === 0 && st.x === -1) cJ('左端点给出交错调和级数，条件收敛。', 'ok');
    else cJ('此处的部分和不收敛。');

    seriesFormula(S.t);
    let value = fmt(last, 4);
    if (Math.abs(last) >= 1e5) {
      const [mantissa, exponent] = last.toExponential(3).split('e');
      value = `${mantissa}\\times10^{${Number(exponent)}}`;
    }
    partialSum(`$S_{30}\\approx${value}$`);
    endpointRule(S.read);
  };

  const bts = F.map((S, i) => B.btnM('①②③④'[i] + ' ' + S.t, () => {
    st.k = i; bts.forEach((b, j) => b.classList.toggle('on', j === i)); B.render();
  }, { on: i === 0 }));
  B.slider('x =', -3, 3, 0.05, st.x, v => { st.x = v; B.render(); }, 'x');
  B.hintM('拖 $x$ 走进或走出收敛带：带内部分和稳住，带外一路发散');
  B.render();
  return B;
}
