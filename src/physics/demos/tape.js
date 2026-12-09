/* 实1 测速度与加速度：打点计时器纸带。
   纸带每 0.02 s 打一个点，每五个点取一个计数点（0.1 s）。相邻计数点位移之差
   恒为 aT₀²，据此用逐差法求加速度；v-t 图右下画同一组数据。 */
import { experimentClock } from './experiment-display.js';
import { pairedPlots, observationPaper, probe } from './motion-display.js';
import { label, clamp, fmt } from '../gfx.js';
import { panel, poly } from './axes.js';

const TICK = 0.02;   // 打点周期
const T0 = 0.1;      // 计数点间隔（五个点）
const N = 6;         // 计数点间隔段数

export const create = st => tape(st, false);
export const createExperiment = st => tape(st, true);

function tape(st, recording) {
  const clock = experimentClock();

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, w, h, pal } = st;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const a = clamp(fn(q.a, 1), 0.2, 4);
    const v0 = clamp(fn(q.v0, 0.3), 0, 2);

    const key = a + ',' + v0;


    ctx.clearRect(0, 0, w, h);
    if (st.instrument) observationPaper(ctx, w, h, pal, true, skyTime);

    const layout = st.instrument ? pairedPlots(ctx, w, h, pal, '纸带计数点', '速度与时间') : null;
    const tEnd = T0 * N;
    const time = recording ? clock.time(dt, key, tEnd, .18, 1.8) : tEnd;
    const count = Math.min(N, Math.floor((time + 1e-9) / T0));
    const sMax = v0 * tEnd + 0.5 * a * tEnd * tEnd;
    const x0 = layout ? layout.sceneW*.20 : w*.17;
    const x1 = layout ? layout.sceneW-(recording ? 34 : 26) : w*.50;
    const scale = (x1 - x0) / (layout ? sMax : Math.max(sMax, 0.2));
    const tapeY = layout ? layout.sceneH*.48 : h*.30;
    const tapeH = 34;
    const distance = t => (v0 + .5*a*t)*t;
    const posOf = t => recording ? x1 - (distance(time)-distance(t))*scale : x0 + distance(t)*scale;
    const timer = recording ? x1 : x0 - (layout ? 30 : w*.0625);

    // 计时器
    ctx.save();
    ctx.fillStyle = pal.card;
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(timer - 19, tapeY - 26, (layout ? 38 : w * 0.075), recording ? 50 : 86, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (recording) {
      label(ctx,'50 Hz 计时器',timer+18,tapeY-49,pal.mut,'right',14);
    } else {
      label(ctx,'计时器',timer,tapeY-36,pal.mut,'center',12);
      label(ctx,'50 Hz',timer,tapeY+46,pal.mut,'center',12);
    }

    // 纸带
    ctx.save();
    ctx.fillStyle = pal.bg2;
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x0 - 8, tapeY - tapeH / 2, x1 - x0 + (layout ? 20 : 60), tapeH, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 原始打点
    for (let t = 0; t <= time + 1e-9; t += TICK) {
      const x = posOf(t);
      ctx.save();
      ctx.fillStyle = pal.mut;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(x, tapeY, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 计数点
    const s = [];
    for (let k = 0; k <= N; k++) s.push(posOf(k * T0));
    for (let k = 0; k <= count; k++) {
      if (st.instrument) probe(ctx, s[k], tapeY, pal.orange, 3);
      else {
        ctx.fillStyle = pal.orange;
        ctx.beginPath(); ctx.arc(s[k], tapeY, 4.2, 0, 2*Math.PI); ctx.fill();
      }
      label(ctx, String(k), s[k], tapeY - (k % 2 && s[k]-s[k-1]<18 ? 39 : 24), pal.mut, 'center', 11);
    }

    // 段长标注
    const seg = [];
    for (let k = 1; k <= N; k++) {
      seg.push(v0 * T0 + 0.5 * a * T0 * T0 * (2 * k - 1));
    }
    for (let k = 1; k <= count; k++) {
      const xa = s[k - 1], xb = s[k];
      ctx.save();
      ctx.strokeStyle = pal.blue;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(xa, tapeY + tapeH / 2 + 8);
      ctx.lineTo(xb, tapeY + tapeH / 2 + 8);
      ctx.moveTo(xa, tapeY + tapeH / 2 + 4);
      ctx.lineTo(xa, tapeY + tapeH / 2 + 12);
      ctx.moveTo(xb, tapeY + tapeH / 2 + 4);
      ctx.lineTo(xb, tapeY + tapeH / 2 + 12);
      ctx.stroke();
      ctx.restore();
      if (xb-xa > 22 || k===1) label(ctx, fmt(seg[k - 1] * 100, 1), (xa + xb) / 2, tapeY + tapeH / 2 + 26, pal.blue, 'center', 11);
    }
    label(ctx, '各段位移 / cm', x0, tapeY + tapeH / 2 + 50, pal.mut, 'left', 12);

    // v-t 图
    const rect = layout?.chart || { x: w * 0.60, y: h * 0.18, w: w * 0.35, h: h * 0.62 };
    if (recording && layout) { rect.y += 18; rect.h -= 18; }
    const vTop = (v0 + a * tEnd) * 1.2;
    const g = panel(ctx, rect, [0, tEnd + 0.05], [0, vTop], pal, { outsideLabels: recording, xlab: 't/s', ylab: 'v/(m·s⁻¹)', nx: 3, ny: 4 });

    const pts = [];
    for (let k = 0; k <= count; k++) pts.push([k * T0, v0 + a * k * T0]);
    poly(ctx, g.X, g.Y, pts, pal.blue, 2);
    for (const p of pts) {
      ctx.save();
      ctx.fillStyle = pal.blue;
      ctx.beginPath();
      ctx.arc(g.X(p[0]), g.Y(p[1]), 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (recording) probe(ctx, g.X(time), g.Y(v0+a*time), pal.orange, 4);
    // 斜率三角形
    const tA = 0.1, tB = 0.4;
    if (time >= tB) {
      ctx.save();
      ctx.strokeStyle = pal.orange;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(g.X(tA), g.Y(v0 + a * tA));
      ctx.lineTo(g.X(tB), g.Y(v0 + a * tA));
      ctx.lineTo(g.X(tB), g.Y(v0 + a * tB));
      ctx.stroke();
      ctx.restore();
      label(ctx, '斜率 = a', g.X((tA + tB) / 2), g.Y(v0 + a * tA) + 16, pal.orange, 'center', 12);
    }

    const aMeas = ((seg[3] + seg[4] + seg[5]) - (seg[0] + seg[1] + seg[2])) / (9 * T0 * T0);
    const vMid = (seg[2] + seg[3]) / (2 * T0);

    if (st.instrument) {
      st.readout([
        ...(recording ? [['时间', fmt(time,2)]] : []),
        ['打点周期', fmt(TICK, 2), 'T', 's', 'graphite'],
        ['计数间隔', fmt(T0, 2), 'T_0', 's', 'graphite'],
        ['第一段', count >= 1 ? fmt(seg[0]*100, 1) : '—', 's_1', 'cm', 'indigo'],
        ['第六段', count >= 6 ? fmt(seg[5]*100, 1) : '—', 's_6', 'cm', 'indigo'],
        ['段长增量', count >= 2 ? fmt(a*T0*T0*1000, 1) : '—', '\\Delta s', 'mm', 'orange'],
        ['逐差加速度', count >= 6 ? fmt(aMeas, 2) : '—', 'a', 'm/s²', 'orange'],
        ['中间速度', count >= 4 ? fmt(vMid, 2) : '—', 'v_3', 'm/s', 'green'],
        ['设定加速度', fmt(a, 2), 'a_0', 'm/s²', 'orange'],
        ['初速度', fmt(v0, 2), 'v_0', 'm/s', 'green'],
        ['图像判读', recording && count<N ? '纸带向左运动，固定打点针每隔 0.02 秒留下一点。六段记录完成后即可逐差求加速度。' : '各段用时相等，段长依次增加；逐差法和速度图斜率给出同一加速度。'],
      ]);
    } else {
      st.readout([
        ['打点周期', '0.02 s'],
        ['计数点间隔 T₀', '0.10 s'],
        ['第一段 s₁', fmt(seg[0] * 100, 1) + ' cm'],
        ['第六段 s₆', fmt(seg[5] * 100, 1) + ' cm'],
        ['相邻差 Δx = aT₀²', fmt(a * T0 * T0 * 1000, 1) + ' mm'],
        ['逐差法得 a', fmt(aMeas, 2) + ' m/s²'],
        ['中间时刻速度 v₃', fmt(vMid, 2) + ' m/s'],
        ['设定的 a、v₀', fmt(a, 2) + ' m/s²、' + fmt(v0, 2) + ' m/s'],
      ]);
    }
  }

  return { frame, reset: clock.reset };
}
