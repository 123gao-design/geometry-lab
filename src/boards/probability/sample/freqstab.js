/* 图 概2a · 频率的稳定性
   一枚正面概率为 p 的硬币投 n 次，前 n 次里正面出现的比例画出频率折线。
   次数少时折线大幅上下摆动，次数增多后挤在 p 附近 —— 频率稳定于概率，这是用频率估计概率的依据。
   投掷序列由固定种子的伪随机数生成，同一个 n 每次看到的结果相同。 */
import { V, mk } from '../../../lib/board.js';
import { GroupedChapterBoard } from '../../grouped-chapter-board.js';

export function createBoard(root, onSeriesChange) {
  const W = 820, H = 460;
  const B = new GroupedChapterBoard(root, W, H);
  B.setLegend([['mint', '累计正面频率'], ['gold', '理论概率', 'dashed'], ['red', '当前频率', 'point']]);
  const st = { p: .5, n: 200 };
  const cN = B.readout('试验次数'), cF = B.readout('正面频率'), cJ = B.chipM('判读');

  // 固定种子的伪随机序列：改变 p 或 n 只是换阈值、换长度，同一次投掷的读数不跳
  let seed = 20241110;
  const rnd = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const U = Array.from({ length: 1200 }, rnd);

  const X0 = 80, X1 = 758, Y0 = 410, Y1 = 76;   // 图区：次数 1..n、频率 0..1
  const px = k => X0 + (X1 - X0) * (k - 1) / Math.max(1, st.n - 1);
  const py = f => Y0 - (Y0 - Y1) * f;

  const inspect = B.readout('探针读数');
  let updateProbe, lastP, lastN;
  B.svg.addEventListener('pointermove', event => {
    if (B._inkOn || event.buttons) return;
    const point = B.px(event);
    updateProbe?.(point.x >= X0 && point.x <= X1 && point.y >= Y1 && point.y <= Y0
      ? Math.round(1 + (point.x - X0) * (st.n - 1) / (X1 - X0)) : st.n);
  });
  B.svg.addEventListener('pointerleave', () => updateProbe?.(st.n));

  B.renderFn = () => {
    const { p, n } = st;
    const hit = k => U[k - 1] < p;
    for (let i = 0; i <= 20; i++) {
      const v = i / 20, major = i % 2 === 0;
      B.seg(V(X0, py(v)), V(X1, py(v)), {
        stroke: '#3f5f8f', 'stroke-width': major ? 1 : .7, 'stroke-opacity': major ? .58 : .32,
        'stroke-dasharray': major ? 'none' : '2 4',
      });
      if (major) B.text(V(X0 - 9, py(v) + 4), v.toFixed(1), { fill: '#8fa3bd', 'font-size': 12, 'text-anchor': 'end' });
    }
    B.arrow(V(X0, Y0), V(X1 + 16, Y0), { stroke: '#8fa3bd', 'stroke-width': 1.15, head: 7, wide: 3 });
    B.arrow(V(X0, Y0), V(X0, Y1 - 12), { stroke: '#8fa3bd', 'stroke-width': 1.15, head: 7, wide: 3 });
    B.text(V(X0 - 8, Y1 - 17), '频率', { fill: '#8fa3bd', 'font-size': 12, 'text-anchor': 'end' });
    const stride = [1, 2, 5, 10, 20, 50, 100, 200, 250].find(v => v >= n / 7);
    const ticks = [1];
    for (let k = stride; k < n; k += stride) {
      if (px(k) - px(1) > 34 && px(n) - px(k) > 34) ticks.push(k);
    }
    for (const k of [...ticks, n]) {
      B.seg(V(px(k), Y0), V(px(k), Y0 + 5), { stroke: '#8fa3bd' });
      B.text(V(px(k), Y0 + 19), String(k), { fill: '#8fa3bd', 'font-size': 12 });
    }
    B.text(V((X0 + X1) / 2, 449), '投掷次数', { fill: '#8fa3bd', 'font-size': 13 });

    B.seg(V(X0, py(p)), V(X1, py(p)), { stroke: '#ffd166', 'stroke-width': 1.5, 'stroke-dasharray': '6 5' });
    B.text(V(X1 - 6, py(p) - 8), `$p=${p}$`, { fill: '#ffd166', 'font-size': 12, 'text-anchor': 'end' });

    // 最近 48 次的结果条：金为正面、蓝为反面
    const m = Math.min(48, n);
    for (let i = 0; i < m; i++) {
      const k = n - m + i + 1;
      B.dyn.appendChild(mk('rect', {
        x: X0 + i * 13, y: 34, width: 11, height: 12, rx: 2.5,
        fill: hit(k) ? '#ffd166' : '#5cadff', 'fill-opacity': hit(k) ? .85 : .45,
      }, B.dyn));
    }
    B.text(V(X0, 24), `最近 $${m}$ 次投掷（金色为正面，蓝色为反面）`, { fill: '#8fa3bd', 'font-size': 11.5, 'text-anchor': 'start' });

    // 频率折线
    const rows = [];
    let heads = 0, d = '';
    for (let k = 1; k <= n; k++) {
      if (hit(k)) heads++;
      rows.push({ 次数: k, 正面数: heads, 累计频率: heads / k });
      d += `${k === 1 ? 'M' : 'L'}${px(k).toFixed(2)} ${py(heads / k).toFixed(2)} `;
    }
    const f = heads / n;
    B.dyn.appendChild(mk('path', { d, fill: 'none', stroke: '#67e8f9', 'stroke-width': 1.8 }, B.dyn));
    B.dot(V(px(n), py(f)), 5, { fill: '#ff7b8a' });

    const guide = B.seg(V(X1, Y1), V(X1, Y0), { stroke: B.diagramColors.guide, 'stroke-dasharray': '3 4', visibility: 'hidden' });
    const probe = mk('circle', { r: 3.2, fill: B.diagramColors.mint, visibility: 'hidden' }, B.dyn);
    let previous = 0;
    updateProbe = k => {
      if (k === previous) return;
      previous = k;
      const row = rows[k - 1], x = px(k), visibility = k === n ? 'hidden' : 'visible';
      guide.setAttribute('x1', x); guide.setAttribute('x2', x); guide.setAttribute('visibility', visibility);
      probe.setAttribute('cx', x); probe.setAttribute('cy', py(row.累计频率)); probe.setAttribute('visibility', visibility);
      inspect(`第 $${k}$ 次，正面 $${row.正面数}$ 次，频率 $${row.累计频率.toFixed(3)}$`);
    };
    updateProbe(n);
    if (onSeriesChange && (p !== lastP || n !== lastN)) {
      lastP = p; lastN = n;
      onSeriesChange(rows, p);
    }

    const sd = Math.sqrt(p * (1 - p) / n), gap = Math.abs(f - p);
    cN(`$n=${n}$，正面 ${heads} 次`);
    cF(`$\\dfrac{${heads}}{${n}}\\approx${f.toFixed(3)}$`);
    cJ(gap <= 2 * sd
      ? `与 p 相差 ${gap.toFixed(3)}，在 2 倍标准差 ${(2 * sd).toFixed(3)} 之内，频率稳定在概率附近`
      : `与 p 相差 ${gap.toFixed(3)}，超出 2 倍标准差 ${(2 * sd).toFixed(3)}，本次样本的频率偏离理论值较多`);
  };

  B.slider('正面概率 p', .1, .9, .05, st.p, v => { st.p = v; B.render(); }, 'p');
  B.slider('试验次数 n', 5, 1200, 5, st.n, v => { st.n = v; B.render(); }, 'n');

  B.hint('次数少时折线上下乱跳，次数一多就贴住 p 那条虚线');
  B.render();
  return B;
}
