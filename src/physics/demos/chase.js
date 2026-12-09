/* 演示：追及与相遇。前车匀速，后车从原点由静止加速。
   两车的 x-t 图线相交即相遇；速度相等的时刻两线斜率相同，间距在这一刻最大。 */

import { sceneHeading, observationPaper, distinctProbes } from './motion-display.js';
import { label, arrow, clamp, fmt } from '../gfx.js';
import { panel, poly } from './axes.js';

export function create(st) {
  let t = 0;
  let last = '';

  const reset = () => { t = 0; };
  reset();

  function frame(dt, skyTime) {
    const p = st.params;
    const v1 = clamp(Number(p.v1) || 6, 1, 12);
    const v2 = clamp(Number(p.v2) || 0, 0, 12);
    const a = clamp(Number(p.a) || 2, 0.5, 6);
    const d0 = clamp(Number(p.d0) || 12, 2, 40);
    const key = [v1, v2, a, d0].join('|');
    if (key !== last) { last = key; reset(); }

    const rel = v1 - v2;
    const tm = (rel + Math.sqrt(rel * rel + 2 * a * d0)) / a;
    const tq = rel / a;
    const dmax = d0 + (rel > 0 ? (rel * rel) / (2 * a) : 0);
    const tmax = tm + 1.4;

    if (dt > 0) {
      t += dt;
      if (t > tmax) t = 0;
    }

    const x1 = tt => d0 + v1 * tt;
    const x2 = tt => v2 * tt + 0.5 * a * tt * tt;
    const gap = x1(t) - x2(t);

    const w = st.w;
    const h = st.h;
    const ctx = st.ctx;
    const pal = st.pal;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    observationPaper(ctx, w, h, pal, true, skyTime);
    const markers = [];

    const xhi = Math.max(x1(tmax), x2(tmax)) * 1.06;

    /* ── 上：两车的 x-t 图 ── */
    sceneHeading(ctx, 26, 23, '两车的位置', pal.ink, pal.indigo);
    const rect = { x: 48, y: 49, w: w - 78, h: h * .50 };
    const g = panel(ctx, rect, [0, tmax], [0, xhi], pal, {
      xlab: 't / s',
      ylab: 'x / m',
      nx: 6,
      ny: 5,
    });

    poly(ctx, g.X, g.Y, [[0, d0], [tmax, x1(tmax)]], pal.blue, 2.2);
    const pts = [];
    for (let i = 0; i <= 160; i++) {
      const tt = (i / 160) * tmax;
      pts.push([tt, x2(tt)]);
    }
    poly(ctx, g.X, g.Y, pts, pal.orange, 2.2);

    /* 相遇点 */
    markers.push([g.X(tm), g.Y(x1(tm)), pal.green, 3.5]);
    label(ctx, '相遇', g.X(tm) - 7, g.Y(x1(tm)) - 11, pal.green, 'right', 13);

    /* 速度相等时刻 */
    if (tq > 0 && tq < tmax) {
      ctx.save();
      ctx.strokeStyle = pal.purple;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(g.X(tq), g.Y(0));
      ctx.lineTo(g.X(tq), g.Y(x1(tq)));
      ctx.stroke();
      ctx.restore();
      markers.push([g.X(tq), g.Y(x1(tq)), pal.purple, 3.5]);
      label(ctx, '速度相等', g.X(tq) + 6, g.Y(x1(tq)) + 14, pal.purple, 'left', 12);
    }

    /* 当前时刻的两点 */
    markers.push([g.X(t), g.Y(x1(t)), pal.blue, 3.5]);
    markers.push([g.X(t), g.Y(x2(t)), pal.orange, 3.5]);

    /* ── 下：两辆车 ── */
    const yT = Math.round(h * 0.85) + 0.5;
    const TX = u => 64 + (u / xhi) * (w - 108);
    arrow(ctx, 56, yT, w - 36, yT, pal.mut, 1.4);
    label(ctx, 'x / m', w - 36, yT - 14, pal.mut, 'right', 13);

    const p1 = TX(x1(t));
    const p2 = TX(x2(t));
    car(ctx, p1, yT, pal.blue, pal.bg2);
    car(ctx, p2, yT, pal.orange, pal.bg2);
    label(ctx, '前车', p1, yT - 26, pal.blue, 'center', 12);
    label(ctx, '后车', p2, yT - 26, pal.orange, 'center', 12);

    /* 间距 */
    if (Math.abs(p1 - p2) > 8) {
      arrow(ctx, p2, yT + 26, p1, yT + 26, pal.faint, 1.4);
      arrow(ctx, p1, yT + 26, p2, yT + 26, pal.faint, 1.4);
      label(ctx, 'Δx = ' + fmt(gap, 1) + ' m', (p1 + p2) / 2, yT + 40, pal.mut, 'center', 12);
    }

    distinctProbes(ctx, markers);

    st.readout([
      ['时间', fmt(t, 2), 't', 's', 'graphite'],
      ['位置差', fmt(gap, 2), '\\Delta x', 'm', 'indigo'],
      ['同速时刻', tq >= 0 ? fmt(tq, 2) : '—', 't_v', 's', 'purple'],
      ['最大间距', fmt(dmax, 2), 'd_{\\max}', 'm', 'purple'],
      ['相遇时刻', fmt(tm, 2), 't_*', 's', 'green'],
      ['图像判读', t > tm ? '后车已经超过前车，前车位置减后车位置为负。' : t < tq ? '前车速度较大，两车间距增大。' : '后车逐渐赶上，位置曲线的交点是相遇时刻。'],
    ]);
  }

  function car(ctx, x, base, fill, ring) {
    const wq = 30;
    ctx.fillStyle = ring;
    ctx.fillRect(x - wq / 2 - 3, base - 18, wq + 6, 18);
    ctx.fillStyle = fill;
    ctx.fillRect(x - wq / 2, base - 15, wq, 12);
    ctx.beginPath();
    ctx.arc(x - 8, base, 3.2, 0, Math.PI * 2);
    ctx.arc(x + 8, base, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  return { frame, reset };
}
