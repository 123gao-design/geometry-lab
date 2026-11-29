import { V, mk } from '../../../lib/board.js';
import { PairedPlotBoard } from '../../grouped-chapter-board.js';
import { factors, integerSlider, label, totient } from '../number-board.js';

function mu(d) {
  const fac = factors(d);
  return fac.some(([, e]) => e > 1) ? 0 : (-1) ** fac.length;
}

export function createBoard(root) {
  const B = new PairedPlotBoard(root), st = { n: 12 };
  const count = B.readout('$\\tau(n)$', 'blue'), sum = B.readout('$\\sigma(n)$', 'violet');
  const phi = B.readout('$\\varphi(n)$', 'mint'), muSum = B.readout('除数上的 $\\mu$ 和', 'gold');
  const identity = B.sideFormula('反演中的消去恒等式'), judge = B.chipM('判读');
  B.setLegend([['green', '$\\mu=1$', 'point'], ['red', '$\\mu=-1$', 'point'], ['guide', '$\\mu=0$', 'point'], ['gold', '部分和']]);
  const presets = [1, 12, 36];
  const slider = integerSlider(B, '整数 n', st, 'n', 1, 48, 'n');
  const buttons = presets.map((n, i) => B.btnM(['①', '②', '③'][i] + ` $n=${n}$`, () => {
    st.n = n; slider.sync(n); B.render();
  }, { on: st.n === n }));
  B.renderFn = () => {
    const { n } = st, divisors = [];
    for (let d = 1; d <= n; d++) if (n % d === 0) divisors.push(d);
    buttons.forEach((btn, i) => btn.classList.toggle('on', n === presets[i]));
    const color = v => v > 0 ? '#4ade80' : v < 0 ? '#ff7b8a' : '#93a1b5';
    const m = B.isoFit(-.05 * n, n * 1.07, -.05 * n, n * 1.07, B.leftPlot, 16);
    const step = n < 5 ? 1 : n <= 12 ? 2 : n <= 24 ? 5 : 10;
    B.grid({ ...m, sx: step, sy: step, axLab: 'd', ayLab: 'e' });
    B.plot(x => n / x, m, { x0: n / m.Y1, x1: m.X1, stroke: '#67e8f9', 'stroke-width': 1.7 });
    const values = divisors.map(mu);
    divisors.forEach((d, i) => B.dot(V(m.px(d), m.py(n / d)), 5, { fill: color(values[i]) }));
    let total = 0;
    const sums = values.map(v => total += v);
    const lo = Math.min(-1, ...sums), hi = Math.max(1, ...sums);
    const bars = B.mapFit(-.55, divisors.length - .45, lo - .35, hi + .35, B.rightPlot, 22);
    const width = Math.min(28, (bars.px(1) - bars.px(0)) * .55);
    for (let k = lo; k <= hi; k++) {
      const y = bars.py(k);
      B.seg(V(bars.px(bars.X0), y), V(bars.px(bars.X1), y), { stroke: '#93a1b5', 'stroke-opacity': k === 0 ? .72 : .23 });
      label(B, bars.px(bars.X0) - 13, y, `$${k}$`, '#93a1b5', 11, 21);
    }
    divisors.forEach((d, i) => {
      const x = bars.px(i), v = values[i], y = bars.py(v);
      mk('rect', { x: x - width / 2, y: Math.min(y, bars.py(0)), width, height: Math.max(2, Math.abs(y - bars.py(0))),
        fill: color(v), 'fill-opacity': .5 }, B.dyn);
      label(B, x, bars.py(lo - .35) + 13, `$${d}$`, '#aebdd2', 12, 28);
    });
    sums.forEach((v, i) => {
      const p = V(bars.px(i), bars.py(v));
      if (i) B.seg(V(bars.px(i - 1), bars.py(sums[i - 1])), p, { stroke: '#ffd166', 'stroke-width': 1.8 });
      B.dot(p, i === sums.length - 1 ? 5 : 3, { fill: '#ffd166' });
    });
    B.plotTitles(`除数对 $de=${n}$`, '按除数 $d$ 递增累加 $\\mu(d)$');
    count(`$${divisors.length}$`); sum(`$${divisors.reduce((a, b) => a + b, 0)}$`);
    phi(`$${totient(n)}$`); muSum(`$${total}$`);
    identity(`$\\sum_{d\\mid ${n}}\\mu(d)=${total}$`);
    judge(n === 1 ? '唯一的除数是 $1$，其函数值为 $1$' : '正负两类除数的贡献抵消，部分和最终回到 $0$', 'ok');
  };
  B.hintM('左图每个整点对应右图的一根柱，金色折线记录从第一个除数累加到当前除数的结果。');
  B.render();
  return B;
}
