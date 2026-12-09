import { probe } from './motion-display.js';
import { experimentClock, experimentPanels, experimentPlot, experimentLegend } from './experiment-display.js';
/* 实4 研究平抛运动：钢球从斜槽末端水平飞出。
   水平方向匀速 x = v₀t，竖直方向自由落体 y = ½gt²，消去 t 得
   y = g x² / (2v₀²)：y 与 x² 成正比，图线是一条过原点的直线。 */
import { label, clamp, fmt } from '../gfx.js';
import { panel, poly } from './axes.js';

const G = 9.8;
const HMAX = 1.2;

export function create(st) {
  const clock = experimentClock();

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, pal } = st;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const H = clamp(fn(q.H, 0.8), 0.2, HMAX);
    const v0 = clamp(fn(q.v0, 1.5), 0.5, 3);

    const key = H + ',' + v0;


    const panels = experimentPanels(st, skyTime, 0.58, '槽口与平抛轨迹', '竖直位移与水平位移平方');
    const { w, h } = panels;

    const tFall = Math.sqrt((2 * H) / G);
    const time = clock.time(dt,key,tFall,.16);
    const xNow = v0*time, fall = .5*G*time*time;
    const range = v0 * tFall;

    // 画框
    const x0 = w*.14;
    const yTop = h * 0.16, yBot = h * 0.80;
    const sy = Math.min((yBot-yTop)/H,(w*.55-x0)/range);
    const sx = sy;
    const x1 = x0+range*sx;
    const X = m => x0 + m * sx;
    const Yf = m => yBot - m * sy;

    // 台面与地面
    ctx.save();
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.06, Yf(H));
    ctx.lineTo(x0, Yf(H));
    ctx.stroke();
    ctx.restore();


    ctx.save();
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0 - 10, yBot);
    ctx.lineTo(x1 + 20, yBot);
    ctx.stroke();
    ctx.restore();
    label(ctx, '地面', x1 + 10, yBot + 18, pal.mut, 'right', 12);

    // 竖直标尺
    for (let z = 0; z <= H + 1e-9; z += 0.2) {
      const y = yBot - z * sy;
      ctx.save();
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0 - 8, y);
      ctx.lineTo(x0 - 3, y);
      ctx.stroke();
      ctx.restore();
    }
    // 高度标注
    ctx.save();
    ctx.strokeStyle = pal.blue;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(w * 0.10, Yf(H));
    ctx.lineTo(w * 0.10, yBot);
    ctx.stroke();
    ctx.restore();
    label(ctx,'H',w*.10-6,(Yf(H)+yBot)/2,pal.blue,'right',14);

    // 轨迹
    const pts = [];
    const NP = 40;
    for (let i = 0; i <= NP && tFall*i/NP <= time; i++) {
      const t = (tFall * i) / NP;
      pts.push([v0 * t, 0.5 * G * t * t]);
    }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      ctx.save();
      ctx.fillStyle = pal.orange;
      ctx.globalAlpha = 0.35 + 0.65 * (i / NP);
      ctx.beginPath();
      ctx.arc(X(p[0]), Yf(H) + p[1] * sy, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    probe(ctx,X(xNow),Yf(H)+fall*sy,pal.orange,5);

    // 初速度箭头
    const ax = X(0), ay = Yf(H);
    ctx.save();
    ctx.strokeStyle = pal.green;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + 46, ay);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ax + 46, ay);
    ctx.lineTo(ax + 38, ay - 5);
    ctx.lineTo(ax + 38, ay + 5);
    ctx.closePath();
    ctx.fillStyle = pal.green;
    ctx.fill();
    ctx.restore();
    label(ctx, `v₀ = ${fmt(v0, 1)} m/s`, ax + 46, ay - 13, pal.green, 'center', 12);

    // 落点
    const lx = X(range), ly = yBot;
    ctx.save();
    ctx.fillStyle = pal.pink;
    ctx.beginPath();
    ctx.arc(lx, ly, 4, 0, Math.PI * 2);
    ctx.strokeStyle = pal.pink;
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = pal.pink;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx, Yf(H));
    ctx.stroke();
    ctx.restore();
    label(ctx, `R = ${fmt(range, 2)} m`, lx - 6, ly - 20, pal.pink, 'right', 12);

    panels.chart();
    // 右栏 y–x²
    const rect = experimentPlot(ctx, h);
    const x2v = Math.pow(range, 2);
    const g = panel(ctx, rect, [0, x2v || 1], [0, H], pal, { outsideLabels: true, xlab: 'x²/m²', ylab: 'y/m', nx: 3, ny: 4 });

    const kTheory = G / (2 * v0 * v0);
    poly(ctx, g.X, g.Y, [[0, 0], [x2v, kTheory * x2v]], pal.green, 1.8, [6, 4]);

    const mpts = [];
    for (let i = 1; i <= 8 && tFall*i/8 <= time; i++) {
      const xv = (range * i) / 8;
      const jit = 1 + 0.008 * Math.sin(i * 2.3);
      mpts.push([xv * xv, (kTheory * xv * xv) * jit]);
    }
    for (const p of mpts) {
      ctx.save();
      ctx.fillStyle = pal.orange;
      ctx.beginPath();
      ctx.arc(g.X(p[0]), g.Y(p[1]), 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    probe(ctx,g.X(xNow*xNow),g.Y(fall),pal.orange,4);
    experimentLegend(ctx,h,[['理论关系',pal.green,true],['当前钢球',pal.orange]]);
    const vBack = Math.sqrt(G / (2 * kTheory));

    panels.close();
    st.readout([
      ["抛出高度", fmt(H, 2), "H", "m", "indigo"],
      ["初速度", fmt(v0, 2), "v_0", "m/s", "indigo"],
      ["飞行时间", fmt(time, 3), "t", "s", "indigo"],
      ["水平位移", fmt(xNow, 2), "x", "m", "indigo"],
      ["竖直速度", fmt(G * time, 2), "v_y", "m/s", "indigo"],
      ["图线斜率", fmt(kTheory, 3), "k", "m^{-1}", "indigo"],
      ["反推初速度", fmt(vBack, 2), "v_0", "m/s", "orange"],
      ['判读', 'y 与 x² 成正比，图线过原点'],
    ]);
  }

  return { frame, reset: clock.reset };
}
