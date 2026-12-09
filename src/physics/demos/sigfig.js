import { experimentPanels, experimentPlot, experimentLegend } from './experiment-display.js';
/* 实12 误差与有效数字：
   左栏一把最小分度为 1 mm 的刻度尺，铅笔的左右两端各有一个读数，
   读数要估读到分度值的下一位（0.1 mm），末位因此是估出来的。
   右栏把同一根铅笔反复量若干次，各次读数围着真值散开：
   平均值逐次趋于稳定，平均值的标准不确定度按 σ/√n 收窄。 */
import { label, clamp, fmt } from '../gfx.js';
import { panel } from './axes.js';

const STEP = 0.22;   // 相邻两次读数出现的间隔，秒
const EPS = 0.05;    // 单次读数的估读分散，cm

export function create(st) {
  let t = 0;
  let last = '';

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, pal } = st;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const len = clamp(fn(q.len, 2.55), 1.5, 3);
    const n = clamp(Math.round(fn(q.n, 20)), 5, 40);
    const pos = clamp(fn(q.pos, 0.87), 0.4, 1.4);

    const key = [len, pos, n].join(',');
    if (key !== last) { last = key; t = 0; }
    if (dt > 0) {
      t += dt;
      if (t > n * STEP + 2.8) t = 0;
    }
    const shown = clamp(Math.floor(t / STEP) + 1, 1, n);

    const panels = experimentPanels(st, skyTime, 0.62, '铅笔与毫米尺', '重复测量的分布');
    const { w, h } = panels;

    // ———— 左栏：刻度尺读数 ————
    const rx0 = w * 0.06;
    const rx1 = w * 0.60;
    const span = Math.max(4, Math.ceil(pos+len));                     // 尺面展示 0–4 cm
    const pxCm = (rx1 - rx0) / span;
    const ry = h * 0.47;
    const a = pos, b = pos + len;

    ctx.save();
    ctx.fillStyle = pal.card;
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(rx0, ry, rx1 - rx0, 36, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 刻度：每毫米一道，逢半厘米加长，逢厘米最长并标数
    ctx.save();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 1.1;
    for (let k = 0; k <= span * 10; k++) {
      const x = rx0 + k * pxCm * 0.1;
      const long = k % 10 === 0 ? 18 : k % 5 === 0 ? 12 : 7;
      ctx.beginPath();
      ctx.moveTo(x, ry);
      ctx.lineTo(x, ry + long);
      ctx.stroke();
    }
    ctx.restore();
    for (let k = 0; k <= span; k++) {
      label(ctx, String(k), rx0 + k * pxCm, ry + 28, pal.mut, 'center', 12);
    }


    // 铅笔
    const aPx = rx0 + a * pxCm;
    const bPx = rx0 + b * pxCm;
    ctx.save();
    ctx.fillStyle = pal.blue;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(aPx,ry-34); ctx.lineTo(bPx-12,ry-34);
    ctx.lineTo(bPx,ry-25); ctx.lineTo(bPx-12,ry-17);
    ctx.lineTo(aPx,ry-17); ctx.closePath();
    ctx.fill();
    ctx.restore();
    label(ctx, '铅笔', (aPx + bPx) / 2, ry - 26, pal.bg2, 'center', 12);

    // 两端向尺面的投影
    for (const x of [aPx, bPx]) {
      ctx.save();
      ctx.strokeStyle = pal.purple;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x, ry - 16);
      ctx.lineTo(x, ry + 40);
      ctx.stroke();
      ctx.restore();
    }

    label(ctx, `a = ${fmt(a, 2)} cm`, aPx, ry + 49, pal.purple, 'center', 13);
    label(ctx, `b = ${fmt(b, 2)} cm`, bPx, ry + 49, pal.purple, 'center', 13);
    label(ctx, `L = b − a = ${fmt(len, 2)} cm`, (rx0 + rx1) / 2, ry + 73, pal.cyan, 'center', 14);

    panels.chart();
    // ———— 右栏：反复测量的散布 ————
    const readOf = i => {
      const r = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      const u = r - Math.floor(r);
      return Math.round((len + (u - 0.5) * 2 * EPS) * 100) / 100;
    };

    let sum = 0;
    for (let i = 1; i <= shown; i++) sum += readOf(i);
    const mean = sum / shown;
    let ss = 0;
    for (let i = 1; i <= shown; i++) ss += (readOf(i) - mean) ** 2;
    const sd = shown > 1 ? Math.sqrt(ss / (shown - 1)) : 0;
    const uu = sd / Math.sqrt(Math.max(1, shown));

    const rect = experimentPlot(ctx, h);
    const g = panel(ctx, rect, [0.5, n + 0.5], [len - 0.15, len + 0.15], pal, {
      outsideLabels: true, xlab: '第几次', ylab: 'L / cm', nx: 4, ny: 6,
    });

    // 平均值的标准不确定度带
    if (shown >= 2 && uu > 0) {
      const y1 = g.Y(mean + uu), y2 = g.Y(mean - uu);
      ctx.save();
      ctx.fillStyle = pal.orange;
      ctx.globalAlpha = 0.16;
      ctx.fillRect(rect.x + 2, Math.min(y1, y2), rect.w - 4, Math.max(1.5, Math.abs(y2 - y1)));
      ctx.restore();
    }

    // 真值（绿虚线）与当前平均值（蓝实线）
    ctx.save();
    ctx.strokeStyle = pal.green;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(g.X(0.5), g.Y(len));
    ctx.lineTo(g.X(n + 0.5), g.Y(len));
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = pal.blue;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(g.X(0.5), g.Y(mean));
    ctx.lineTo(g.X(shown + 0.5), g.Y(mean));
    ctx.stroke();
    ctx.restore();

    // 各次读数
    ctx.save();
    ctx.fillStyle = pal.orange;
    for (let i = 1; i <= shown; i++) {
      ctx.beginPath();
      ctx.arc(g.X(i), g.Y(readOf(i)), 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 结果按不确定度定位数：u 取一位有效数字，平均值与它末位对齐
    const sigRound = (v, k) => {
      if (!(v > 0)) return 0;
      const p = Math.pow(10, Math.floor(Math.log10(v)) - (k - 1));
      return Math.round(v / p + 1e-9) * p;
    };
    const uR = sigRound(uu, 1);
    const dp = uR > 0 ? Math.max(0, -Math.floor(Math.log10(uR) + 1e-9)) : 2;
    // 四舍五入到指定位（toFixed 在二进制里会把 2.5555 舍成 2.555，这里补一个 epsilon）
    const fix = (v, k) => {
      const m = Math.pow(10, k);
      return (Math.round(v * m + 1e-9) / m).toFixed(k);
    };
    const res = uR > 0 ? `(${fix(mean, dp)} ± ${fix(uR, dp)}) cm` : '—';

    experimentLegend(ctx,h,[['真值',pal.green,true],['平均值',pal.blue],['误差带',pal.orange]]);
    panels.close();
    st.readout([
      ["左端读数", fmt(a, 2), "a", "cm", "orange"],
      ["右端读数", fmt(b, 2), "b", "cm", "orange"],
      ["长度", fmt(len, 2), "L", "cm", "indigo"],
      ["已测次数", shown + " / " + n, "", "", "indigo"],
      ["平均值", fix(mean, 3), "\\bar x", "cm", "indigo"],
      ["样本标准差", fmt(sd, 3), "s", "cm", "indigo"],
      ["标准不确定度", uR > 0 ? fix(uR, dp) : '—', "u", "cm", "indigo"],
      ["相对不确定度", mean > 0 && uR > 0 ? fmt((uR / mean)*100, 2) : '—', "u_r", "\\%", "indigo"],
      ["测量结果", res],
      ['判读', '读数末位是估读位，多测几次末位还能再细一位'],
    ]);
  }

  return { frame, reset() { t = 0; } };
}
