import { observationPaper, stackedPanels, probe, plotLegend } from './motion-display.js';
/* 演示：简谐运动。按 mode 分成四块单画面的板，各挂到用到它的那一节：
   spring —— 弹簧振子与平衡位置：物块在 O 两侧往复，橙色虚线标 ±A，下方量出位移 x；
   force  —— 回复力与简谐运动：在固定坐标尺上比较 F–x 直线，实线段标出本次振动的范围；
   xt     —— 位移—时间曲线：振幅、周期、初相都从图上量；
   circ   —— 参考圆与周期：参考圆与 x–t 曲线并排，投影正落在曲线上。
   模型 x = A cos(ωt + φ)、ω = √(k/m)、T = 2π√(m/k)。 */

import { label, arrow, clamp, fmt } from '../gfx.js';
import { panel, poly } from './axes.js';

const D2R = Math.PI / 180;
const AMAX = 0.8;               // 振幅滑块上限，也是画面里「每米占多少像素」的定标
const TMAX = 6;                 // x–t 图的时间窗（秒）

export function create(st) {
  let last = '';
  let t = 0;
  let hold = 0;
  const reset = () => { t = 0; hold = 0; };

  function springPanel(ctx, pal, r, A, x) {
    const blockW = clamp(r.w * 0.10, 22, 52);
    const blockH = blockW * 0.58;
    const L0 = r.w * 0.46;             // 弹簧原长（像素）
    const kx = (r.w * 0.34) / AMAX; // 每米位移占多少像素
    const eqX = r.x + L0 + blockW / 2;
    const bx = eqX + x * kx;
    const trackY = r.y + r.h * .50;
    const yc = trackY - blockH / 2;

    // 轨道与墙
    ctx.save();
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(r.x, trackY);
    ctx.lineTo(r.x + r.w, trackY);
    ctx.stroke();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(r.x, trackY - blockH * 1.4);
    ctx.lineTo(r.x, trackY + 8);
    ctx.stroke();
    ctx.restore();

    // 平衡位置
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(eqX, trackY - blockH - 18);
    ctx.lineTo(eqX, trackY + 8);
    ctx.stroke();
    ctx.restore();

    // 弹簧：从墙到物块左壁，随伸缩自然疏密
    const x1 = r.x;
    const x2 = bx - blockW / 2;
    const span = Math.max(0, x2 - x1);
    const amp = clamp(blockH * 0.48, 5, 10);
    ctx.save();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, yc);
    if (span > 24) {
      const n = 16;
      for (let i = 0; i < n; i++) {
        const px = x1 + (span * (i + 0.5)) / n;
        ctx.lineTo(px, yc + (i % 2 ? amp : -amp));
      }
    }
    ctx.lineTo(x2, yc);
    ctx.stroke();
    ctx.restore();

    // 物块
    ctx.save();
    ctx.fillStyle = pal.blue;
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.roundRect(bx - blockW / 2, trackY - blockH, blockW, blockH, 5);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = pal.blue;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx - blockW / 2, trackY - blockH, blockW, blockH, 5);
    ctx.stroke();
    ctx.restore();
    label(ctx, 'm', bx, trackY - blockH / 2, pal.blue, 'center', 14);

    // 振幅刻度
    for (const s of [-1, 1]) {
      const px = eqX + s * A * kx;
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = pal.orange;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px, trackY - blockH - 2);
      ctx.lineTo(px, trackY + 4);
      ctx.stroke();
      ctx.restore();
      const align = A*kx >= 28 ? 'center' : s < 0 ? 'right' : 'left';
      label(ctx, s < 0 ? '−A' : '+A', px, trackY + 18, pal.orange, align, 13);
    }
    label(ctx, 'O', eqX, trackY + 18, pal.mut, 'center', 13);

    // 量距线和位移标注单占一行，与 O、±A 的刻度分开。
    const yy = trackY + 49;
    ctx.save();
    ctx.strokeStyle = pal.orange;
    ctx.lineWidth = 1.2;
    for (const px of [eqX, bx]) {
      ctx.beginPath();
      ctx.moveTo(px, yy - 5);
      ctx.lineTo(px, yy + 5);
      ctx.stroke();
    }
    ctx.restore();
    arrow(ctx, eqX, yy, bx, yy, pal.orange, 1.8);
    label(ctx, Math.abs(x) < 1e-10 ? 'x = 0' : 'x', (eqX+bx)/2, yy+15, pal.orange, 'center', 14);
  }

  /* ── 位移—时间曲线 ── */
  function xtPanel(ctx, pal, r, A, om, phi, tt) {
    const P = panel(ctx, r, [0, TMAX], [-1.05, 1.05], pal, { xlab: 't/s', ylab: 'x/m', nx: 6, ny: 4 });

    const N = 260;
    const all = [];
    for (let i = 0; i <= N; i++) {
      const s = (TMAX * i) / N;
      all.push([s, A * Math.cos(om * s + phi)]);
    }
    poly(ctx, P.X, P.Y, all, pal.faint, 1.3);

    poly(ctx, P.X, P.Y, [[0, A], [TMAX, A]], pal.orange, 1.2, [4, 4]);
    poly(ctx, P.X, P.Y, [[0, -A], [TMAX, -A]], pal.orange, 1.2, [4, 4]);
    label(ctx, 'A', P.X(TMAX) - 6, P.Y(A) - 10, pal.orange, 'right', 13);
    label(ctx, '−A', P.X(TMAX) - 6, P.Y(-A) + 10, pal.orange, 'right', 13);

    // 已走过的部分画实色
    const tr = [];
    const M = 180;
    for (let i = 0; i <= M; i++) {
      const s = (tt * i) / M;
      tr.push([s, A * Math.cos(om * s + phi)]);
    }
    if (tt > 0.004) poly(ctx, P.X, P.Y, tr, pal.blue, 2.2);

    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(P.X(tt), r.y);
    ctx.lineTo(P.X(tt), r.y + r.h);
    ctx.stroke();
    ctx.restore();
    probe(ctx, P.X(tt), P.Y(A * Math.cos(om * tt + phi)), pal.blue, 4.5);
  }

  /* ── 参考圆 ── */
  function circlePanel(ctx, pal, r, A, th) {
    const Rmax = Math.min(r.w * 0.42, r.h * 0.38);
    const R = Math.max(Rmax * (A / AMAX), 16);
    const ccx = r.x + r.w / 2;
    const ccy = r.y + r.h * 0.54;

    ctx.save();
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(ccx, ccy, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ccx - R, ccy);
    ctx.lineTo(ccx + R, ccy);
    ctx.moveTo(ccx, ccy - R);
    ctx.lineTo(ccx, ccy + R);
    ctx.stroke();
    ctx.restore();

    const pxp = ccx + R * Math.cos(th);
    const pyp = ccy - R * Math.sin(th);

    // 转过的那一段圆心角
    const thm = ((th % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (thm > 0.02) {
      ctx.save();
      ctx.strokeStyle = pal.purple;
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ccx, ccy, R * 0.34, 0, -thm, true);
      ctx.stroke();
      ctx.restore();
    }

    // 半径
    ctx.save();
    ctx.strokeStyle = pal.purple;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ccx, ccy);
    ctx.lineTo(pxp, pyp);
    ctx.stroke();
    ctx.restore();
    probe(ctx, ccx, ccy, pal.mut, 3.5);
    probe(ctx, pxp, pyp, pal.purple, 4.5);

    // 投影：竖直落到水平直径上
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = pal.orange;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pxp, pyp);
    ctx.lineTo(pxp, ccy);
    ctx.stroke();
    ctx.restore();
    probe(ctx, pxp, ccy, pal.orange, 4);
    label(ctx, 'x', pxp, ccy + 16, pal.orange, 'center', 14);
    label(ctx, 'A', (ccx + pxp) / 2 + 8, (ccy + pyp) / 2 - 8, pal.purple, 'left', 13);
    label(ctx, 'O', ccx - 9, ccy + 15, pal.mut, 'center', 13);
    label(ctx, '参考圆', ccx, ccy - R - 14, pal.mut, 'center', 14);
  }

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const q = st.params;
    const nn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const A = clamp(nn(q.A, 0.4), 0.1, AMAX);
    const k = clamp(nn(q.k, 20), 5, 30);
    const m = clamp(nn(q.m, 1), 0.4, 2);
    const phi = clamp(nn(q.phi, 0), 0, 360) * D2R;
    const om = Math.sqrt(k / m);
    const T = (2 * Math.PI) / om;

    const key = [A, k, m, phi].join('|');
    if (key !== last) { last = key; reset(); }

    if (dt > 0) {
      if (t < TMAX) t = Math.min(TMAX, t + dt);
      else { hold += dt; if (hold > 0.9) reset(); }
    }

    const th = om * t + phi;
    const x = A * Math.cos(th);
    const v = -A * om * Math.sin(th);
    const a = -om * om * x;
    const F = m * a;                 // 恰好等于 −kx

    const raw = q.mode;
    const mode = raw === 'force' || raw === 'xt' || raw === 'circ' ? raw : 'spring';

    const panels = stackedPanels(st, mode === 'circ' ? .48 : 0, '参考圆投影', '位移随时间变化');
    const { w, h } = panels;
    const ctx = st.ctx;
    const pal = st.pal;
    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    if (mode === 'force') {
      // 固定两轴量程，使软、硬弹簧的斜率可以直接比较。
      const margin = clamp(w * .08, 28, 70);
      const rect = { x: margin, y: 29, w: w - 2*margin, h: h - 93 };
      const g = panel(ctx, rect, [-.9,.9], [-27,27], pal, { xlab:'x/m', ylab:'F/N', sx:w < 460 ? .4 : .2, sy:10 });
      poly(ctx, g.X, g.Y, [[-.9,.9*k],[.9,-.9*k]], pal.graphite, 1.3, [4,5]);
      poly(ctx, g.X, g.Y, [[-A,k*A],[A,-k*A]], pal.orange, 2.8);
      poly(ctx, g.X, g.Y, [[x,0],[x,F],[0,F]], pal.faint, 1.2, [3,4]);
      probe(ctx, g.X(x), g.Y(F), pal.indigo, 4.5);
      plotLegend(ctx, 14, w-28, h-24, [['本次振动',pal.orange],['直线延长线',pal.graphite,true]]);
      st.readout([
        ["时间", fmt(t, 2), "t", "s", "indigo"],
        ["位移", fmt(x, 3), "x", "m", "indigo"],
        ["回复力", fmt(F, 2), "F", "N", "orange"],
        ["直线斜率", fmt(-k, 1), "-k", "N/m", "green"],
        ["最大回复力大小", fmt(k*A, 2), "kA", "N", "orange"],
        ["图像判读", Math.abs(x) < 1e-10 ? '经过平衡位置，回复力为零。' : x > 0 ? '位移向右，回复力向左，光点落在第四象限。' : '位移向左，回复力向右，光点落在第二象限。'],
      ]);
      return;
    }

    if (mode === 'xt') {
      const r = { x: w * 0.10, y: h * 0.10, w: w * 0.82, h: h * 0.80 };
      xtPanel(ctx, pal, r, A, om, phi, t);
      panels.close();
      st.readout([
        ["时间", fmt(t, 2), "t", "s", "indigo"],
        ["位移", fmt(x, 3), "x", "m", "orange"],
        ["振幅", fmt(A, 2), "A", "m", "green"],
        ["相位", fmt((th / D2R) % 360, 0), "\\omega t+\\varphi_0", "°", "purple"],
        ["周期", fmt(T, 3), "T", "s", "indigo"],
        ["频率", fmt(1 / T, 3), "f", "Hz", "orange"],
        ["图像判读", "相邻同向过零点相隔一个周期。"],
      ]);
      return;
    }

    if (mode === 'circ') {
      const r1 = { x: w * 0.03, y: h * 0.08, w: w * 0.44, h: h * 0.84 };
      circlePanel(ctx, pal, r1, A, th);
      panels.chart();
      const r2 = { x: w * 0.53, y: h * 0.12, w: w * 0.44, h: h * 0.76 };
      xtPanel(ctx, pal, r2, A, om, phi, t);
      panels.close();
      st.readout([
        ["时间", fmt(t, 2), "t", "s", "indigo"],
        ["相位", fmt((th / D2R) % 360, 0), "\\omega t+\\varphi_0", "°", "orange"],
        ["位移", fmt(x, 3), "x", "m", "green"],
        ["振幅", fmt(A, 2), "A", "m", "purple"],
        ["周期", fmt(T, 3), "T", "s", "indigo"],
        ["图像判读", "半径每转一周，投影完成一次振动。"],
      ]);
      return;
    }

    /* ── spring：弹簧振子与平衡位置 ── */
    const r = { x: w * 0.06, y: h * 0.10, w: w * 0.88, h: h * 0.80 };
    springPanel(ctx, pal, r, A, x);
    panels.close();
    st.readout([
      ["时间", fmt(t, 2), "t", "s", "indigo"],
      ["位移", fmt(x, 3), "x", "m", "orange"],
      ["振幅", fmt(A, 2), "A", "m", "green"],
      ["速度", fmt(v, 2), "v", "m/s", "purple"],
      ["周期", fmt(T, 3), "T", "s", "indigo"],
      ["图像判读", "端点处速率为零，平衡位置处速率最大。"],
    ]);
  }

  return { frame, reset, seek(time) { t = clamp(time, 0, TMAX); hold = 0; } };
}
