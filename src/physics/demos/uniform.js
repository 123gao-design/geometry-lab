/* 演示：匀变速直线运动的 x-t 图。图线是抛物线，某点切线的斜率就是那一刻的速度；
   读数栏把三个基本式逐项算给同一组数看（x 与 v²−v0² 两项对照）。 */

import { sceneHeading, observationPaper, probe } from './motion-display.js';
import { label, arrow, clamp, fmt } from '../gfx.js';
import { panel, poly, niceStep, num } from './axes.js';

export function create(st) {
  let t = 0;
  let last = '';

  const reset = () => { t = 0; };
  reset();

  function frame(dt, skyTime) {
    const p = st.params;
    const v0 = clamp(Number(p.v0) || 0, -2, 12);
    const a = clamp(Number(p.a) || 0, -4, 6);
    const key = v0 + '|' + a;
    if (key !== last) { last = key; reset(); }

    if (dt > 0) {
      t += dt;
      if (t > 6) t = 0;
    }

    const X = tt => v0 * tt + 0.5 * a * tt * tt;
    const V = tt => v0 + a * tt;
    const x = X(t);
    const v = V(t);

    const w = st.w;
    const h = st.h;
    const ctx = st.ctx;
    const pal = st.pal;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    observationPaper(ctx, w, h, pal, true, skyTime);

    /* ── 上：x-t 图 ── */
    const cand = [0, X(6)];
    if (a !== 0) {
      const tv = -v0 / a;
      if (tv > 0 && tv < 6) cand.push(X(tv));
    }
    let ylo = Math.min(...cand);
    let yhi = Math.max(...cand);
    const ypad = Math.max((yhi - ylo) * 0.2, 0.8);
    ylo -= ypad;
    yhi += ypad;

    sceneHeading(ctx, 26, 23, '位置与切线', pal.ink, pal.indigo);
    const rect = { x: 48, y: 49, w: w - 78, h: h * .47 };
    const g = panel(ctx, rect, [0, 6], [ylo, yhi], pal, {
      xlab: 't / s',
      ylab: 'x / m',
      nx: 6,
      ny: 4,
    });

    const pts = [];
    for (let i = 0; i <= 180; i++) {
      const tt = (i / 180) * 6;
      pts.push([tt, X(tt)]);
    }
    poly(ctx, g.X, g.Y, pts, pal.blue, 2.2);

    /* 切线：斜率即当前速度 */
    const span = 1.35;
    ctx.save();
    ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.w, rect.h); ctx.clip();
    poly(ctx, g.X, g.Y, [[t - span, x - v * span], [t + span, x + v * span]], pal.orange, 1.5, [6, 4]);
    ctx.restore();
    label(ctx, '切线', clamp(g.X(t)+22, rect.x+20, rect.x+rect.w-18), clamp(g.Y(x)-17, rect.y+12, rect.y+rect.h-12), pal.orange, 'center', 12);

    ctx.save();
    ctx.strokeStyle = pal.faint;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(g.X(0), g.Y(x));
    ctx.lineTo(g.X(t), g.Y(x));
    ctx.lineTo(g.X(t), g.Y(0));
    ctx.stroke();
    ctx.restore();
    probe(ctx, g.X(t), g.Y(x), pal.orange, 3.5);

    /* ── 下：物体 ── */
    const yT = Math.round(h * 0.80) + 0.5;
    let xlo = Math.min(0, ylo);
    let xhi = Math.max(0, yhi);
    const TX = u => 58 + ((u - xlo) / (xhi - xlo)) * (w - 96);

    arrow(ctx, 50, yT, w - 30, yT, pal.mut, 1.4);
    const stp = niceStep(xhi - xlo, 6);
    for (let u = Math.ceil(xlo / stp) * stp; u <= xhi + 1e-9; u += stp) {
      const px = TX(u);
      if (px < 52 || px > w - 34) continue;
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, yT - 4);
      ctx.lineTo(px, yT + 4);
      ctx.stroke();
      label(ctx, num(u), px, yT + 16, pal.faint, 'center', 12);
    }
    label(ctx, 'x / m', w - 30, yT - 15, pal.mut, 'right', 13);

    ctx.save();
    ctx.strokeStyle = pal.faint;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(TX(0), yT - 44);
    ctx.lineTo(TX(0), yT + 6);
    ctx.stroke();
    ctx.restore();
    label(ctx, '起点', TX(0), yT - 52, pal.faint, 'center', 12);

    arrow(ctx, TX(0), yT - 28, TX(x), yT - 28, pal.green, 2.2);
    label(ctx, 'x = ' + fmt(x, 2) + ' m', TX(x), yT - 42, pal.green, 'center', 13);

    probe(ctx, TX(x), yT, pal.orange, 5);

    st.readout([
      ['时间', fmt(t, 2), 't', 's', 'graphite'],
      ['瞬时速度', fmt(v, 2), 'v', 'm/s', 'orange'],
      ['位移', fmt(x, 2), 'x', 'm', 'indigo'],
      ['速度平方差', fmt(v*v-v0*v0, 2), 'v^2-v_0^2', 'm²/s²', 'green'],
      ['位移项', fmt(2*a*x, 2), '2ax', 'm²/s²', 'green'],
      ['图像判读', a === 0 ? '速度恒定，位置图是一条直线。' : '切线斜率给出瞬时速度，两项平方量的读数相等。'],
    ]);
  }

  return { frame, reset };
}
