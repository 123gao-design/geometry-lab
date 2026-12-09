import { observationPaper, stackedPanels, probe } from './motion-display.js';
/* 电14 导体棒与导轨模型。
   一根导体棒横放在两条平行导轨上，磁场垂直穿过导轨平面，右端接一只电阻。
   两档：
   ① 给初速度——棒以 v₀ 起跑，安培力始终与运动方向相反，v 按指数衰减到零，
      走过的总位移 v₀τ 有限，电流与安培力一起衰减；τ = mR/(B²L²)。
   ② 恒力拉动——外力 F 恒定，棒从静止起步，安培力随速度增大而增大，
      加速度逐渐减小，最后安培力与外力求平，速度达到收尾速度 v_t = FR/(B²L²)。
   两档的右栏都画 v–t 曲线，读数栏里 F_A、I、P 逐项列出，
   把「电磁感应 → 电流 → 安培力 → 运动」这条链子串成一眼看得见的样子。 */
import { label, clamp, fmt, arrow } from '../gfx.js';
import { panel, poly } from './axes.js';
import { flowPath } from './circuit.js';

const XW = 4;          // 导轨可见长度 m

export function create(st) {
  let T = 0;
  let last = '';
  let x = 0;
  let v = 0;
  let hold = 0;

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, pal } = st;
    const panels = stackedPanels(st, 0.56, '导轨与运动的棒', '导体棒的速度');
    const { w, h } = panels;
    const q = st.params;
    const fn = (vv, d) => (Number.isFinite(Number(vv)) ? Number(vv) : d);
    const mode = q.mode === 'force' ? 'force' : 'given';
    const B = clamp(fn(q.B, 1), 0.2, 2);
    const L = clamp(fn(q.L, 1), 0.5, 2);
    const mm = clamp(fn(q.m, 0.2), 0.1, 1);
    const R = clamp(fn(q.R, 2), 0.5, 10);
    const v0 = clamp(fn(q.v0, 3), 0.5, 5);
    const F = clamp(fn(q.F, 1.5), 0.2, 5);
    const key = [mode, B, L, mm, R, v0, F].join('|');
    if (key !== last) {
      last = key;
      T = 0;
      x = 0;
      v = mode === 'given' ? v0 : 0;
      hold = 0;
    }

    const kA = (B * B * L * L) / R;        // 安培力 / 速度
    const tau = mm / kA;                   // 时间常数
    const vt = F / kA;                     // 收尾速度（恒力档）

    if (dt > 0) {
      const step = clamp(dt, 1 / 240, 1 / 30);
      if (hold > 0) {
        hold -= step;
        if (hold <= 0) {
          T = 0;
          x = 0;
          v = mode === 'given' ? v0 : 0;
        }
      } else {
        T += step;
        const progress = -Math.expm1(-T / tau);
        v = mode === 'given' ? v0 * (1 - progress) : vt * progress;
        x = mode === 'given' ? v0 * tau * progress : vt * (T - tau * progress);
        if (mode === 'given' && v < v0 * 0.02) hold = 0.9;
        if (mode === 'force' && x >= XW) hold = 0.9;
      }
    }

    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    /* ── 左栏：导轨、导体棒与电阻 ─────────────────── */
    const xL = w * 0.09;
    const xR = w * 0.54;
    const yT = h * 0.34;
    const yB = h * 0.66;
    const track = mode === 'given' ? Math.max(XW, v0 * tau) : XW;
    const start = xL + 24;
    const px = start + clamp(x / track, 0, 1) * (xR - start - 8);

    // 垂直纸面向里的磁场
    for (let xx = xL + 14; xx < xR; xx += 38) {
      for (let yy = yT - 44; yy <= yB + 7; yy += 38) {
        if (Math.abs(yy - yT) < 8 || Math.abs(yy - yB) < 8 || Math.abs(xx - px) < 9) continue;
        ctx.save();
        ctx.strokeStyle = pal.cyan;
        ctx.globalAlpha = 0.30;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(xx - 4, yy - 4);
        ctx.lineTo(xx + 4, yy + 4);
        ctx.moveTo(xx + 4, yy - 4);
        ctx.lineTo(xx - 4, yy + 4);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 导轨
    ctx.save();
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(xL, yT);
    ctx.lineTo(xR, yT);
    ctx.moveTo(xL, yT);
    ctx.lineTo(xL, yB);
    ctx.lineTo(xR, yB);
    ctx.stroke();
    ctx.restore();

    // 左端电阻
    ctx.save();
    ctx.fillStyle = pal.bg2;
    ctx.strokeStyle = pal.orange;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.rect(xL - 10, (yT + yB) / 2 - 22, 20, 44);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    label(ctx, 'R', xL - 15, (yT + yB) / 2 - 2, pal.orange, 'right', 16);

    // 导体棒
    ctx.save();
    ctx.fillStyle = pal.blue;
    ctx.globalAlpha = 0.9;
    ctx.fillRect(px - 4, yT - 12, 8, yB - yT + 24);
    ctx.restore();
    label(ctx, 'L', px + 7, yT - 12, pal.blue, 'left', 16);

    // 电流：棒 → 上轨 → 电阻 → 下轨 → 棒
    const I = Math.abs((B * L * v) / R);
    if (I > 1e-3) {
      const spd = clamp(24 + I * 40, 20, 150);
      flowPath(ctx, [[px, yT], [xL, yT], [xL, yB], [px, yB]], pal.green, spd, T, 32, 2.5);
    }

    // 速度与安培力
    const vlen = Math.min(w * .56 - px - 7, clamp(v * 26, 0, 96));
    if (vlen > 6) {
      arrow(ctx, px, yT + 22, px + vlen, yT + 22, pal.green, 2.6);
      label(ctx, 'v', px + vlen / 2, yT + 12, pal.green, 'center', 15);
    }
    const FA = kA * v;
    const flen = Math.min(px - xL + 5, clamp(FA * 40, 0, 96));
    if (flen > 6) {
      arrow(ctx, px + 3, yB - 22, px + 3 - flen, yB - 22, pal.orange, 2.6);
      label(ctx, 'F安', px + 3 - flen / 2, yB - 34, pal.orange, 'center', 15);
    }

    panels.chart();
    /* ── 右栏：v–t 曲线 ──────────────────────────── */
    const rc = { x: w * 0.64, y: h * 0.16, w: w * 0.31, h: h * 0.60 };
    const TM = Math.max(4 * tau, 0.6, T);
    const vmax = mode === 'given' ? v0 : vt;
    const g = panel(ctx, rc, [0, TM], [0, vmax * 1.12], pal, { outsideLabels: true, xUnitAtTip: true, xlab: 't/s', ylab: 'v/(m·s⁻¹)', nx: 4, ny: 4 });
    const cur = [];
    for (let i = 0; i <= 80; i++) {
      const tt = (TM * i) / 80;
      cur.push([tt, mode === 'given' ? v0 * Math.exp(-tt / tau) : vt * (1 - Math.exp(-tt / tau))]);
    }
    poly(ctx, g.X, g.Y, cur, pal.blue, 2.4);
    if (mode === 'force') {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = pal.purple;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(g.X(0), g.Y(vt));
      ctx.lineTo(g.X(TM), g.Y(vt));
      ctx.stroke();
      ctx.restore();
      label(ctx, '收尾速度', g.X(TM*.17), g.Y(vt)+12, pal.purple, 'left', 14);
    }
    probe(ctx, g.X(Math.min(T, TM)), g.Y(v), pal.green, 5.5);

    const pEl = I * I * R;
    panels.close();
    st.readout([
      ['磁感应强度 B', fmt(B, 2), '', "T", 'indigo'],
      ['导轨间距 L', fmt(L, 2), '', "m", 'orange'],
      ['棒的质量 m', fmt(mm, 2), '', "kg", 'green'],
      ['回路电阻 R', fmt(R, 1), '', "\\Omega", 'purple'],
      ['时间常数 τ', fmt(tau, 2), '', "s", 'indigo'],
      ['时刻 t', fmt(T, 2), '', "s", 'orange'],
      ['速度 v', fmt(v, 2), '', "m/s", 'green'],
      ['位移 x', fmt(x, 2), '', "m", 'purple'],
      ['感应电动势 E = BLv', fmt(B * L * v, 2), '', "V", 'indigo'],
      ['感应电流 I = E/R', fmt(I, 2), '', "A", 'orange'],
      ['安培力 F_A = BIL', fmt(FA, 2), '', "N", 'green'],
      ['电功率 P = I²R', fmt(pEl, 2), '', "W", 'purple'],
      ['加速度 a', fmt(mode === 'given' ? -FA / mm : (F - FA) / mm, 2), '', "m/s^{2}", 'indigo'],
      [mode === 'given' ? '总位移 v₀τ' : '收尾速度',
        mode === 'given' ? fmt(v0 * tau, 2) + ' m' : fmt(vt, 2) + ' m/s'],
      ['图像判读', mode === 'given' ? '没有外力维持运动，安培力使导体棒减速。' : '速度增加，安培力增大，合力逐渐减小。'],
    ]);
  }

  return { frame, reset() { last = ''; } };
}
