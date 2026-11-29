/* 图 概2b · 几何概型
   ① 长度型：在线段 [0,6] 上随机取一点，落在 [a,b] 内的概率是长度之比 (b−a)/6。
   ② 面积型：在正方形内随机撒点，落在圆内的概率是面积之比 πr²/边长²。
   两种情形都撒同一批固定随机点，用它们的频率去逼近比值 —— 几何概型的概率只与测度有关。 */
import { V, mk } from '../../../lib/board.js';
import { GroupedChapterBoard } from '../../grouped-chapter-board.js';

export function createBoard(root) {
  const W = 820, H = 328;
  const B = new GroupedChapterBoard(root, W, H);
  const legends = [
    [['gold', '所选区间'], ['mint', '区间内样本', 'point'], ['blue', '区间外样本', 'point']],
    [['gold', '圆内样本', 'point'], ['guide', '圆外样本', 'point']],
  ];
  const st = { mode: 0, a: 1.4, b: 3.8, r: 88 };
  const cP = B.readout('概率'), cF = B.readout('频率'), cJ = B.chipM('判读');

  let seed = 7717;
  const rnd = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const U = Array.from({ length: 480 }, rnd);

  const X0 = 110, X1 = 710, SEG = 6;          // 线段 [0,6] 的两个端点
  const ux = u => X0 + (X1 - X0) * u / SEG;
  const SQ = { x: 260, y: 12, s: 280 };
  const CEN = V(SQ.x + SQ.s / 2, SQ.y + SQ.s / 2);

  // 横坐标始终取真实样本位置。横向相邻的点错层摆放以免相互覆盖。
  const lastX = [];
  const samples = U.map(u => SEG * u).sort((a, b) => a - b).map(value => {
    const x = ux(value);
    let row = lastX.findIndex(prev => x - prev >= 5.5);
    if (row < 0) row = lastX.length;
    lastX[row] = x;
    return { value, x, y: 104 - row * 5.5 };
  });

  const showSlider = (input, visible) => { input.parentElement.style.display = visible ? '' : 'none'; };

  B.renderFn = () => {
    const { a, b } = st;
    B.setLegend(legends[st.mode]);

    if (st.mode === 0) {
      const axisY = 121;
      B.text(V(X0, 30), `$${samples.length}$ 个样本在 $[0,6]$ 上的位置`, { fill: '#8fa3bd', 'font-size': 14, 'text-anchor': 'start' });
      B.seg(V(X0, axisY), V(X1, axisY), { stroke: '#8fa3bd', 'stroke-width': 2 });
      B.seg(V(ux(a), axisY), V(ux(b), axisY), { stroke: '#ffd166', 'stroke-width': 5 });
      for (let k = 0; k <= SEG; k++) {
        B.seg(V(ux(k), axisY), V(ux(k), axisY + 6), { stroke: '#8fa3bd' });
        B.text(V(ux(k), axisY + 22), String(k), { fill: '#8fa3bd', 'font-size': 12 });
      }
      let cnt = 0;
      for (const { value, x, y } of samples) {
        const ins = value >= a && value <= b;
        if (ins) cnt++;
        B.dot(V(x, y), 2.3, { fill: ins ? '#67e8f9' : '#5cadff', 'fill-opacity': ins ? .95 : .50 });
      }
      B.textM(V((X0 + X1) / 2, 174), `所选区间 $[${a.toFixed(1)},${b.toFixed(1)}]$，命中 $${cnt}$ 个样本`, { 'font-size': 14, fill: '#ffd166' });

      const pr = (b - a) / SEG;
      const barX = 228, barWidth = 440;
      const ratio = (y, label, value, color) => {
        B.text(V(barX - 14, y + 5), label, { 'font-size': 13, fill: color, 'text-anchor': 'end' });
        mk('rect', { x: barX, y: y - 5, width: barWidth, height: 10, rx: 5, fill: B.wash('guide', .13) }, B.dyn);
        mk('rect', { x: barX, y: y - 5, width: barWidth * value, height: 10, rx: 5, fill: color, 'fill-opacity': .8 }, B.dyn);
        B.textM(V(barX + barWidth + 12, y + 5), `$${(100 * value).toFixed(1)}\\%$`, { 'font-size': 13, fill: color, 'text-anchor': 'start' });
      };
      ratio(225, '区间长度占比', pr, '#ffd166');
      ratio(263, '样本命中频率', cnt / samples.length, '#67e8f9');
      for (const fraction of [0, .5, 1]) {
        const x = barX + barWidth * fraction;
        B.seg(V(x, 280), V(x, 286), { stroke: '#8fa3bd' });
        B.textM(V(x, 308), `$${100 * fraction}\\%$`, { fill: '#8fa3bd', 'font-size': 12 });
      }
      B.seg(V(barX, 280), V(barX + barWidth, 280), { stroke: '#8fa3bd' });
      cP(`$\\dfrac{${b.toFixed(1)}-${a.toFixed(1)}}{6}\\approx${pr.toFixed(3)}$`);
      cF(`$\\dfrac{${cnt}}{${U.length}}\\approx${(cnt / U.length).toFixed(3)}$`);
      cJ(`概率只由长度之比定，与点落在哪一段无关；撒的点越多，频率越贴近 ${pr.toFixed(3)}`);
    } else {
      B.dyn.appendChild(mk('rect', {
        x: SQ.x, y: SQ.y, width: SQ.s, height: SQ.s, rx: 8,
        fill: B.wash('guide', .05), stroke: '#3f5f8f', 'stroke-width': 1.2,
      }, B.dyn));
      B.dyn.appendChild(mk('circle', {
        cx: CEN.x, cy: CEN.y, r: st.r, fill: B.wash('blue', .05), stroke: '#5cadff', 'stroke-width': 1.8,
      }, B.dyn));

      let cnt = 0;
      for (let i = 0; i + 1 < U.length; i += 2) {
        const p = V(SQ.x + U[i] * SQ.s, SQ.y + U[i + 1] * SQ.s);
        const ins = Math.hypot(p.x - CEN.x, p.y - CEN.y) <= st.r;
        if (ins) cnt++;
        B.dot(p, 2.6, { fill: ins ? '#ffd166' : '#8fa3bd', 'fill-opacity': ins ? .95 : .3 });
      }
      const nm = Math.floor(U.length / 2);
      B.text(V(CEN.x, SQ.y + SQ.s + 26), `撒 ${nm} 个点，落进圆内的有 ${cnt} 个`, { fill: '#8fa3bd', 'font-size': 12 });

      const pr = Math.PI * st.r * st.r / (SQ.s * SQ.s);
      cP(`$\\dfrac{\\pi\\cdot${st.r}^{2}}{${SQ.s}^{2}}\\approx${pr.toFixed(3)}$`);
      cF(`$\\dfrac{${cnt}}{${nm}}\\approx${(cnt / nm).toFixed(3)}$`);
      cJ(`圆半径 ${st.r} 时面积之比约 ${pr.toFixed(3)}；改成方框外的形状也一样，只要区域能算出面积`);
    }
  };

  const sa = B.slider('左端 a', 0, 5.4, .2, st.a, v => {
    st.a = v;
    if (st.b <= v) { st.b = +(v + .2).toFixed(1); sb.sync(st.b); }
    B.render();
  }, 'a');
  const sb = B.slider('右端 b', .6, 6, .2, st.b, v => {
    st.b = v;
    if (st.a >= v) { st.a = +(v - .2).toFixed(1); sa.sync(st.a); }
    B.render();
  }, 'b');
  const sr = B.slider('半径 r', 20, 130, 2, st.r, v => { st.r = v; B.render(); }, 'r');

  const btns = [['① 长度型', 0], ['② 面积型', 1]].map(([nm, md], i) => B.btn(nm, () => {
    st.mode = md;
    btns.forEach((b, j) => b.classList.toggle('on', j === i));
    showSlider(sa, md === 0); showSlider(sb, md === 0); showSlider(sr, md === 1);
    B.render();
  }, { on: i === 0 }));
  showSlider(sr, false);

  B.hint('概率就是长度比或面积比，撒点的频率只是把它量出来');
  B.render();
  return B;
}
